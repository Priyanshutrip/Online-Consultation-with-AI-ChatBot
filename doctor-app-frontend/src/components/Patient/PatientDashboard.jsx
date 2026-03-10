import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 ring-amber-100',
  CONFIRMED: 'bg-emerald-50 text-emerald-800 ring-emerald-100',
  CANCELLED: 'bg-rose-50 text-rose-800 ring-rose-100',
  COMPLETED: 'bg-blue-50 text-blue-800 ring-blue-100',
};

function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function PatientDashboard() {
  const navigate = useNavigate();

  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedName = localStorage.getItem('fullName') || 'Patient';
    const storedId = localStorage.getItem('userId') || '';
    setPatientName(storedName);
    setPatientId(storedId);
  }, []);

  const canLoadBookings = useMemo(() => Boolean(patientId), [patientId]);

  useEffect(() => {
    async function loadBookings() {
      if (!canLoadBookings) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const res = await apiClient.get(`/bookings/patient/${patientId}`);
        const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
        setBookings(data);
      } catch (err) {
        const apiMessage =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to load bookings.';
        setError(apiMessage);
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, [canLoadBookings, patientId]);

  function handleLogout() {
    localStorage.clear();
    navigate('/login', { replace: true });
  }

  function handleGoToChat() {
    navigate('/patient/chat');
  }

  function handleGoToDoctors() {
    navigate('/doctors');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:py-5">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-600 text-white sm:h-10 sm:w-10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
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
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Online Doctor
              </p>
              <p className="text-sm font-semibold text-slate-900 sm:text-base">
                Patient Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs sm:block sm:text-sm">
              <p className="font-semibold text-slate-900">
                {patientName || 'Patient'}
              </p>
              <p className="text-slate-500">Welcome back</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-rose-300 hover:text-rose-700 hover:shadow sm:px-4 sm:text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="col-span-1 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Chat with AI Doctor
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Get instant guidance for symptoms, follow-up questions, and health
              advice from our AI assistant, available 24/7.
            </p>
            <button
              type="button"
              onClick={handleGoToChat}
              className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
            >
              Start AI chat
            </button>
          </div>

          <div className="col-span-1 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Find &amp; Book Doctor
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Browse specialists, view profiles and availability, and book
              appointments in just a few clicks.
            </p>
            <button
              type="button"
              onClick={handleGoToDoctors}
              className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
            >
              Find a doctor
            </button>
          </div>

          <div className="col-span-1 rounded-3xl border border-slate-200 bg-gradient-to-b from-sky-50 to-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Health overview
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Keep track of your upcoming visits and recent consultations in one
              place.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Secure video consultations
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                Appointment reminders
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Prescription tracking
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              My Bookings
            </h2>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <svg
                  className="h-6 w-6 animate-spin text-blue-600"
                  viewBox="0 0 24 24"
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
                <p className="ml-3 text-sm text-slate-600">
                  Loading your bookings…
                </p>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </div>
            ) : !bookings.length ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 4h12a2 2 0 0 1 2 2v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                    />
                    <path
                      d="M8 3v3M16 3v3M4 9h16"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  No bookings yet
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  When you schedule an appointment, it will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {bookings.map((booking) => {
                  const id = booking.id || booking.bookingId || booking._id;
                  const doctorName =
                    booking.doctorName ||
                    booking.doctorFullName ||
                    booking.doctor?.fullName ||
                    'Doctor';
                  const specialty =
                    booking.specialty || booking.doctor?.specialty || '—';
                  const dateTime =
                    booking.scheduledAt ||
                    booking.scheduledTime ||
                    booking.appointmentTime ||
                    booking.dateTime;
                  const status = (booking.status || 'PENDING').toUpperCase();
                  const statusStyles =
                    STATUS_STYLES[status] || STATUS_STYLES.PENDING;

                  return (
                    <article
                      key={id}
                      className="flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-4 shadow-sm transition hover:border-blue-200 hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {doctorName}
                          </p>
                          <p className="text-xs text-slate-500">{specialty}</p>
                        </div>
                        <span
                          className={classNames(
                            'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                            statusStyles,
                          )}
                        >
                          {status}
                        </span>
                      </div>

                      <dl className="mt-3 space-y-1 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <dt className="font-medium text-slate-700">
                            When:
                          </dt>
                          <dd>{formatDateTime(dateTime)}</dd>
                        </div>
                      </dl>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

