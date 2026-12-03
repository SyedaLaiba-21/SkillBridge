export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

// Central error handler: every failure returns { message } for the frontend.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500
  let message = err.message || 'Something went wrong.'

  if (err.name === 'ValidationError' && err.errors) {
    status = 400
    message = Object.values(err.errors).map((e) => e.message).join(' ')
  } else if (err.name === 'CastError') {
    status = 400
    message = `Invalid ${err.path}.`
  } else if (err.code === 11000) {
    status = 409
    const field = Object.keys(err.keyPattern || {})[0]
    message = field === 'email' ? 'An account with this email already exists.' : 'This record already exists.'
  } else if (err.type === 'entity.parse.failed') {
    status = 400
    message = 'Invalid JSON in request body.'
  } else if (err.type === 'entity.too.large') {
    status = 413
    message = 'Request body is too large.'
  }

  if (status >= 500) {
    console.error(err)
    if (process.env.NODE_ENV === 'production') message = 'Something went wrong. Please try again.'
  }

  res.status(status).json({ message })
}
