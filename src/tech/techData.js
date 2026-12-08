// Tech Marketplace sample content (frontend only).
// The backend has no listing endpoints yet. When it does, replace SOLUTIONS / PROVIDERS with API calls in techApi.js.

export const CATS = [
  { key: 'sw', name: 'Software & SaaS', short: 'Software', sub: 'Apps, tools, licenses', icon: 'soft' },
  { key: 'dev', name: 'App development', short: 'Development', sub: 'Web and mobile builds', icon: 'code' },
  { key: 'it', name: 'IT support', short: 'IT support', sub: 'Maintenance and helpdesk', icon: 'wrench' },
  { key: 'cons', name: 'Consulting', short: 'Consulting', sub: 'Advice and training', icon: 'chat' },
  { key: 'net', name: 'Networks & hardware', short: 'Networks', sub: 'Setup and installation', icon: 'net' },
  { key: 'sec', name: 'Cybersecurity', short: 'Security', sub: 'Audits and protection', icon: 'shield' },
]

export const PROVIDERS = {
  'pixel-forge': { id: 'pixel-forge', name: 'Pixel Forge Labs', initials: 'PF', city: 'Colombo', about: 'Business software for retail and services.', grad: 'linear-gradient(135deg,#4338ca,#818cf8)' },
  'coredesk': { id: 'coredesk', name: 'CoreDesk Support', initials: 'CD', city: 'Kandy', about: 'Managed IT for small and mid-size offices.', grad: 'linear-gradient(135deg,#1e293b,#64748b)' },
  'shieldpoint': { id: 'shieldpoint', name: 'ShieldPoint Cyber', initials: 'SP', city: 'Colombo', about: 'Security audits and protection plans.', grad: 'linear-gradient(135deg,#be185d,#f472b6)' },
  'lanka-apps': { id: 'lanka-apps', name: 'Lanka Apps Studio', initials: 'LA', city: 'Colombo', about: 'Mobile and web apps from design to launch.', grad: 'linear-gradient(135deg,#0f766e,#5eead4)' },
  'edunest': { id: 'edunest', name: 'EduNest Software', initials: 'EN', city: 'Galle', about: 'Software for schools and tuition centres.', grad: 'linear-gradient(135deg,#b45309,#fcd34d)' },
  'bluewave': { id: 'bluewave', name: 'Bluewave Digital', initials: 'BD', city: 'Negombo', about: 'Websites and online stores for local businesses.', grad: 'linear-gradient(135deg,#1d4ed8,#7dd3fc)' },
  'ledgerleaf': { id: 'ledgerleaf', name: 'LedgerLeaf', initials: 'LL', city: 'Colombo', about: 'Simple accounting tools for small businesses.', grad: 'linear-gradient(135deg,#047857,#6ee7b7)' },
  'northstar': { id: 'northstar', name: 'Northstar Advisory', initials: 'NA', city: 'Colombo', about: 'Technology advice and staff training.', grad: 'linear-gradient(135deg,#6d28d9,#c4b5fd)' },
}
export const FEATURED_PROVIDERS = ['pixel-forge', 'coredesk', 'shieldpoint']

