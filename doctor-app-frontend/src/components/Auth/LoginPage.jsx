import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

const ROLE = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
};

function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function LoginPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState(ROLE.PATIENT);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const endpoint = useMemo(() => {
    return role === ROLE.DOCTOR ? '/auth/login/doctor' : '/auth/login/patient';
  }, [role]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const res = await apiClient.post(endpoint, { email, password });
      const { token, userType, userId, fullName } = res?.data ?? {};

      if (!token) {
        throw new Error('Login succeeded but token was not returned.');
      }

      localStorage.setItem('token', token);
      if (userType) localStorage.setItem('userType', userType);
      if (userId) localStorage.setItem('userId', String(userId));
      if (fullName) localStorage.setItem('fullName', fullName);

      const target =
        role === ROLE.DOCTOR ? '/doctor/dashboard' : '/patient/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Login failed. Please try again.';
      setError(apiMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-white">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10">
        <div className="grid w-full items-stretch gap-8 lg:grid-cols-2">
          <div className="hidden lg:flex">
            <div className="w-full rounded-3xl border border-blue-100 bg-white p-10 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M12 6v6M9 9h6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold tracking-wide text-blue-700">
                    Online Doctor Consultation
                  </p>
                  <h1 className="text-2xl font-bold text-slate-900">
                    Welcome back
                  </h1>
                </div>
              </div>

              <div className="mt-8 space-y-4 text-slate-700">
                <div className="rounded-2xl bg-blue-50 p-5">
                  <p className="font-semibold text-slate-900">
                    Secure, fast, and private
                  </p>
                  <p className="mt-1 text-sm">
                    Log in to manage appointments, consult online, and access
                    your health records.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-100 p-5">
                    <p className="text-sm font-semibold text-slate-900">
                      Patients
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Book visits and chat with doctors.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 p-5">
                    <p className="text-sm font-semibold text-slate-900">
                      Doctors
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Manage consultations and schedules.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 border-t border-slate-100 pt-6 text-sm text-slate-500">
                By continuing, you agree to our terms and privacy policy.
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-full rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Sign in
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose your role and enter your credentials.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 p-1">
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setRole(ROLE.PATIENT)}
                    className={classNames(
                      'rounded-xl px-4 py-2 text-sm font-semibold transition',
                      role === ROLE.PATIENT
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                    aria-pressed={role === ROLE.PATIENT}
                  >
                    Patient Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole(ROLE.DOCTOR)}
                    className={classNames(
                      'rounded-xl px-4 py-2 text-sm font-semibold transition',
                      role === ROLE.DOCTOR
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                    aria-pressed={role === ROLE.DOCTOR}
                  >
                    Doctor Login
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error ? (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Email
                  </label>
                  <div className="mt-2">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Password
                  </label>
                  <div className="mt-2">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={classNames(
                    'inline-flex w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition focus:outline-none focus:ring-4 focus:ring-blue-200',
                    loading
                      ? 'bg-blue-400'
                      : 'bg-blue-600 hover:bg-blue-700',
                  )}
                >
                  {loading ? (
                    <>
                      <svg
                        className="-ml-1 mr-2 h-4 w-4 animate-spin text-white"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
                        />
                      </svg>
                      Logging in…
                    </>
                  ) : (
                    'Login'
                  )}
                </button>

                <p className="text-center text-sm text-slate-600">
                  Don&apos;t have account?{' '}
                  <Link
                    to="/signup"
                    className="font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Sign Up
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

