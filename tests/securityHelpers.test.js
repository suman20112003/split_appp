const test = require('node:test')
const assert = require('node:assert/strict')
const { redactSensitiveFields } = require('../helper/requestLogger')
const { createActionToken, hashActionToken } = require('../helper/emailService')

test('redacts credential fields recursively before request bodies are logged', () => {
    const body = {
        emailId: 'user@example.com',
        password: 'not-for-logs',
        nested: {
            accessToken: 'also-not-for-logs',
            ordinaryValue: 'visible'
        }
    }

    assert.deepEqual(redactSensitiveFields(body), {
        emailId: 'user@example.com',
        password: '[REDACTED]',
        nested: {
            accessToken: '[REDACTED]',
            ordinaryValue: 'visible'
        }
    })
})

test('action-token hashes are one-way and reject non-string input', () => {
    const { token, tokenHash } = createActionToken()
    assert.notEqual(token, tokenHash)
    assert.equal(hashActionToken(token), tokenHash)
    assert.throws(() => hashActionToken({}), { status: 400 })
})
