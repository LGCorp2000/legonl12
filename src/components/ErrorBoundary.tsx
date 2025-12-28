import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <>
          {process.env.NODE_ENV === 'development' && (
            <div className="fixed bottom-4 right-4 z-[9999] bg-red-600 text-white p-3 rounded-lg shadow-xl max-w-sm">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-semibold text-sm">Error (Dev Only)</span>
              </div>
              {this.state.error && (
                <p className="text-xs font-mono mb-2">
                  {this.state.error.toString()}
                </p>
              )}
              <button
                onClick={this.handleReset}
                className="text-xs underline hover:no-underline"
              >
                Reset
              </button>
            </div>
          )}
          {this.props.children}
        </>
      );
    }

    return this.props.children;
  }
}
