const express = require('express')
const apiAuth = require('../helper/apiAuthentication')
const paymentController = require('../components/payments')

const router = express.Router()

router.post('/v1/connect/onboarding', apiAuth.validateToken, paymentController.createConnectOnboarding)
router.post('/v1/settlement/checkout', apiAuth.validateToken, paymentController.createSettlementCheckout)

module.exports = router
