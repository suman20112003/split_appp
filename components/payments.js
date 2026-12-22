const mongoose = require('mongoose')
const Stripe = require('stripe')
const model = require('../model/schema')
const logger = require('../helper/logger')
const splitCalculator = require('../helper/split')
const { sendEmail } = require('../helper/emailService')

let stripeClient

const getStripe = () => {
    if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('Missing STRIPE_SECRET_KEY configuration')
    }
    if (!stripeClient) {
        stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY)
    }
    return stripeClient
}

const getAppBaseUrl = () => {
    if (!process.env.APP_BASE_URL) {
        throw new Error('Missing APP_BASE_URL configuration')
    }
    return process.env.APP_BASE_URL.replace(/\/+$/, '')
}

const requireAuthenticatedEmail = (req) => {
    if (typeof req.user !== 'string' || !req.user) {
        const error = new Error('A valid authenticated user is required')
        error.status = 401
        throw error
    }
    return req.user
}

const reportError = (res, error, route) => {
    logger.error(`URL : ${route} | status : ${error.status} | message: ${error.message}`)
    res.status(error.status || 500).json({ message: error.message })
}

exports.createConnectOnboarding = async (req, res) => {
    try {
        const emailId = requireAuthenticatedEmail(req)
        const country = process.env.STRIPE_ACCOUNT_COUNTRY
        if (!country || !/^[A-Z]{2}$/.test(country)) {
            throw new Error('STRIPE_ACCOUNT_COUNTRY must be a two-letter ISO country code')
        }

        const user = await model.User.findOne({ emailId }).select('+stripeAccountId')
        if (!user) {
            const error = new Error('User does not exist')
            error.status = 404
            throw error
        }

        const stripe = getStripe()
        let account
        if (user.stripeAccountId) {
            account = await stripe.accounts.retrieve(user.stripeAccountId)
        } else {
            account = await stripe.accounts.create({
                type: 'express',
                country,
                email: user.emailId,
                capabilities: {
                    transfers: { requested: true }
                }
            }, { idempotencyKey: `connect-onboarding-${user._id}` })
            user.stripeAccountId = account.id
            await user.save()
        }
        if (account.payouts_enabled && account.capabilities?.transfers === 'active') {
            return res.status(200).json({ status: 'Success', connected: true })
        }

        const baseUrl = getAppBaseUrl()
        const accountLink = await stripe.accountLinks.create({
            account: account.id,
            refresh_url: `${baseUrl}/dashboard/userProfile?stripe=refresh`,
            return_url: `${baseUrl}/dashboard/userProfile?stripe=return`,
            type: 'account_onboarding'
        })

        res.status(200).json({ status: 'Success', url: accountLink.url })
    } catch (error) {
        reportError(res, error, req.originalUrl)
    }
}

