import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch, useSelector } from "react-redux";
import AlertMessage from "../components/AlertMessage";
import {
  clearAuthError,
  loginUser,
  loginWithGoogle,
} from "../store/slices/authSlice";

function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loginStatus, googleStatus, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await dispatch(loginUser(form)).unwrap();
      navigate("/mybooks");
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) return;

    try {
      await dispatch(loginWithGoogle(credentialResponse.credential)).unwrap();
      navigate("/mybooks");
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  return (
    <div className="animate-rise-in space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-sm text-base-content/70">Log in to continue your reading journey.</p>
      </div>

      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Email</legend>
          <input
            type="email"
            name="email"
            className="input input-bordered w-full"
            placeholder="your@email.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Password</legend>
          <input
            type="password"
            name="password"
            className="input input-bordered w-full"
            placeholder="Your password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </fieldset>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={loginStatus === "loading"}
        >
          {loginStatus === "loading" ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="divider">or</div>

      {hasGoogleClientId ? (
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => dispatch(clearAuthError())}
            useOneTap
          />
        </div>
      ) : (
        <AlertMessage
          type="warning"
          message="Google login is unavailable. Please try again later."
        />
      )}

      {googleStatus === "loading" ? <p className="text-center text-sm">Signing in with Google...</p> : null}

      <p className="text-center text-sm text-base-content/70">
        Do not have an account?{" "}
        <Link to="/register" className="link link-primary">
          Register here
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
