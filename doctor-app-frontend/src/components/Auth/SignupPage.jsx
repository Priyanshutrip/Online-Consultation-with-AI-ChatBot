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

function getPasswordStrengthLabel(password) {
  if (!password) return '';
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return 'Weak';
  if (score === 2 || score === 3) return 'Medium';
  return 'Strong';
}

export default function SignupPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState(ROLE.PATIENT);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');

  const [specialty, setSpecialty] = useState('Cardiology');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const endpoint = useMemo(() => {
    return role === ROLE.DOCTOR
      ? '/auth/signup/doctor'
      : '/auth/signup/patient';
  }, [role]);

  const passwordStrength = getPasswordStrengthLabel(password);

  function validateForm() {
    const next = {};

    if (!email) {
      next.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    if (!fullName.trim()) {
      next.fullName = 'Full name is required.';
    }

    if (!phone.trim()) {
      next.phone = 'Phone number is required.';
    }

    if (role === ROLE.PATIENT) {
      if (!age) {
        next.age = 'Age is required.';
      } else if (Number(age) <= 0) {
        next.age = 'Please enter a valid age.';
      }

      if (!gender) {
        next.gender = 'Gender is required.';
      }
    } else if (role === ROLE.DOCTOR) {
      if (!specialty) {
        next.specialty = 'Specialty is required.';
      }
      if (!qualification.trim()) {
        next.qualification = 'Qualification is required.';
      }
      if (!experienceYears) {
        next.experienceYears = 'Years of experience is required.';
      } else if (Number(experienceYears) < 0) {
        next.experienceYears = 'Please enter a valid value.';
      }
      if (!bio.trim()) {
        next.bio = 'Bio is required.';
      }
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError('');

    const isValid = validateForm();
    if (!isValid) return;

    setLoading(true);

    try {
      const payload =
        role === ROLE.DOCTOR
          ? {
              email,
              password,
              fullName,
              phone,
              specialty,
              qualification,
              experienceYears: Number(experienceYears),
              bio,
            }
          : {
              email,
              password,
              fullName,
              phone,
              age: Number(age),
              gender,
            };

      const res = await apiClient.post(endpoint, payload);
      const { token, userType, userId, fullName: createdFullName } =
        res?.data ?? {};

      if (!token) {
        throw new Error('Signup succeeded but token was not returned.');
      }

      localStorage.setItem('token', token);
      if (userType) localStorage.setItem('userType', userType);
      if (userId) localStorage.setItem('userId', String(userId));
      if (createdFullName || fullName) {
        localStorage.setItem('fullName', createdFullName || fullName);
      }

      const target =
        role === ROLE.DOCTOR ? '/doctor/dashboard' : '/patient/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Signup failed. Please try again.';
      setError(apiMessage);
    } finally {
      setLoading(false);
    }
  }

  function handleRoleChange(nextRole) {
    if (nextRole === role) return;
    setRole(nextRole);
    setFieldErrors({});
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
                    Create your account
                  </h1>
                </div>
              </div>

              <div className="mt-8 space-y-4 text-slate-700">
                <div className="rounded-2xl bg-blue-50 p-5">
                  <p className="font-semibold text-slate-900">
                    Designed for patients and doctors
                  </p>
                  <p className="mt-1 text-sm">
                    Easily manage appointments, consultations, and health
                    records in one secure place.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-100 p-5">
                    <p className="text-sm font-semibold text-slate-900">
                      Patients
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Book visits, track prescriptions, and chat with
                      specialists.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 p-5">
                    <p className="text-sm font-semibold text-slate-900">
                      Doctors
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Grow your practice and consult securely online.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 border-t border-slate-100 pt-6 text-sm text-slate-500">
                Your data is encrypted and handled with care.
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-full rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Sign up
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose your role and fill in your details.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 p-1">
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => handleRoleChange(ROLE.PATIENT)}
                    className={classNames(
                      'rounded-xl px-4 py-2 text-sm font-semibold transition',
                      role === ROLE.PATIENT
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                    aria-pressed={role === ROLE.PATIENT}
                  >
                    Patient Signup
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoleChange(ROLE.DOCTOR)}
                    className={classNames(
                      'rounded-xl px-4 py-2 text-sm font-semibold transition',
                      role === ROLE.DOCTOR
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                    aria-pressed={role === ROLE.DOCTOR}
                  >
                    Doctor Signup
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

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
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
                        className={classNames(
                          'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                          fieldErrors.email
                            ? 'border-red-300'
                            : 'border-slate-200',
                        )}
                        placeholder="you@example.com"
                      />
                    </div>
                    {fieldErrors.email ? (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Password
                    </label>
                    <div className="mt-2 space-y-1">
                      <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={classNames(
                          'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                          fieldErrors.password
                            ? 'border-red-300'
                            : 'border-slate-200',
                        )}
                        placeholder="At least 6 characters"
                      />
                      {fieldErrors.password ? (
                        <p className="text-xs text-red-600">
                          {fieldErrors.password}
                        </p>
                      ) : null}

                      {role === ROLE.PATIENT && password ? (
                        <div className="flex items-center justify-between text-xs">
                          <p className="text-slate-600">Strength:</p>
                          <p
                            className={classNames(
                              'font-semibold',
                              passwordStrength === 'Weak' && 'text-red-600',
                              passwordStrength === 'Medium' && 'text-amber-600',
                              passwordStrength === 'Strong' && 'text-green-600',
                            )}
                          >
                            {passwordStrength}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Full Name
                    </label>
                    <div className="mt-2">
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={classNames(
                          'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                          fieldErrors.fullName
                            ? 'border-red-300'
                            : 'border-slate-200',
                        )}
                        placeholder="Dr. Jane Doe"
                      />
                    </div>
                    {fieldErrors.fullName ? (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.fullName}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Phone
                    </label>
                    <div className="mt-2">
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={classNames(
                          'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                          fieldErrors.phone
                            ? 'border-red-300'
                            : 'border-slate-200',
                        )}
                        placeholder="+1 555 123 4567"
                      />
                    </div>
                    {fieldErrors.phone ? (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.phone}
                      </p>
                    ) : null}
                  </div>

                  {role === ROLE.PATIENT ? (
                    <>
                      <div>
                        <label
                          htmlFor="age"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Age
                        </label>
                        <div className="mt-2">
                          <input
                            id="age"
                            name="age"
                            type="number"
                            min="0"
                            required
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.age
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                            placeholder="30"
                          />
                        </div>
                        {fieldErrors.age ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.age}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="gender"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Gender
                        </label>
                        <div className="mt-2">
                          <select
                            id="gender"
                            name="gender"
                            required
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.gender
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        {fieldErrors.gender ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.gender}
                          </p>
                        ) : null}
                      </div>
                    </>
                  ) : null}

                  {role === ROLE.DOCTOR ? (
                    <>
                      <div>
                        <label
                          htmlFor="specialty"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Specialty
                        </label>
                        <div className="mt-2">
                          <select
                            id="specialty"
                            name="specialty"
                            required
                            value={specialty}
                            onChange={(e) => setSpecialty(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.specialty
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                          >
                            <option value="Cardiology">Cardiology</option>
                            <option value="Dermatology">Dermatology</option>
                            <option value="Neurology">Neurology</option>
                            <option value="Orthopedics">Orthopedics</option>
                            <option value="General">General</option>
                          </select>
                        </div>
                        {fieldErrors.specialty ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.specialty}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="qualification"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Qualification
                        </label>
                        <div className="mt-2">
                          <input
                            id="qualification"
                            name="qualification"
                            type="text"
                            required
                            value={qualification}
                            onChange={(e) => setQualification(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.qualification
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                            placeholder="MBBS, MD"
                          />
                        </div>
                        {fieldErrors.qualification ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.qualification}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="experienceYears"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Years of Experience
                        </label>
                        <div className="mt-2">
                          <input
                            id="experienceYears"
                            name="experienceYears"
                            type="number"
                            min="0"
                            required
                            value={experienceYears}
                            onChange={(e) => setExperienceYears(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.experienceYears
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                            placeholder="5"
                          />
                        </div>
                        {fieldErrors.experienceYears ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.experienceYears}
                          </p>
                        ) : null}
                      </div>

                      <div className="md:col-span-2">
                        <label
                          htmlFor="bio"
                          className="block text-sm font-semibold text-slate-800"
                        >
                          Bio
                        </label>
                        <div className="mt-2">
                          <textarea
                            id="bio"
                            name="bio"
                            rows="3"
                            required
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className={classNames(
                              'w-full rounded-2xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100',
                              fieldErrors.bio
                                ? 'border-red-300'
                                : 'border-slate-200',
                            )}
                            placeholder="Short professional summary..."
                          />
                        </div>
                        {fieldErrors.bio ? (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.bio}
                          </p>
                        ) : null}
                      </div>
                    </>
                  ) : null}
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
                      Creating account…
                    </>
                  ) : (
                    'Create account'
                  )}
                </button>

                <p className="text-center text-sm text-slate-600">
                  Already have account?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Login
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

