export function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function toDateInput(value) {
  if (!value) return ''
  const d = new Date(value)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function timeAgo(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  const steps = [
    ['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]
  ]
  for (const [unit, size] of steps) {
    const count = Math.floor(seconds / size)
    if (count >= 1) return count === 1 && unit === 'day' ? 'Yesterday' : `${count} ${unit}${count > 1 ? 's' : ''} ago`
  }
  return 'Just now'
}

export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)
