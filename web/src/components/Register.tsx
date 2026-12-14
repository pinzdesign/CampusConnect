import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type {
  Institution,
  InstitutionEducation,
  RegisterRequest,
  LoginResponse,
  User,
} from '../types';

import { apiRequest } from '../api/client';

interface RegisterProps {
  onLogin: (response: LoginResponse) => void;
  onSwitchToLogin: (message?: string) => void;
}

export default function Register({
  onLogin,
  onSwitchToLogin,
}: RegisterProps) {
  // FORM STATE

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  // EDUCATIONAL COMMUNITY

  const [institutions, setInstitutions] =
    useState<Institution[]>([]);

  const [educations, setEducations] =
    useState<InstitutionEducation[]>([]);

  const [institutionId, setInstitutionId] =
    useState('');

  const [communityId, setCommunityId] =
    useState('');

  // LOADING AND ERROR STATE

  const [loadingInstitutions, setLoadingInstitutions] =
    useState(true);

  const [loadingEducations, setLoadingEducations] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');
  const [referenceError, setReferenceError] =
    useState('');

  // RETRIEVE INSTITUTIONS

  useEffect(() => {
    const controller = new AbortController();

    apiRequest<Institution[]>(
      '/institutions',
      { signal: controller.signal },
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setInstitutions(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setReferenceError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingInstitutions(false);
        }
      });

    return () => controller.abort();
  }, []);

  // RETRIEVE EDUCATIONS FOR SELECTED INSTITUTION

  useEffect(() => {
    if (!institutionId) {
      return;
    }

    const controller = new AbortController();

    setLoadingEducations(true);
    setReferenceError('');

    apiRequest<InstitutionEducation[]>(
      `/institutions/${institutionId}/educations`,
      { signal: controller.signal },
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setEducations(data);
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setReferenceError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingEducations(false);
        }
      });

    return () => controller.abort();
  }, [institutionId]);

  // HANDLE INSTITUTION CHANGE

  function handleInstitutionChange(value: string) {
    setInstitutionId(value);
    setCommunityId('');
    setEducations([]);
    setLoadingEducations(Boolean(value));
    setReferenceError('');
    setError('');
  }

  // REGISTER STUDENT

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError('');

    // FRONTEND VALIDATION

    if (name.trim().length < 2) {
      setError(
        'Your name must contain at least 2 characters.',
      );
      return;
    }

    if (password.length < 8) {
      setError(
        'Password must contain at least 8 characters.',
      );
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError(
        'Password must not exceed 72 UTF-8 bytes.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (
      !institutionId ||
      !communityId ||
      !educations.some(
        (education) =>
          education.id === Number(communityId),
      )
    ) {
      setError(
        'Please select your institution and education.',
      );
      return;
    }

    setLoading(true);

    const registration: RegisterRequest = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      institution_education_id: Number(communityId),
    };

    try {
      // CREATE USER

      await apiRequest<User>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(registration),
        },
      );

      // AUTOMATICALLY SIGN IN

      try {
        const session =
          await apiRequest<LoginResponse>(
            '/auth/login',
            {
              method: 'POST',
              body: JSON.stringify({
                email: registration.email,
                password: registration.password,
              }),
            },
          );

        onLogin(session);
      } catch {
        // ACCOUNT EXISTS, EVEN IF LOGIN FAILED

        onSwitchToLogin(
          'Account created successfully. Please sign in.',
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Registration failed',
      );
    } finally {
      setLoading(false);
    }
  }

  // RENDER

  return (
    <div className="login-card register-card">
      <h2>Create an account</h2>

      <p>Join your campus community.</p>

      <form onSubmit={handleSubmit}>
        {/* PERSONAL INFORMATION */}

        <label htmlFor="register-name">
          Full name
        </label>

        <input
          id="register-name"
          type="text"
          placeholder="Your full name"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          autoComplete="name"
          minLength={2}
          maxLength={100}
          disabled={loading}
          required
        />

        <label htmlFor="register-email">
          Email address
        </label>

        <input
          id="register-email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          autoComplete="email"
          maxLength={255}
          disabled={loading}
          required
        />

        {/* PASSWORD */}

        <label htmlFor="register-password">
          Password
        </label>

        <input
          id="register-password"
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          disabled={loading}
          required
        />

        <label htmlFor="register-confirm-password">
          Confirm password
        </label>

        <input
          id="register-confirm-password"
          type="password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(event.target.value)
          }
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          disabled={loading}
          required
        />

        {/* EDUCATIONAL COMMUNITY */}

        <div className="register-section-heading">
          Your educational community
        </div>

        <label htmlFor="register-institution">
          Institution
        </label>

        <select
          id="register-institution"
          value={institutionId}
          onChange={(event) =>
            handleInstitutionChange(event.target.value)
          }
          disabled={loading || loadingInstitutions}
          required
        >
          <option value="">
            {loadingInstitutions
              ? 'Loading institutions...'
              : 'Select institution'}
          </option>

          {institutions.map((institution) => (
            <option
              key={institution.id}
              value={institution.id}
            >
              {institution.name}
            </option>
          ))}
        </select>

        <label htmlFor="register-education">
          Education
        </label>

        <select
          id="register-education"
          value={communityId}
          onChange={(event) =>
            setCommunityId(event.target.value)
          }
          disabled={
            loading ||
            !institutionId ||
            loadingEducations
          }
          required
        >
          <option value="">
            {!institutionId
              ? 'Select institution first'
              : loadingEducations
                ? 'Loading educations...'
                : educations.length === 0
                  ? 'No educations available'
                  : 'Select education'}
          </option>

          {educations.map((education) => (
            <option
              key={education.id}
              value={education.id}
            >
              {education.educations.name}
            </option>
          ))}
        </select>

        <div className="community-notice">
          <strong>Choose your community carefully.</strong>

          <p>
            Your institution and education determine
            which community you belong to and cannot
            be changed after registration.
          </p>
        </div>

        {/* ERRORS */}

        {referenceError && (
          <p className="error" role="alert">
            {referenceError}
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            loading ||
            loadingInstitutions ||
            loadingEducations ||
            !communityId
          }
        >
          {loading
            ? 'Creating account...'
            : 'Create account'}
        </button>
      </form>

      <div className="auth-switch">
        <span>Already have an account?</span>

        <button
          type="button"
          className="text-button"
          disabled={loading}
          onClick={() => onSwitchToLogin()}
        >
          Sign in
        </button>
      </div>
    </div>
  );
}