exports.createSettlementCheckout = async (req, res) => {
    let settlement
    try {
        const settleFrom = requireAuthenticatedEmail(req)
        const { groupId, settleTo, settleAmount } = req.body
        if (!groupId || !settleTo || !Number.isFinite(Number(settleAmount)) || Number(settleAmount) <= 0) {
            const error = new Error('Group, recipient, and a positive settlement amount are required')
            error.status = 400
            throw error
        }

        const group = await model.Group.findById(groupId)
        if (!group || !group.groupMembers.includes(settleFrom) || !group.groupMembers.includes(settleTo)) {
            const error = new Error('Invalid group settlement')
            error.status = 400
            throw error
        }

        const currency = String(group.groupCurrency || '').toLowerCase()
        if (!['inr', 'usd', 'eur'].includes(currency)) {
            const error = new Error('This group currency is not supported by Stripe Checkout')
            error.status = 400
            throw error
        }
        const stripe = getStripe()

        const amount = Number(settleAmount)
        const requestedMinor = Math.round(amount * 100)
        const debt = splitCalculator(group.split[0] || {}).find(
            ([from, to]) => from === settleFrom && to === settleTo
        )
        const maximumMinor = debt ? Math.round(Number(debt[2]) * 100) : 0
        const settlementPair = {
            groupId: String(group._id),
            settleFrom,
            settleTo
        }
        await model.Settlement.updateMany({
            ...settlementPair,
            status: 'pending',
            createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }, { $set: { status: 'failed' } })
        const pendingSettlements = await model.Settlement.find({
            ...settlementPair,
            status: 'pending'
        }).select('settleAmount stripeCheckoutSessionId')
        if (
            !Number.isSafeInteger(requestedMinor) ||
            requestedMinor <= 0 ||
            Math.abs(amount * 100 - requestedMinor) > 0.000001 ||
            requestedMinor > maximumMinor
        ) {
            const error = new Error('Settlement amount exceeds the current balance or is invalid')
            error.status = 400
            throw error
        }
        if (pendingSettlements.length) {
            const pending = pendingSettlements[0]
            if (pending.stripeCheckoutSessionId) {
                const existingSession = await stripe.checkout.sessions.retrieve(pending.stripeCheckoutSessionId)
                if (
                    existingSession.status === 'open' &&
                    existingSession.amount_total === requestedMinor &&
                    existingSession.currency === currency
                ) {
                    return res.status(200).json({ status: 'Success', checkoutUrl: existingSession.url })
                }
                if (existingSession.status === 'expired') {
                    await model.Settlement.updateOne(
                        { _id: pending._id, status: 'pending' },
                        { $set: { status: 'failed' } }
                    )
                } else {
                    const error = new Error('A settlement payment is already being processed')
                    error.status = 409
                    throw error
                }
            } else {
                const error = new Error('A settlement payment is already being created')
                error.status = 409
                throw error
            }
        }

        const recipient = await model.User.findOne({ emailId: settleTo }).select('+stripeAccountId')
        if (!recipient || !recipient.stripeAccountId) {
            const error = new Error('The settlement recipient must connect a Stripe account first')
            error.status = 400
            throw error
        }

        const connectedAccount = await stripe.accounts.retrieve(recipient.stripeAccountId)
        if (!connectedAccount.payouts_enabled || connectedAccount.capabilities?.transfers !== 'active') {
            const error = new Error('The settlement recipient has not completed Stripe payout setup')
            error.status = 400
            throw error
        }

        settlement = await model.Settlement.create({
            groupId: String(group._id),
            settleTo,
            settleFrom,
            settleAmount: requestedMinor / 100,
            settleDate: new Date().toISOString(),
            status: 'pending'
        })

        const baseUrl = getAppBaseUrl()
        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency,
                    product_data: { name: `Group settlement: ${group.groupName}` },
                    unit_amount: requestedMinor
                },
                quantity: 1
            }],
            payment_intent_data: {
                transfer_data: { destination: recipient.stripeAccountId }
            },
            metadata: { settlementId: String(settlement._id) },
            success_url: `${baseUrl}/dashboard/groups/view/${group._id}?payment=success`,
            cancel_url: `${baseUrl}/dashboard/groups/view/${group._id}?payment=cancelled`
        })
        if (!session.url) {
            throw new Error('Stripe did not return a Checkout URL')
        }

        await model.Settlement.updateOne(
            { _id: settlement._id, status: 'pending' },
            { $set: { stripeCheckoutSessionId: session.id } }
        )
        res.status(200).json({ status: 'Success', checkoutUrl: session.url })
    } catch (error) {
        if (error.code === 11000) {
            error.status = 409
            error.message = 'A payment for this settlement is already pending'
        }
        if (settlement && settlement.status === 'pending') {
            try {
                await model.Settlement.updateOne(
                    { _id: settlement._id, status: 'pending' },
                    { $set: { status: 'failed' } }
                )
            } catch (stateError) {
                logger.error(`Failed to update settlement after Checkout error | message: ${stateError.message}`)
                return res.status(500).json({
                    message: 'Checkout failed and the pending settlement could not be updated. Please contact support.'
                })
            }
        }
        reportError(res, error, req.originalUrl)
    }
}

