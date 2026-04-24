import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AlertMessage from "../components/AlertMessage";
import { clearAuthError, registerUser } from "../store/slices/authSlice";

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { registerStatus, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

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
      await dispatch(registerUser(form)).unwrap();
      navigate("/login");
    } catch {
      // Rejected errors are handled in redux state.
    }
  };

  return (
    <div className="animate-rise-in space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-sm text-base-content/70">Start your personal digital library in minutes.</p>
      </div>

      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Username</legend>
          <input
            type="text"
            name="username"
            className="input input-bordered w-full"
            placeholder="Your username"
            value={form.username}
            onChange={handleChange}
            required
          />
        </fieldset>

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
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
        </fieldset>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={registerStatus === "loading"}
        >
          {registerStatus === "loading" ? "Registering..." : "Register"}
        </button>
      </form>

      <p className="text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link to="/login" className="link link-primary">
          Login here
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
