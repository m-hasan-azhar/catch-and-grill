const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

export async function getMenu({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/menu`, { signal })
  if (!response.ok) throw new Error(`The menu service returned ${response.status}.`)
  const result = await response.json()
  if (!result.success || !Array.isArray(result.data)) throw new Error('The menu response was not in the expected format.')
  return result.data
}