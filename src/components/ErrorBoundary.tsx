import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  label?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[ErrorBoundary${this.props.label ? `:${this.props.label}` : ''}]`, error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#100b10] px-6 py-16 text-[#F1E5DC]">
        <div className="w-full max-w-md rounded-2xl border border-[#B76E79]/32 bg-[#220813]/88 p-8 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
          <p className="text-[13px] font-medium tracking-[0.12em] text-[#E7B8A8]">
            Portfolio Unavailable
          </p>
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#F1E5DC]">
            Something went wrong
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-[#CBBAC0]">
            The page encountered an unexpected display error. Reload to restore the portfolio.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#D9A0A7] via-[#E7B8A8] to-[#B76E79] px-6 py-2.5 text-sm font-semibold text-[#1A060F] transition-all duration-200 hover:brightness-105"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
