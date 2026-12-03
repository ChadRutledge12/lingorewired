// The guide's back link comes from a query string, so only a UUID is trusted.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function safeDeckId(value) {
  return typeof value === 'string' && UUID.test(value) ? value : null
}
