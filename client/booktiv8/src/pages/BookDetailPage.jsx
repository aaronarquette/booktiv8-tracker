import { useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AlertMessage from "../components/AlertMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  clearMyBookMessages,
  clearSummary,
  deleteMyBook,
  fetchMyBookById,
  generateMyBookSummary,
  toggleMyBookStatus,
  updateMyBookNotes,
} from "../store/slices/myBooksSlice";

function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    currentBook,
    detailStatus,
    detailError,
    mutationStatus,
    mutationError,
    actionMessage,
    summary,
    summaryStatus,
    summaryError,
  } = useSelector((state) => state.myBooks);

  const notesRef = useRef(null);

  useEffect(() => {
    if (!id) return;

    dispatch(fetchMyBookById(id));
    dispatch(clearSummary());

    return () => {
      dispatch(clearMyBookMessages());
      dispatch(clearSummary());
    };
  }, [dispatch, id]);

  const coverUrl = useMemo(() => {
    if (!currentBook?.coverId) {
      return "https://placehold.co/320x480?text=No+Cover";
    }

    return `https://covers.openlibrary.org/b/id/${currentBook.coverId}-L.jpg`;
  }, [currentBook]);

  const handleSaveNotes = async () => {
    if (!id) return;

    const nextNotes = notesRef.current?.value || "";

    try {
      await dispatch(updateMyBookNotes({ id, notes: nextNotes })).unwrap();
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  const handleToggleStatus = async () => {
    if (!id) return;

    try {
      await dispatch(toggleMyBookStatus(id)).unwrap();
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  const handleGenerateSummary = async () => {
    if (!id) return;

    try {
      await dispatch(generateMyBookSummary(id)).unwrap();
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  const handleDeleteBook = async () => {
    if (!id) return;

    const confirmed = window.confirm("Remove this book from your collection?");
    if (!confirmed) return;

    try {
      await dispatch(deleteMyBook(id)).unwrap();
      navigate("/mybooks");
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  if (detailStatus === "loading") {
    return <LoadingSpinner label="Loading book details..." />;
  }

  if (detailError) {
    return (
      <div className="space-y-4">
        <AlertMessage type="error" message={detailError} />
        <Link className="btn" to="/mybooks">
          Back to My Books
        </Link>
      </div>
    );
  }

  if (!currentBook) {
    return (
      <div className="space-y-4">
        <AlertMessage type="warning" message="Book details are unavailable." />
        <Link className="btn" to="/mybooks">
          Back to My Books
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/mybooks" className="btn btn-ghost btn-sm">
          Back
        </Link>
        <span className={`badge badge-lg ${currentBook.isReading ? "badge-primary" : "badge-neutral"}`}>
          {currentBook.isReading ? "Currently Reading" : "Finished"}
        </span>
      </div>

      <AlertMessage type="error" message={mutationError} />
      <AlertMessage type="success" message={actionMessage} />
      <AlertMessage type="error" message={summaryError} />

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="card border border-base-300/60 bg-base-100 shadow-sm">
          <div className="card-body items-center">
            <img
              src={coverUrl}
              alt={currentBook.bookTitle}
              className="h-80 w-56 rounded-box border border-base-300 object-cover"
            />

            <div className="w-full space-y-2 pt-2 text-sm">
              <p className="font-semibold">{currentBook.bookAuthor || "Unknown author"}</p>
              <p className="text-base-content/70">Work ID: {currentBook.workId || "N/A"}</p>
              <p className="text-base-content/70">Book ID: {currentBook.bookId || "N/A"}</p>
              {currentBook.isbn ? <p className="text-base-content/70">ISBN: {currentBook.isbn}</p> : null}
            </div>

            <div className="card-actions mt-4 w-full flex-col">
              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={mutationStatus === "loading"}
                onClick={handleToggleStatus}
              >
                {currentBook.isReading ? "Mark Finished" : "Mark Reading"}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-error btn-block"
                disabled={mutationStatus === "loading"}
                onClick={handleDeleteBook}
              >
                Remove From List
              </button>
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <article className="card border border-base-300/60 bg-base-100 shadow-sm">
            <div className="card-body">
              <h1 className="text-3xl font-black tracking-tight">{currentBook.bookTitle}</h1>
              <p className="mt-2 whitespace-pre-wrap text-base-content/80">
                {currentBook.bookDesc || "No description available for this book."}
              </p>
            </div>
          </article>

          <article className="card border border-base-300/60 bg-base-100 shadow-sm">
            <div className="card-body">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Reading Notes</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={mutationStatus === "loading"}
                  onClick={handleSaveNotes}
                >
                  {mutationStatus === "loading" ? "Saving..." : "Save Notes"}
                </button>
              </div>

              <textarea
                key={currentBook.id}
                ref={notesRef}
                className="textarea textarea-bordered min-h-44 w-full"
                placeholder="Write your notes about this book..."
                defaultValue={currentBook.notes || ""}
              />
            </div>
          </article>

          <article className="card border border-base-300/60 bg-base-100 shadow-sm">
            <div className="card-body">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">AI Summary</h2>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={summaryStatus === "loading"}
                  onClick={handleGenerateSummary}
                >
                  {summaryStatus === "loading" ? "Generating..." : "Generate Summary"}
                </button>
              </div>

              {summaryStatus === "loading" ? (
                <div className="py-4">
                  <span className="loading loading-dots loading-lg text-secondary" />
                </div>
              ) : null}

              {summary ? (
                <p className="rounded-box bg-base-200/70 p-4 leading-relaxed text-base-content/85">
                  {summary}
                </p>
              ) : (
                <p className="text-base-content/70">
                  Generate a 3-5 sentence summary based on this book's metadata and description.
                </p>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default BookDetailPage;
