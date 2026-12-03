export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const fromServer = err?.response?.data?.message
  if (fromServer) return fromServer
  if (err?.request && !err?.response) return 'Cannot reach the server. Please check your connection.'
  return fallback
}
