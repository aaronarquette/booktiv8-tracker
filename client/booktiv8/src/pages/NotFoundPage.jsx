import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl rounded-box border border-base-300 bg-base-100 p-8 text-center shadow-sm">
      <p className="title-font text-4xl text-primary">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-base-content/70">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link to="/mybooks" className="btn btn-primary mt-6">
        Back to My Books
      </Link>
    </div>
  );
}

export default NotFoundPage;
