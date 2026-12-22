const nodemailer = require('nodemailer')
const crypto = require('crypto')

let transporter

const getTransporter = () => {
    const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_FROM']
    const missing = required.filter((key) => !process.env[key])
    if (missing.length) {
        throw new Error(`Missing SMTP configuration: ${missing.join(', ')}`)
    }

    const port = Number(process.env.SMTP_PORT)
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('SMTP_PORT must be a valid TCP port')
    }

    if (!transporter) {
        const auth = process.env.SMTP_USER || process.env.SMTP_PASSWORD
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
            : undefined

        if (auth && (!auth.user || !auth.pass)) {
            throw new Error('SMTP_USER and SMTP_PASSWORD must both be configured')
        }

        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: process.env.SMTP_SECURE === 'true',
            auth
        })
    }

    return transporter
}

const sendEmail = async ({ to, subject, text }) => {
    if (!to || !subject || !text) {
        throw new Error('Email recipient, subject, and text are required')
    }
    return getTransporter().sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject,
        text
    })
}

const createActionToken = () => {
    const token = crypto.randomBytes(32).toString('hex')
    return {
        token,
        tokenHash: crypto.createHash('sha256').update(token).digest('hex')
    }
}

const hashActionToken = (token) => {
    if (typeof token !== 'string' || token.length > 256) {
        const error = new Error('A valid action token is required')
        error.status = 400
        throw error
    }
    return crypto.createHash('sha256').update(token).digest('hex')
}

const getAppUrl = (path) => {
    if (!process.env.APP_BASE_URL) {
        throw new Error('Missing APP_BASE_URL configuration')
    }
    return `${process.env.APP_BASE_URL.replace(/\/+$/, '')}${path}`
}

module.exports = {
    createActionToken,
    getAppUrl,
    hashActionToken,
    sendEmail
}
