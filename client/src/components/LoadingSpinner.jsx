function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3">
      <span className="loading loading-spinner loading-lg text-primary" />
      <p className="text-sm text-base-content/70">{label}</p>
    </div>
  );
}

export default LoadingSpinner;
