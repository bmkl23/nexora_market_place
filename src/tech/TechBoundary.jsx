import { Component } from 'react'

// Shows the real error on screen instead of a blank white page.
export default class TechBoundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err, info) { console.error('Tech page crashed:', err, info?.componentStack) }
  render() {
    const { err } = this.state
    if (!err) return this.props.children
    return (
      <div style={{ maxWidth: 720, margin: '3rem auto', padding: '1.4rem', border: '1px solid #fecaca', background: '#fef2f2', borderRadius: 16, color: '#7f1d1d', fontFamily: 'system-ui' }}>
        <b>This page hit an error.</b>
        <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13, margin: '.6rem 0 0' }}>{String(err?.stack || err?.message || err).slice(0, 900)}</pre>
        <button style={{ marginTop: '.8rem' }} onClick={() => this.setState({ err: null })}>Try again</button>
      </div>
    )
  }
}
