var logger = require('./logger')

const sensitiveField = /password|token|secret|authorization|api.?key|private.?key|credential/i

const redactSensitiveFields = (value) => {
    if (Array.isArray(value)) {
        return value.map(redactSensitiveFields)
    }

    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, fieldValue]) => [
                key,
                sensitiveField.test(key) ? '[REDACTED]' : redactSensitiveFields(fieldValue)
            ])
        )
    }

    return value
}

requestLogger = async (req, res, next) => {
    try {
        logger.info(`API HIT : [${req.method}] ${req.path} | ${JSON.stringify(redactSensitiveFields(req.body))}`)
        next()
    } catch (err) {
        next(err)
    }
}

module.exports = requestLogger;
module.exports.redactSensitiveFields = redactSensitiveFields