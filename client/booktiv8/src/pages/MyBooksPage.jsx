import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AlertMessage from "../components/AlertMessage";
import BookCard from "../components/BookCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  clearMyBookMessages,
  fetchMyBooks,
  toggleMyBookStatus,
} from "../store/slices/myBooksSlice";

function MyBooksPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items,
    listStatus,
    listError,
    actionMessage,
    mutationError,
    mutationStatus,
  } = useSelector((state) => state.myBooks);

  useEffect(() => {
    dispatch(fetchMyBooks());

    return () => {
      dispatch(clearMyBookMessages());
    };
  }, [dispatch]);

  const currentlyReadingBooks = items.filter((book) => book.isReading);
  const finishedBooks = items.filter((book) => !book.isReading);

  const handleViewDetail = (id) => {
    navigate(`/mybooks/${id}`);
  };

  const handleToggleStatus = async (id) => {
    try {
      await dispatch(toggleMyBookStatus(id)).unwrap();
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  if (listStatus === "loading") {
    return <LoadingSpinner label="Loading your shelf..." />;
  }

  return (
    <section className="space-y-6">
      <header className="animate-rise-in rounded-box border border-base-300/60 bg-base-100/80 p-6 shadow-sm">
        <p className="title-font text-3xl text-primary">My Library</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Your reading list at a glance</h1>
        <p className="mt-2 text-base-content/70">
          Organize your books, track progress, and jump into details to add notes or generate an AI summary.
        </p>
      </header>

      <AlertMessage type="error" message={listError} />
      <AlertMessage type="error" message={mutationError} />
      <AlertMessage type="success" message={actionMessage} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Currently Reading</h2>
          <span className="badge badge-primary badge-lg">{currentlyReadingBooks.length}</span>
        </div>

        {currentlyReadingBooks.length === 0 ? (
          <EmptyState
            title="No books in progress"
            subtitle="Search for your next book and add it to your shelf."
            action={
              <Link to="/search" className="btn btn-sm btn-primary">
                Search Books
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {currentlyReadingBooks.map((book, index) => (
              <div
                key={book.id}
                className="animate-rise-in"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <BookCard book={book} onView={handleViewDetail} onToggle={handleToggleStatus} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Finished Reading</h2>
          <span className="badge badge-neutral badge-lg">{finishedBooks.length}</span>
        </div>

        {finishedBooks.length === 0 ? (
          <EmptyState
            title="No finished books yet"
            subtitle="Once you mark a book as completed, it will appear here."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {finishedBooks.map((book, index) => (
              <div
                key={book.id}
                className="animate-rise-in"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <BookCard book={book} onView={handleViewDetail} onToggle={handleToggleStatus} />
              </div>
            ))}
          </div>
        )}
      </section>

      {mutationStatus === "loading" ? (
        <p className="text-sm text-base-content/70">Updating your shelf...</p>
      ) : null}
    </section>
  );
}

export default MyBooksPage;
