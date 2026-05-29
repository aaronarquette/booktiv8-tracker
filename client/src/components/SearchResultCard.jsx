function SearchResultCard({ book, isAdding, onAdd }) {
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : "https://placehold.co/320x480?text=No+Cover";

  const canAdd = Boolean(book.bookId);

  return (
    <article className="card card-border bg-base-100 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="card-body gap-4 sm:flex-row">
        <img
          src={coverUrl}
          alt={book.bookTitle}
          className="h-36 w-24 rounded-box border border-base-300 object-cover"
        />

        <div className="flex-1">
          <h3 className="text-lg font-bold leading-tight">{book.bookTitle}</h3>
          <p className="text-sm text-base-content/70">{book.bookAuthor || "Unknown author"}</p>
          <p className="mt-2 text-sm text-base-content/70">
            Published: {book.publishYear || "N/A"} {book.isbn ? `• ISBN ${book.isbn}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="badge badge-outline">Work: {book.workId || "N/A"}</span>
            {book.availableInIA ? <span className="badge badge-success">Available in IA</span> : null}
          </div>
        </div>

        <div className="card-actions self-end sm:self-center">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!canAdd || isAdding}
            onClick={() => onAdd(book.bookId)}
          >
            {isAdding ? "Adding..." : canAdd ? "Add to My Books" : "Unavailable"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default SearchResultCard;
