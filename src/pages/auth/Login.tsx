
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
} from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    console.log("Login submitted", {
      email,
      password,
      rememberMe,
    });
  };

  return (
    <main className="login-page">

      <div className="login-frame">

        <div className="login-window">

          {/* Browser Header */}
          <div className="browser-header">
            <div className="browser-dots">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="login-window-content">

            {/* LEFT LOGIN PANEL */}
            <section className="login-panel">

              <Link to="/" className="login-brand">
                <span className="brand-symbol">
                  ✺
                </span>
                <span>MentorHub</span>
              </Link>

              <div className="login-form-area">

                <div className="login-heading">
                  <h1>Welcome back</h1>
                  <p>Please enter your details.</p>
                </div>

                <form onSubmit={handleSubmit}>

                  <div className="login-field">
                    <label htmlFor="email">Email</label>

                    <div className="login-input">
                      <Mail size={16} />

                      <input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(event) =>
                          setEmail(event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="password">Password</label>

                    <div className="login-input">
                      <Lock size={16} />

                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(event) =>
                          setPassword(event.target.value)
                        }
                        required
                      />

                      <button
                        type="button"
                        className="login-eye"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showPassword
                          ? <EyeOff size={16} />
                          : <Eye size={16} />
                        }
                      </button>
                    </div>
                  </div>

                  <div className="login-options">

                    <label className="remember-option">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(event) =>
                          setRememberMe(event.target.checked)
                        }
                      />

                      <span className="custom-checkbox">
                        {rememberMe && <Check size={12} />}
                      </span>

                      Remember for 30 days
                    </label>

                    <Link to="/forgot-password">
                      Forgot password?
                    </Link>

                  </div>

                  <button
                    type="submit"
                    className="login-submit"
                  >
                    Sign In
                  </button>

                  <p className="login-signup">
                    Don't have an account?{" "}
                    <Link to="/register">Sign up</Link>
                  </p>

                </form>

              </div>

              <div className="login-footer">
                © MentorHub 2026
              </div>

            </section>

            {/* RIGHT ILLUSTRATION PANEL */}
            <section className="login-illustration">

              <div className="illustration-glow" />

              <svg
                className="path-illustration"
                viewBox="0 0 520 560"
                preserveAspectRatio="xMidYMid slice"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="trackGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#dce9d7" />
                    <stop offset="50%" stopColor="#a9bda8" />
                    <stop offset="100%" stopColor="#d6e4d1" />
                  </linearGradient>

                  <filter id="trackShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="9" />
                  </filter>

                  <radialGradient id="ballGradient" cx="35%" cy="25%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="70%" stopColor="#e8f1e5" />
                    <stop offset="100%" stopColor="#a4b8a3" />
                  </radialGradient>
                </defs>

                {/* Track shadow */}
                <path
                  d="M -60 425
                     C 45 365, 80 510, 145 445
                     C 215 370, 90 305, 195 270
                     C 290 235, 390 280, 365 190
                     C 340 105, 430 85, 555 115"
                  fill="none"
                  stroke="#617b64"
                  strokeWidth="90"
                  strokeLinecap="round"
                  opacity="0.3"
                  filter="url(#trackShadow)"
                  transform="translate(0 13)"
                />

                {/* Outer track */}
                <path
                  d="M -60 425
                     C 45 365, 80 510, 145 445
                     C 215 370, 90 305, 195 270
                     C 290 235, 390 280, 365 190
                     C 340 105, 430 85, 555 115"
                  fill="none"
                  stroke="#a4b9a3"
                  strokeWidth="76"
                  strokeLinecap="round"
                />

                {/* Main track surface */}
                <path
                  d="M -60 425
                     C 45 365, 80 510, 145 445
                     C 215 370, 90 305, 195 270
                     C 290 235, 390 280, 365 190
                     C 340 105, 430 85, 555 115"
                  fill="none"
                  stroke="url(#trackGradient)"
                  strokeWidth="61"
                  strokeLinecap="round"
                />

                {/* Track inner highlight */}
                <path
                  d="M -60 425
                     C 45 365, 80 510, 145 445
                     C 215 370, 90 305, 195 270
                     C 290 235, 390 280, 365 190
                     C 340 105, 430 85, 555 115"
                  fill="none"
                  stroke="#edf5e9"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.8"
                />

                {/* Small ball shadow */}
                <ellipse
                  cx="365"
                  cy="205"
                  rx="21"
                  ry="9"
                  fill="#687f68"
                  opacity="0.25"
                  filter="url(#trackShadow)"
                />

                {/* Ball */}
                <circle
                  cx="365"
                  cy="187"
                  r="19"
                  fill="url(#ballGradient)"
                />

                <circle
                  cx="359"
                  cy="180"
                  r="5"
                  fill="#ffffff"
                  opacity="0.9"
                />

              </svg>

            </section>

          </div>
        </div>
      </div>
    </main>
  );
}

export default Login;
