function EmptyState({ title, subtitle, action }) {
  return (
    <div className="card border border-dashed border-base-300 bg-base-100/60">
      <div className="card-body items-center text-center">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="max-w-md text-sm text-base-content/70">{subtitle}</p>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}

export default EmptyState;
