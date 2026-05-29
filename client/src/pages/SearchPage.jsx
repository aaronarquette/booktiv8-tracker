import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AlertMessage from "../components/AlertMessage";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PaginationControls from "../components/PaginationControls";
import SearchResultCard from "../components/SearchResultCard";
import {
  addBookToMyList,
  clearMyBookMessages,
  fetchMyBooks,
} from "../store/slices/myBooksSlice";
import { searchBooksByTitle } from "../store/slices/searchSlice";

function SearchPage() {
  const dispatch = useDispatch();

  const { query, limit, page, books, totalPages, totalBooks, status, error } = useSelector(
    (state) => state.search,
  );

  const { mutationStatus, mutationError, actionMessage } = useSelector(
    (state) => state.myBooks,
  );

  const [searchInput, setSearchInput] = useState(query || "");
  const [selectedLimit, setSelectedLimit] = useState(limit || 10);
  const [addingBookId, setAddingBookId] = useState(null);

  useEffect(() => {
    return () => {
      dispatch(clearMyBookMessages());
    };
  }, [dispatch]);

  const handleSearchSubmit = async (event) => {
    event.preventDefault();

    if (!searchInput.trim()) return;

    await dispatch(
      searchBooksByTitle({
        q: searchInput.trim(),
        page: 1,
        limit: Number(selectedLimit),
      }),
    );
  };

  const handlePageChange = async (nextPage) => {
    await dispatch(
      searchBooksByTitle({
        q: query || searchInput.trim(),
        page: nextPage,
        limit: Number(selectedLimit),
      }),
    );
  };

  const handleAddBook = async (bookId) => {
    if (!bookId) return;

    setAddingBookId(bookId);

    try {
      await dispatch(addBookToMyList(bookId)).unwrap();
      await dispatch(fetchMyBooks());
    } catch {
      // Rejected errors are handled in redux state.
    } finally {
      setAddingBookId(null);
    }
  };

  return (
    <section className="space-y-6">
      <header className="animate-rise-in rounded-box border border-base-300/60 bg-base-100/80 p-6 shadow-sm">
        <p className="title-font text-3xl text-primary">Book Search</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Find your next read</h1>
        <p className="mt-2 text-base-content/70">
          Search by title and add books directly to your personal reading list.
        </p>
      </header>

      <form onSubmit={handleSearchSubmit} className="card border border-base-300/60 bg-base-100/85 shadow-sm">
        <div className="card-body gap-4 md:flex-row md:items-end">
          <fieldset className="fieldset flex-1">
            <legend className="fieldset-legend">Book title</legend>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Try: The Lord of the Rings"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              required
            />
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend">Limit</legend>
            <select
              className="select select-bordered"
              value={selectedLimit}
              onChange={(event) => setSelectedLimit(Number(event.target.value))}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
            </select>
          </fieldset>

          <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
            {status === "loading" ? "Searching..." : "Search"}
          </button>
        </div>
      </form>

      <AlertMessage type="error" message={error} />
      <AlertMessage type="error" message={mutationError} />
      <AlertMessage type="success" message={actionMessage} />

      {status === "loading" ? (
        <LoadingSpinner label="Searching books..." />
      ) : (
        <>
          {books.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-base-content/70">
                Showing page {page} of {totalPages} ({totalBooks} total books)
              </p>

              <div className="space-y-3">
                {books.map((book, index) => (
                  <div
                    key={`${book.workId || "unknown"}-${index}`}
                    className="animate-rise-in"
                    style={{ animationDelay: `${index * 40}ms` }}
                  >
                    <SearchResultCard
                      book={book}
                      isAdding={
                        mutationStatus === "loading" && addingBookId === book.bookId
                      }
                      onAdd={handleAddBook}
                    />
                  </div>
                ))}
              </div>

              <PaginationControls
                page={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          ) : (
            <EmptyState
              title="Start with a title"
              subtitle="Search for any book title to see results from Open Library."
            />
          )}
        </>
      )}
    </section>
  );
}

export default SearchPage;
