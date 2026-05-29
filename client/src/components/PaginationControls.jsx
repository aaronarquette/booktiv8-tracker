function PaginationControls({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="join mt-6">
      <button
        type="button"
        className="btn join-item"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>
      <button type="button" className="btn join-item btn-active" disabled>
        Page {page} / {totalPages}
      </button>
      <button
        type="button"
        className="btn join-item"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}

export default PaginationControls;
