export function getAuthErrorMessage(error, fallback) {
  const responseData = error.response?.data
  if (typeof responseData?.message === 'string' && responseData.message.trim()) {
    return responseData.message
  }

  if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
    return responseData.errors[0].defaultMessage || responseData.errors[0].message || fallback
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Could not reach Krikbuzz. Check that the backend is running and try again.'
  }

  return fallback
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
