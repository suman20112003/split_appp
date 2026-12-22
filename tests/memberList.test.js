const test = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')

mongoose.connect = () => Promise.resolve()
const model = require('../model/schema')
const { emailList } = require('../components/user')

test('member list uses a valid MongoDB projection and returns only email addresses', async () => {
    const originalFind = model.User.collection.find
    let projection
    model.User.collection.find = (filter, options, callback) => {
        projection = options.projection
        const excludesFields = Object.entries(projection).some(
            ([field, value]) => field !== '_id' && value === 0
        )
        if (excludesFields) {
            return callback(new Error('Cannot combine inclusion and exclusion projections'))
        }
        callback(null, {
            toArray: (done) => done(null, [{ emailId: 'member@example.com' }])
        })
    }

    const response = {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code
            return this
        },
        json(body) {
            this.body = body
            return this
        }
    }

    try {
        await emailList({ originalUrl: '/api/users/v1/emailList' }, response)
        assert.deepEqual(projection, { emailId: 1 })
        assert.equal(response.statusCode, 200)
        assert.deepEqual(response.body.user, ['member@example.com'])
    } finally {
        model.User.collection.find = originalFind
    }
})
