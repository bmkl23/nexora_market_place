import { Component } from 'react';

// If WebGL cannot start, say so instead of leaving a blank page.
export default class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('3D scene failed', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="tg-overlay">
        <div className="tg-pop3d">
          <div className="tg-card">
            <h2>3D graphics could not start</h2>
            <p>Please use a recent Chrome, Edge, Firefox or Safari with hardware acceleration turned on.</p>
            <button className="tg-go" onClick={() => location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    );
  }
}
