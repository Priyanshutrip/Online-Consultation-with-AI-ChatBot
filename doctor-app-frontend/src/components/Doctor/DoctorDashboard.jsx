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

function formatDate(value, options) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, options);
}

export default function DoctorDashboard() {
  const navigate = useNavigate();

  const [doctorName, setDoctorName] = useState('');
  const [doctorId, setDoctorId] = useState('');

  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);

  const [availability, setAvailability] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState('');
  const [availabilitySuccess, setAvailabilitySuccess] = useState('');

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [filterPendingOnly, setFilterPendingOnly] = useState(true);

  useEffect(() => {
    const storedName = localStorage.getItem('fullName') || 'Doctor';
    const storedId = localStorage.getItem('userId') || '';
    setDoctorName(storedName);
    setDoctorId(storedId);
  }, []);

  const canLoad = useMemo(() => Boolean(doctorId), [doctorId]);

  useEffect(() => {
    async function loadAvailability() {
      if (!canLoad) {
        setAvailabilityLoading(false);
        return;
      }

      setAvailabilityLoading(true);
      setAvailabilityError('');

      try {
        const res = await apiClient.get(`/doctors/${doctorId}/availability`);
        const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
        setAvailability(data);
      } catch (err) {
        const apiMessage =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to load availability.';
        setAvailabilityError(apiMessage);
      } finally {
        setAvailabilityLoading(false);
      }
    }

    loadAvailability();
  }, [canLoad, doctorId]);

  async function refreshBookings() {
    if (!canLoad) {
      setBookingsLoading(false);
      return;
    }

    setBookingsLoading(true);
    setBookingsError('');

    try {
      const res = await apiClient.get(`/bookings/doctor/${doctorId}`);
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setBookings(data);
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to load bookings.';
      setBookingsError(apiMessage);
    } finally {
      setBookingsLoading(false);
    }
  }

  useEffect(() => {
    refreshBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canLoad, doctorId]);

  function handleLogout() {
    localStorage.clear();
    navigate('/login', { replace: true });
  }

  async function handleAvailabilitySubmit(e) {
    e.preventDefault();
    if (!doctorId) return;

    setAvailabilitySuccess('');
    setAvailabilityError('');

    try {
      await apiClient.post(
        `/doctors/${doctorId}/availability`,
        null,
        {
          params: {
            dayOfWeek,
            startTime,
            endTime,
            slotDuration,
          },
        },
      );
      setAvailabilitySuccess('Availability updated successfully.');

      const res = await apiClient.get(`/doctors/${doctorId}/availability`);
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setAvailability(data);
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to update availability.';
      setAvailabilityError(apiMessage);
    }
  }

  async function updateBookingStatus(bookingId, status) {
    setBookingSuccess('');
    setBookingsError('');
    try {
      await apiClient.put(`/bookings/${bookingId}/status`, null, {
        params: { status },
      });
      setBookingSuccess(
        status === 'CONFIRMED'
          ? 'Booking accepted successfully.'
          : 'Booking updated successfully.',
      );
      await refreshBookings();
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to update booking status.';
      setBookingsError(apiMessage);
    }
  }

  const visibleBookings = useMemo(() => {
    if (!filterPendingOnly) return bookings;
    return bookings.filter(
      (b) => (b.status || 'PENDING').toUpperCase() === 'PENDING',
    );
  }, [bookings, filterPendingOnly]);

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
                Doctor Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs sm:block sm:text-sm">
              <p className="font-semibold text-slate-900">
                {doctorName || 'Doctor'}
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
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              Manage your availability
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Set your working hours so patients can book slots that work for you.
            </p>

            <form onSubmit={handleAvailabilitySubmit} className="mt-4 space-y-4">
              {availabilityError ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                >
                  {availabilityError}
                </div>
              ) : null}
              {availabilitySuccess ? (
                <div
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                >
                  {availabilitySuccess}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dayOfWeek"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Day of week
                  </label>
                  <div className="mt-2">
                    <select
                      id="dayOfWeek"
                      name="dayOfWeek"
                      value={dayOfWeek}
                      onChange={(e) => setDayOfWeek(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    >
                      <option>Monday</option>
                      <option>Tuesday</option>
                      <option>Wednesday</option>
                      <option>Thursday</option>
                      <option>Friday</option>
                      <option>Saturday</option>
                      <option>Sunday</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="slotDuration"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Slot duration (minutes)
                  </label>
                  <div className="mt-2">
                    <select
                      id="slotDuration"
                      name="slotDuration"
                      value={slotDuration}
                      onChange={(e) => setSlotDuration(Number(e.target.value))}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    >
                      <option value={15}>15</option>
                      <option value={30}>30</option>
                      <option value={45}>45</option>
                      <option value={60}>60</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="startTime"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Start time
                  </label>
                  <div className="mt-2">
                    <input
                      id="startTime"
                      name="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="endTime"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    End time
                  </label>
                  <div className="mt-2">
                    <input
                      id="endTime"
                      name="endTime"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 sm:w-auto"
              >
                Save availability
              </button>
            </form>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-900">
                Current availability
              </h3>
              <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-700">
                {availabilityLoading ? (
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <svg
                      className="h-4 w-4 animate-spin text-blue-600"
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
                    Loading availability…
                  </div>
                ) : !availability.length ? (
                  <p className="text-xs text-slate-600">
                    No availability configured yet.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {availability.map((slot, idx) => (
                      <li
                        key={slot.id || idx}
                        className="flex items-center justify-between rounded-xl bg-white px-3 py-2"
                      >
                        <span className="font-medium text-slate-900">
                          {slot.dayOfWeek || dayOfWeek}
                        </span>
                        <span className="text-slate-600">
                          {(slot.startTime || startTime) || ''} –{' '}
                          {(slot.endTime || endTime) || ''}
                        </span>
                        <span className="text-xs text-slate-500">
                          {slot.slotDuration || slotDuration} min
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Incoming booking requests
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Review new booking requests and confirm or cancel them.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    checked={filterPendingOnly}
                    onChange={(e) => setFilterPendingOnly(e.target.checked)}
                  />
                  Pending only
                </label>
                <button
                  type="button"
                  onClick={refreshBookings}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 hover:shadow"
                >
                  Refresh
                </button>
              </div>
            </div>

            {bookingsError ? (
              <div
                role="alert"
                className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {bookingsError}
              </div>
            ) : null}
            {bookingSuccess ? (
              <div
                role="status"
                className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                {bookingSuccess}
              </div>
            ) : null}

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/60">
              {bookingsLoading ? (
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
                    Loading booking requests…
                  </p>
                </div>
              ) : !visibleBookings.length ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-sm font-semibold text-slate-900">
                    No booking requests
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    New patient requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="min-w-full text-left text-xs text-slate-700 sm:text-sm">
                    <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-2">Patient</th>
                        <th className="px-4 py-2">Specialty</th>
                        <th className="px-4 py-2">Date</th>
                        <th className="px-4 py-2">Time</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleBookings.map((booking) => {
                        const id = booking.id || booking.bookingId || booking._id;
                        const patientName =
                          booking.patientName ||
                          booking.patientFullName ||
                          booking.patient?.fullName ||
                          'Patient';
                        const specialty =
                          booking.specialty || booking.doctor?.specialty || '—';
                        const dateValue =
                          booking.scheduledAt ||
                          booking.scheduledDate ||
                          booking.appointmentDate ||
                          booking.dateTime;
                        const timeValue =
                          booking.scheduledAt ||
                          booking.scheduledTime ||
                          booking.appointmentTime ||
                          booking.dateTime;
                        const status = (booking.status || 'PENDING').toUpperCase();
                        const statusStyles =
                          STATUS_STYLES[status] || STATUS_STYLES.PENDING;

                        return (
                          <tr key={id} className="border-t border-slate-200">
                            <td className="px-4 py-3 text-slate-900">
                              {patientName}
                            </td>
                            <td className="px-4 py-3">{specialty}</td>
                            <td className="px-4 py-3">
                              {formatDate(dateValue, { dateStyle: 'medium' })}
                            </td>
                            <td className="px-4 py-3">
                              {formatDate(timeValue, { timeStyle: 'short' })}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={classNames(
                                  'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                                  statusStyles,
                                )}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBookingStatus(id, 'CONFIRMED')
                                  }
                                  className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBookingStatus(id, 'CANCELLED')
                                  }
                                  className="inline-flex items-center rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

