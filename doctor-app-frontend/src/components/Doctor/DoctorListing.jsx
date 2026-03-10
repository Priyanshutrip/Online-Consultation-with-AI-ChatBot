import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'General',
];

function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getTodayISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function getDayOfWeekName(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const dayIndex = d.getDay(); // 0-6, Sunday-Saturday
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return days[dayIndex] || null;
}

function generateSlotsForDate(availability, dateStr) {
  if (!availability?.length || !dateStr) return [];
  const dayName = getDayOfWeekName(dateStr);
  if (!dayName) return [];

  const matching = availability.filter(
    (slot) =>
      (slot.dayOfWeek || '').toLowerCase() === dayName.toLowerCase(),
  );

  const slots = [];

  matching.forEach((slot) => {
    const duration = Number(slot.slotDuration || 30);
    const [startH = '09', startM = '00'] = String(slot.startTime || '').split(
      ':',
    );
    const [endH = '17', endM = '00'] = String(slot.endTime || '').split(':');

    const start = new Date(dateStr);
    start.setHours(Number(startH), Number(startM), 0, 0);

    const end = new Date(dateStr);
    end.setHours(Number(endH), Number(endM), 0, 0);

    const current = new Date(start);
    while (current < end) {
      slots.push(
        current
          .toTimeString()
          .slice(0, 5), // HH:MM
      );
      current.setMinutes(current.getMinutes() + duration);
    }
  });

  return [...new Set(slots)];
}

function renderStars(rating) {
  if (rating == null) return null;
  const value = Number(rating) || 0;
  const fullStars = Math.round(value);
  const stars = [];
  for (let i = 0; i < 5; i += 1) {
    stars.push(
      <svg
        key={i}
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={classNames(
          'h-4 w-4',
          i < fullStars ? 'text-amber-400' : 'text-slate-300',
        )}
      >
        <path
          d="M10 2.5 12.472 7l4.528.657-3.25 3.166.767 4.476L10 13.75l-4.517 2.54.767-4.476-3.25-3.166L7.528 7 10 2.5Z"
          fill="currentColor"
        />
      </svg>,
    );
  }
  return (
    <div className="flex items-center gap-1">
      {stars}
      <span className="text-xs text-slate-500">{value.toFixed(1)}</span>
    </div>
  );
}

