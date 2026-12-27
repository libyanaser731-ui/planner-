import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  State
> {
  state: State = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="auth-shell">
          <section className="card auth-card">
            <h1 style={{fontSize: '32px', marginBottom: '8px'}}>خطتي اليومية</h1>
            <p>
              تعذر تحميل أو حفظ البيانات في هذه اللحظة. يرجى إعادة المحاولة أو
              التأكد من اتصال الإنترنت.
            </p>
            <div className="note" style={{fontSize: '13px', wordBreak: 'break-word'}}>
              {this.state.message.includes('permission')
                ? 'ليس لديك صلاحية للوصول إلى هذه البيانات.'
                : 'حدث خطأ أثناء الاتصال بالخدمة السحابية.'}
            </div>
            <button
              type="button"
              className="on"
              style={{width: '100%', marginTop: '10px'}}
              onClick={() => window.location.reload()}
            >
              إعادة تحميل التطبيق
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
