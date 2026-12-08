export const money = (n) => (n ? `LKR ${Number(n).toLocaleString('en-US')}` : 'Ask for a quote')
export const when = (iso) => { try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) } catch { return '' } }
