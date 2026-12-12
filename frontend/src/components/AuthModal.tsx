
import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Ticket,
  User,
  X,
} from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onLogin: (params: { email: string; password: string }) => Promise<void>;
  onRegister: (params: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode,
  onClose,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg(null);
      setPassword('');
      setShowPassword(false);
    }
  }, [initialMode, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'signup' && name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!email.trim().includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        await onLogin({
          email: email.trim().toLowerCase(),
          password,
        });
      } else {
        await onRegister({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
      }

      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to authenticate.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-[2px] p-4"
    >
      <div className="bg-surface-container-lowest border border-outline rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-outline flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
              <Ticket className="w-4 h-4" aria-hidden="true" />
            </span>

            <span
              id="auth-modal-title"
              className="font-headline text-base font-semibold text-on-surface"
            >
              EVENTRA Account
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-xl border border-outline">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-headline text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                mode === 'login'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Login
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-headline text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                mode === 'signup'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="text-center space-y-1.5">
            <h2 className="font-headline text-2xl font-bold text-on-surface">
              {mode === 'login'
                ? 'Welcome back to EVENTRA'
                : 'Join EVENTRA Ticketing'}
            </h2>

            <p className="font-body text-sm text-on-surface-variant">
              {mode === 'login'
                ? 'Sign in to browse upcoming events, reserve seats, and manage your digital e-tickets.'
                : 'Register with your name, email, and password to start booking live events across India.'}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-error text-on-error text-sm font-body"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block font-headline text-xs font-semibold text-on-surface mb-1.5"
                >
                  Full Name
                </label>

                <div className="relative flex items-center">
                  <User
                    className="w-4 h-4 absolute left-3.5 text-muted-grey pointer-events-none"
                    aria-hidden="true"
                  />

                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block font-headline text-xs font-semibold text-on-surface mb-1.5"
              >
                Email Address
              </label>

              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3.5 text-muted-grey pointer-events-none"
                  aria-hidden="true"
                />

                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block font-headline text-xs font-semibold text-on-surface mb-1.5"
              >
                Password
              </label>

              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3.5 text-muted-grey pointer-events-none"
                  aria-hidden="true"
                />

                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-outline bg-surface-container-lowest font-body text-sm text-on-surface placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-primary"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-muted-grey hover:text-on-surface cursor-pointer p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-60"
            >
              {loading
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant font-body">
            <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Protected by token-based JWT authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
};
