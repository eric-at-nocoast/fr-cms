'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="usa-alert usa-alert--error" role="alert">
      <div className="usa-alert__body">
        <h1 className="usa-alert__heading">Something went wrong</h1>
        <p className="usa-alert__text">The education hub is temporarily unavailable.</p>
        <button type="button" className="usa-button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
