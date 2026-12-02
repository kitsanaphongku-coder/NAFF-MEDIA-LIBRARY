export default function SecureLoading() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="route-loading-spinner" aria-hidden="true" />
      <span>กำลังโหลดหน้า...</span>
    </div>
  );
}
