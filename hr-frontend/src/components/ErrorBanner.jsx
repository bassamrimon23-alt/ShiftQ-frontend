export default function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error" role="alert">
      {error.message}
      {onRetry && (
        <div>
          <button type="button" className="secondary" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
