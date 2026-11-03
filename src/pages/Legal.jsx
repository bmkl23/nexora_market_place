// Placeholder legal pages so the footer links work. Replace the text with your real policies.
const PAGES = {
  privacy: { title: 'Privacy policy', body: [
    'This is placeholder text. Replace it with your own privacy policy before launch.',
    'Explain what personal data NexOra collects (account details, orders, coupons won in games), why it is collected, who it is shared with, how long it is kept, and how people can ask for it to be corrected or deleted.' ] },
  terms: { title: 'Terms of use', body: [
    'This is placeholder text. Replace it with your own terms of use before launch.',
    'Cover the rules for buyers and sellers, how game rewards and discount coupons work and expire, refunds and returns, and how disputes are handled.' ] },
}
function Legal({ page }) {
  const { title, body } = PAGES[page]
  return (
    <div className="container section page-top">
      <div className="panel">
        <div className="head-card"><h1 className="page-title">{title}</h1></div>
        {body.map((t, i) => <p key={i} className="sec-sub">{t}</p>)}
      </div>
    </div>
  )
}
export const PrivacyPage = () => <Legal page="privacy" />
export const TermsPage = () => <Legal page="terms" />
