import { Outlet, Link, Navigate } from "react-router";
import { useSelector } from "react-redux";

function AuthLayout() {
  const token = useSelector((state) => state.auth.token);

  if (token) {
    return <Navigate to="/mybooks" replace />;
  }
  return (
    <div className="library-bg min-h-screen px-4 py-8 md:px-8 md:py-12 flex items-center justify-center">
      <div className="mx-auto w-full grid max-w-6xl items-stretch gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="hidden rounded-box border border-base-300/50 bg-base-100/70 p-10 shadow-sm backdrop-blur lg:flex lg:flex-col">
          <p className="title-font text-4xl text-primary">Booktiv8</p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight">
            A quiet digital library for focused readers.
          </h1>
          <p className="mt-4 text-base text-base-content/75">
            Search books, curate your reading shelf, track progress, and generate AI summaries when you need a quick refresher.
          </p>

          <div className="mt-8 grid gap-3">
            <div className="rounded-box border border-base-300/50 bg-base-200/60 p-4">
              <p className="font-semibold">Find by title</p>
              <p className="text-sm text-base-content/70">Quickly search Open Library records.</p>
            </div>
            <div className="rounded-box border border-base-300/50 bg-base-200/60 p-4">
              <p className="font-semibold">Track reading status</p>
              <p className="text-sm text-base-content/70">Separate currently reading and completed books.</p>
            </div>
            <div className="rounded-box border border-base-300/50 bg-base-200/60 p-4">
              <p className="font-semibold">Generate AI summary</p>
              <p className="text-sm text-base-content/70">Get a concise 3-5 sentence summary in one click.</p>
            </div>
          </div>

          <div className="mt-auto pt-8 text-sm text-base-content/70">
            Built for your personal reading rhythm.
          </div>
        </section>

        <section className="rounded-box border border-base-300/60 bg-base-100/85 p-6 shadow-lg backdrop-blur md:p-8">
          <Link to="/" className="title-font text-3xl text-primary lg:hidden">
            Booktiv8
          </Link>
          <div className="mt-5 lg:mt-0">
            <Outlet />
          </div>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;
