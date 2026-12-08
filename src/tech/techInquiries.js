// Inquiries are kept in this browser only until the backend provides an inquiries endpoint.
// To switch: replace these three functions with request() calls in techApi.js.
const KEY = 'nexora.tech.inquiries'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

export const listInquiries = (contact) => read().filter((i) => !contact || i.contact === contact)
export function addInquiry(i) {
  const row = { ...i, id: `q${Date.now()}`, at: new Date().toISOString() }
  try { localStorage.setItem(KEY, JSON.stringify([row, ...read()])) } catch { /* storage blocked: the form still shows success for this session */ }
  return row
}