export default function DoctorListing() {
  const navigate = useNavigate();

  const [patientId, setPatientId] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [bookingTime, setBookingTime] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    const storedId = localStorage.getItem('userId') || '';
    setPatientId(storedId);
  }, []);

  useEffect(() => {
    async function loadDoctors() {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get('/doctors');
        const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
        setDoctors(data);
      } catch (err) {
        const apiMessage =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to load doctors.';
        setError(apiMessage);
      } finally {
        setLoading(false);
      }
    }

    loadDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    const trimmedSearch = search.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const name =
        (doctor.fullName || doctor.name || '').toString().toLowerCase();
      const specialty =
        (doctor.specialty || '').toString().toLowerCase();

      const matchesName = trimmedSearch
        ? name.includes(trimmedSearch)
        : true;

      const matchesSpecialty =
        specialtyFilter === 'All'
          ? true
          : specialty === specialtyFilter.toLowerCase();

      return matchesName && matchesSpecialty;
    });
  }, [doctors, search, specialtyFilter]);

  const availableSlots = useMemo(
    () => generateSlotsForDate(availability, bookingDate),
    [availability, bookingDate],
  );

  function handleBack() {
    navigate(-1);
  }

  async function openDoctorModal(doctor) {
    setSelectedDoctor(doctor);
    setBookingDate(getTodayISO());
    setBookingTime('');
    setNotes('');
    setBookingError('');
    setBookingSuccess('');
    setAvailability([]);
    if (!doctor?.id && !doctor?.doctorId) return;

    const doctorId = doctor.id || doctor.doctorId;
    setAvailabilityLoading(true);
    try {
      const res = await apiClient.get(`/doctors/${doctorId}/availability`);
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setAvailability(data);
    } catch (err) {
      // Non-blocking for booking; just surface in error area.
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to load availability.';
      setBookingError(apiMessage);
    } finally {
      setAvailabilityLoading(false);
    }
  }

  function closeDoctorModal() {
    setSelectedDoctor(null);
    setAvailability([]);
    setBookingError('');
    setBookingSuccess('');
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    if (!selectedDoctor || !patientId || bookingLoading) return;

    if (!bookingDate || !bookingTime) {
      setBookingError('Please select a date and time.');
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    setBookingSuccess('');

    const doctorId = selectedDoctor.id || selectedDoctor.doctorId;

    try {
      const payload = {
        doctorId,
        scheduledDate: bookingDate,
        scheduledTime: bookingTime,
        notes: notes || undefined,
      };

      await apiClient.post('/bookings', payload, {
        params: { patientId },
      });

      setBookingSuccess('Booking confirmed!');

      setTimeout(() => {
        closeDoctorModal();
        navigate('/patient/dashboard');
      }, 1200);
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to create booking.';
      setBookingError(apiMessage);
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:py-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:text-slate-900"
            >
              <span className="sr-only">Back</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M15 5L9 12L15 19"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Find a doctor
              </p>
              <p className="text-sm font-semibold text-slate-900 sm:text-base">
                Browse specialists and book an appointment
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1 space-y-3">
              <div>
                <label
                  htmlFor="doctor-search"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Search by name
                </label>
                <div className="mt-1">
                  <input
                    id="doctor-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="e.g. Dr. Jane Doe"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="w-full sm:w-56">
                  <label
                    htmlFor="specialty-filter"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Specialty
                  </label>
                  <div className="mt-1">
                    <select
                      id="specialty-filter"
                      value={specialtyFilter}
                      onChange={(e) => setSpecialtyFilter(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    >
                      {SPECIALTIES.map((sp) => (
                        <option key={sp} value={sp}>
                          {sp}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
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
                  Loading doctors…
                </p>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </div>
            ) : !filteredDoctors.length ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  No doctors found
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDoctors.map((doctor) => {
                  const id = doctor.id || doctor.doctorId;
                  const name =
                    doctor.fullName ||
                    doctor.name ||
                    `Doctor ${id || ''}`;
                  const specialty = doctor.specialty || 'General';
                  const qualification = doctor.qualification || '—';
                  const experienceYears =
                    doctor.experienceYears ?? doctor.yearsOfExperience;
                  const rating = doctor.rating ?? doctor.averageRating;

                  return (
                    <article
                      key={id || name}
                      className="flex h-full flex-col rounded-3xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm transition hover:border-blue-200 hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {name}
                          </p>
                          <p className="text-xs text-blue-700">{specialty}</p>
                          <p className="mt-1 text-xs text-slate-600">
                            {qualification}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        {experienceYears != null ? (
                          <p>
                            <span className="font-semibold">
                              {experienceYears}
                            </span>{' '}
                            years experience
                          </p>
                        ) : null}
                        {rating != null ? (
                          <div>{renderStars(rating)}</div>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => openDoctorModal(doctor)}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
                      >
                        View &amp; Book
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {selectedDoctor ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-xl sm:p-6">
            <button
              type="button"
              onClick={closeDoctorModal}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
            >
              <span className="sr-only">Close</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Doctor details
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900 sm:text-xl">
                {selectedDoctor.fullName || selectedDoctor.name || 'Doctor'}
              </h2>
              <p className="text-sm text-blue-700">
                {selectedDoctor.specialty || 'General'}
              </p>

              <div className="mt-3 space-y-1 text-xs text-slate-600 sm:text-sm">
                {selectedDoctor.qualification ? (
                  <p>
                    <span className="font-semibold text-slate-800">
                      Qualification:
                    </span>{' '}
                    {selectedDoctor.qualification}
                  </p>
                ) : null}
                {selectedDoctor.experienceYears != null ? (
                  <p>
                    <span className="font-semibold text-slate-800">
                      Experience:
                    </span>{' '}
                    {selectedDoctor.experienceYears} years
                  </p>
                ) : null}
                {selectedDoctor.bio ? (
                  <p>
                    <span className="font-semibold text-slate-800">Bio:</span>{' '}
                    {selectedDoctor.bio}
                  </p>
                ) : null}
              </div>

              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600 sm:text-sm">
                {availabilityLoading ? (
                  <div className="flex items-center gap-2">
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
                    <span>Loading availability…</span>
                  </div>
                ) : availability.length ? (
                  <div>
                    <p className="font-semibold text-slate-800">
                      Weekly availability
                    </p>
                    <ul className="mt-1 space-y-1 text-xs">
                      {availability.map((slot, idx) => (
                        <li key={slot.id || idx}>
                          <span className="font-medium">
                            {slot.dayOfWeek || 'Day'}:
                          </span>{' '}
                          {slot.startTime}–{slot.endTime} ({slot.slotDuration} min)
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p>No availability information provided yet.</p>
                )}
              </div>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-4 space-y-3">
              {bookingError ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 sm:text-sm"
                >
                  {bookingError}
                </div>
              ) : null}
              {bookingSuccess ? (
                <div
                  role="status"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800 sm:text-sm"
                >
                  {bookingSuccess}
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Date
                  </label>
                  <div className="mt-1">
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayISO()}
                      max={addDays(new Date(), 60).toISOString().slice(0, 10)}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Select a future date within the next 2 months.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="booking-time"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Time slot
                  </label>
                  <div className="mt-1">
                    {availableSlots.length ? (
                      <select
                        id="booking-time"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                      >
                        <option value="">Select a time</option>
                        {availableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        No slots available for the selected date.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Notes (optional)
                </label>
                <div className="mt-1">
                  <textarea
                    id="booking-notes"
                    rows="3"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe your concern or symptoms..."
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={bookingLoading || !patientId}
                className={classNames(
                  'inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200',
                  (bookingLoading || !patientId) &&
                    'cursor-not-allowed opacity-70',
                )}
              >
                {bookingLoading ? 'Booking…' : 'Book appointment'}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