const applySuccessfulSettlement = async (checkoutSession) => {
    const settlementId = checkoutSession.metadata?.settlementId
    if (typeof settlementId !== 'string' || !mongoose.isValidObjectId(settlementId)) {
        return
    }

    const mongoSession = await mongoose.startSession()
    let completedSettlement
    let settlementCurrency
    try {
        await mongoSession.withTransaction(async () => {
            const settlement = await model.Settlement.findOne({
                _id: settlementId,
                status: 'pending'
            }).session(mongoSession)
            if (!settlement) {
                return
            }
            if (
                settlement.stripeCheckoutSessionId &&
                settlement.stripeCheckoutSessionId !== checkoutSession.id
            ) {
                throw new Error('Stripe Checkout session does not match the stored settlement')
            }

            settlement.stripeCheckoutSessionId = checkoutSession.id

            const group = await model.Group.findById(settlement.groupId).session(mongoSession)
            if (!group || !group.split[0]) {
                throw new Error(`Settlement group ${settlement.groupId} could not be updated`)
            }
            settlementCurrency = group.groupCurrency

            const fromBalance = Number(group.split[0][settlement.settleFrom])
            const toBalance = Number(group.split[0][settlement.settleTo])
            if (!Number.isFinite(fromBalance) || !Number.isFinite(toBalance)) {
                throw new Error('Settlement members are missing from the group balance')
            }
            group.split[0][settlement.settleFrom] = Number((fromBalance + settlement.settleAmount).toFixed(2))
            group.split[0][settlement.settleTo] = Number((toBalance - settlement.settleAmount).toFixed(2))
            await group.save({ session: mongoSession })

            settlement.status = 'completed'
            settlement.stripePaymentIntentId = checkoutSession.payment_intent || undefined
            await settlement.save({ session: mongoSession })
            completedSettlement = settlement
        })
    } finally {
        await mongoSession.endSession()
    }

    if (!completedSettlement) {
        return
    }

    const [payer, recipient] = await Promise.all([
        model.User.findOne({ emailId: completedSettlement.settleFrom }),
        model.User.findOne({ emailId: completedSettlement.settleTo })
    ])
    const messages = [
        payer && {
            to: payer.emailId,
            subject: 'Settlement payment confirmed',
            text: `Your payment of ${settlementCurrency} ${completedSettlement.settleAmount} was confirmed and sent to ${completedSettlement.settleTo}.`
        },
        recipient && {
            to: recipient.emailId,
            subject: 'You received a group settlement',
            text: `${completedSettlement.settleFrom} paid you ${settlementCurrency} ${completedSettlement.settleAmount} for a group settlement.`
        }
    ].filter(Boolean)

    const results = await Promise.allSettled(messages.map(sendEmail))
    for (const result of results) {
        if (result.status === 'rejected') {
            logger.error(`Settlement email notification failed | message: ${result.reason.message}`)
        }
    }
}

exports.handleStripeWebhook = async (req, res) => {
    let event
    try {
        if (!process.env.STRIPE_WEBHOOK_SECRET) {
            throw new Error('Missing STRIPE_WEBHOOK_SECRET configuration')
        }
        const signature = req.headers['stripe-signature']
        event = getStripe().webhooks.constructEvent(
            req.rawBody,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        )

        if (event.type === 'checkout.session.completed' && event.data.object.payment_status === 'paid') {
            await applySuccessfulSettlement(event.data.object)
        } else if (
            event.type === 'checkout.session.expired' ||
            event.type === 'checkout.session.async_payment_failed'
        ) {
            await model.Settlement.updateOne(
                { stripeCheckoutSessionId: event.data.object.id, status: 'pending' },
                { $set: { status: 'failed' } }
            )
        }

        res.status(200).json({ received: true })
    } catch (error) {
        logger.error(`Stripe webhook failed | message: ${error.message}`)
        res.status(error.type === 'StripeSignatureVerificationError' ? 400 : 500)
            .send('Webhook could not be processed')
    }
}
