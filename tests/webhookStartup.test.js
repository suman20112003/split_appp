const test = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const express = require('express')
const Stripe = require('stripe')

test('server starts and verifies Stripe signatures against the original request body', async () => {
    const originalConnect = mongoose.connect
    const originalListen = express.application.listen
    const originalEnv = {
        STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
        STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
        NODE_ENV: process.env.NODE_ENV
    }
    let server

    process.env.STRIPE_SECRET_KEY = 'sk_test_local'
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local_test'
    process.env.NODE_ENV = 'test'
    mongoose.connect = () => Promise.resolve()
    express.application.listen = function (port, callback) {
        server = originalListen.call(this, 0, '127.0.0.1', callback)
        return server
    }

    try {
        require('../app')
        await new Promise((resolve) => server.once('listening', resolve))
        const url = `http://127.0.0.1:${server.address().port}/api/payments/v1/webhook`
        const payload = '{ "type": "test.event", "data": { "object": {} } }'
        const signature = Stripe.webhooks.generateTestHeaderString({
            payload,
            secret: process.env.STRIPE_WEBHOOK_SECRET
        })
        const request = (body) => fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Stripe-Signature': signature },
            body
        })

        assert.equal((await request(payload)).status, 200)
        assert.equal((await request(`${payload} `)).status, 400)
    } finally {
        if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
        mongoose.connect = originalConnect
        express.application.listen = originalListen
        for (const [key, value] of Object.entries(originalEnv)) {
            if (value === undefined) delete process.env[key]
            else process.env[key] = value
        }
    }
})
