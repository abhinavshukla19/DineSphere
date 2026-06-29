// Global React Error Boundary Component
// Catches javascript errors anywhere in their child component tree and displays a fallback UI

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RotateCcw, Home } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  private handleReset = () => {
    // Clear potentially corrupted storage states
    localStorage.removeItem('dinesphere_user');
    localStorage.removeItem('dinesphere_role');
    localStorage.removeItem('dinesphere_jwt_token');
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-main)',
          padding: '24px',
          fontFamily: 'var(--font-sans)'
        }}>
          <div className="glass-card" style={{ maxWidth: '580px', width: '100%', padding: '36px', textAlign: 'center' }}>
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#f87171',
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <AlertOctagon size={32} />
            </div>

            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', margin: '0 0 12px' }}>
              Application Render Exception
            </h2>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
              DineSphere encountered an unexpected UI rendering error. This could be due to network sync lag, Map tiles failing to load, or browser incompatibilities.
            </p>

            {this.state.error && (
              <pre style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                padding: '16px',
                borderRadius: '8px',
                fontSize: '12px',
                fontFamily: 'monospace',
                textAlign: 'left',
                overflowX: 'auto',
                marginBottom: '28px',
                maxHeight: '140px',
                color: '#f87171'
              }}>
                {this.state.error.name}: {this.state.error.message}
              </pre>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn-primary" onClick={this.handleReload}>
                <RotateCcw size={16} /> Reload Page
              </button>
              <button className="btn-secondary" onClick={this.handleReset}>
                <Home size={16} /> Clear Session
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
export default ErrorBoundary;
