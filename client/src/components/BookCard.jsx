function BookCard({ book, onView, onToggle }) {
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : "https://placehold.co/320x480?text=No+Cover";

  return (
    <article className="card card-border bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="card-body gap-3">
        <div className="flex gap-4">
          <img
            src={coverUrl}
            alt={book.bookTitle}
            className="h-28 w-20 rounded-box border border-base-300 object-cover"
          />
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-lg font-bold leading-tight">{book.bookTitle}</h3>
            <p className="line-clamp-2 text-sm text-base-content/70">
              {book.bookAuthor || "Unknown author"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`badge ${book.isReading ? "badge-primary" : "badge-neutral"}`}>
                {book.isReading ? "Reading" : "Finished"}
              </span>
              {book.availableInIA ? <span className="badge badge-success badge-outline">IA</span> : null}
            </div>
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-base-content/70">
          {book.notes || "No notes yet."}
        </p>

        <div className="card-actions justify-end">
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => onToggle(book.id)}>
            {book.isReading ? "Mark Finished" : "Mark Reading"}
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onView(book.id)}>
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

export default BookCard;