// tags: [label, isGood]. tone: gradient class of the card picture.
export const SOLUTIONS = [
  { id: 'retail-pos-inventory', title: 'Retail POS & Inventory Suite', provider: 'pixel-forge', cats: ['sw'], badge: 'Software / SaaS', icon: 'soft', tone: 't1',
    blurb: 'Sell, track stock and print receipts. Works offline and syncs when back online.', unit: 'per month', price: 4900, rating: 4.8,
    tags: [['Subscription'], ['Free demo', true]],
    about: 'A point-of-sale and stock system for shops. Cashiers keep selling when the internet drops, and everything syncs when it returns.',
    features: ['Barcode scanning and receipt printing', 'Stock alerts and supplier orders', 'Works offline, syncs automatically', 'Daily sales reports'] },
  { id: 'custom-mobile-app', title: 'Custom Mobile App Build', provider: 'lanka-apps', cats: ['dev'], badge: 'App development', icon: 'code', tone: 't2',
    blurb: 'Android and iOS apps for your business, from design to store launch.', unit: 'starting from', price: 250000, rating: 4.9,
    tags: [['One-time project'], ['Quote']],
    about: 'A small team designs, builds and publishes your app. You get a fixed quote after a short discovery call.',
    features: ['UI design and clickable prototype', 'Android and iOS from one codebase', 'App Store and Play Store publishing', '3 months of bug-fix support'] },
  { id: 'monthly-it-support', title: 'Monthly IT Support Plan', provider: 'coredesk', cats: ['it'], badge: 'IT support', icon: 'wrench', tone: 't3',
    blurb: 'Remote and on-site help for offices up to 25 devices. Response in 4 hours.', unit: 'per month', price: 18000, rating: 4.7,
    tags: [['Monthly plan'], ['On-site']],
    about: 'A helpdesk and an engineer on call for your office. Problems get a reply within four hours on working days.',
    features: ['Remote helpdesk during office hours', 'Monthly on-site visit', 'Device and software updates', 'Up to 25 devices'] },
  { id: 'network-security-audit', title: 'Network Security Audit', provider: 'shieldpoint', cats: ['sec'], badge: 'Security', icon: 'shield', tone: 't4',
    blurb: 'Find weak points in your network and get a clear fix list with priorities.', unit: 'per audit', price: 75000, rating: 4.9,
    tags: [['One-time'], ['Report']],
    about: 'We test your network from outside and inside, then hand you a plain-language report ordered by risk.',
    features: ['External and internal scan', 'Wi-Fi and firewall review', 'Prioritised fix list', 'One re-check after fixes'] },
  { id: 'school-management-system', title: 'School Management System', provider: 'edunest', cats: ['sw'], badge: 'Software / SaaS', icon: 'soft', tone: 't5',
    blurb: 'Attendance, results, fees and parent messaging in one dashboard.', unit: 'per month', price: 12500, rating: 4.6,
    tags: [['Subscription'], ['Free demo', true]],
    about: 'One place for teachers, office staff and parents. Works in Sinhala, Tamil and English.',
    features: ['Attendance and report cards', 'Fee tracking and receipts', 'Parent SMS and app messages', 'Sinhala, Tamil and English'] },
  { id: 'website-online-store', title: 'Business Website + Online Store', provider: 'bluewave', cats: ['dev'], badge: 'Web development', icon: 'code', tone: 't6',
    blurb: 'Fast, mobile-friendly website with product pages and online ordering.', unit: 'starting from', price: 120000, rating: 4.8,
    tags: [['One-time project'], ['Quote']],
    about: 'A website that loads fast on phones, with product pages and a simple ordering flow you can manage yourself.',
    features: ['Mobile-first design', 'Product pages and cart', 'Local payment gateway setup', 'Easy content editing'] },
  { id: 'cloud-backup-recovery', title: 'Cloud Backup & Recovery', provider: 'coredesk', cats: ['it', 'sec'], badge: 'IT support', icon: 'wrench', tone: 't7',
    blurb: 'Daily encrypted backups with a tested restore plan for your key systems.', unit: 'per month', price: 6500, rating: 4.7,
    tags: [['Subscription'], ['Managed']],
    about: 'Your important files and databases are backed up every day, and we test a restore so you know it works.',
    features: ['Daily encrypted backups', 'Quarterly restore test', 'Ransomware-safe copies', 'Alerts if a backup fails'] },
  { id: 'accounting-invoicing-tool', title: 'Accounting & Invoicing Tool', provider: 'ledgerleaf', cats: ['sw'], badge: 'Software / SaaS', icon: 'soft', tone: 't8',
    blurb: 'Invoices, expenses and tax-ready reports for small businesses.', unit: 'per month', price: 3200, rating: 4.5,
    tags: [['Subscription'], ['Free trial', true]],
    about: 'Send invoices, track expenses and export reports your accountant can use straight away.',
    features: ['Branded invoices and reminders', 'Expense tracking', 'Tax-ready reports', 'Multi-user access'] },
  { id: 'digital-transformation-workshop', title: 'Digital Transformation Workshop', provider: 'northstar', cats: ['cons'], badge: 'Consulting', icon: 'chat', tone: 't9',
    blurb: 'A one-day session to find where software can save your team time and money.', unit: 'per workshop', price: 45000, rating: 4.7,
    tags: [['One-time'], ['Training']],
    about: 'We map how your business works today and leave you with a short, ranked list of tools and changes worth making.',
    features: ['One-day on-site or online session', 'Process map of your business', 'Ranked tool and change list', 'Staff training notes'] },
  { id: 'office-wifi-network-setup', title: 'Office Wi-Fi & Network Setup', provider: 'coredesk', cats: ['net'], badge: 'Networks', icon: 'net', tone: 't10',
    blurb: 'Cabling, routers and Wi-Fi planned and installed for your office.', unit: 'starting from', price: 55000, rating: 4.6,
    tags: [['One-time'], ['On-site']],
    about: 'We survey your space, plan coverage and install a network that stays fast when everyone is online.',
    features: ['Site survey and coverage plan', 'Cabling and router install', 'Guest and staff Wi-Fi', 'Handover documentation'] },
]
export const solutionById = (id) => SOLUTIONS.find((s) => s.id === id)
export const countFor = (providerId) => SOLUTIONS.filter((s) => s.provider === providerId).length
