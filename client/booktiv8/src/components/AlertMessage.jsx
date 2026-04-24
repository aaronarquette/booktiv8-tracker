function AlertMessage({ type = "info", message, className = "" }) {
  if (!message) return null;

  const styleByType = {
    info: "alert-info",
    success: "alert-success",
    warning: "alert-warning",
    error: "alert-error",
  };

  return (
    <div role="alert" className={`alert ${styleByType[type] || "alert-info"} ${className}`}>
      <span>{message}</span>
    </div>
  );
}

export default AlertMessage;
