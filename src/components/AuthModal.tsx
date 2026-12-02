import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Phone, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'login',
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, password, phone });
      }
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#1d1a1c]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="popover-drop bg-white rounded-[24px] max-w-[420px] w-full p-6 shadow-2xl border border-[#1d1a1c]/10 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#f39419]/15 flex items-center justify-center text-[#f39419]">
              <Lock className="w-4 h-4" />
            </span>
            <h3 className="font-serif-display text-[24px] text-[#1d1a1c]">
              {mode === 'login' ? 'Sign In to Bhajarangi' : 'Join Bhajarangi Travel'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f5f3f2] flex items-center justify-center hover:bg-[#fbe7da] transition-colors"
          >
            <X className="w-4 h-4 text-[#1d1a1c]" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex bg-[#f5f3f2] rounded-full p-1 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage(null);
            }}
            className={`flex-1 py-1.5 text-[13px] font-semibold rounded-full transition-all ${
              mode === 'login'
                ? 'bg-white text-[#1d1a1c] shadow-sm'
                : 'text-[#5c5156] hover:text-[#1d1a1c]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage(null);
            }}
            className={`flex-1 py-1.5 text-[13px] font-semibold rounded-full transition-all ${
              mode === 'register'
                ? 'bg-white text-[#1d1a1c] shadow-sm'
                : 'text-[#5c5156] hover:text-[#1d1a1c]'
            }`}
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-[12px] bg-red-50 text-red-600 text-[13px] flex items-start gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-[12px] font-medium text-[#5c5156] mb-1">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7f83]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Somchai Prasert"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-[12px] border border-[#1d1a1c]/15 text-[14px] text-[#1d1a1c] focus:outline-none focus:border-[#1d1a1c]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#5c5156] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7f83]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-[12px] border border-[#1d1a1c]/15 text-[14px] text-[#1d1a1c] focus:outline-none focus:border-[#1d1a1c]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#5c5156] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7f83]" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-[12px] border border-[#1d1a1c]/15 text-[14px] text-[#1d1a1c] focus:outline-none focus:border-[#1d1a1c]"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-[12px] font-medium text-[#5c5156] mb-1">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7f83]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+66 81 234 5678"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-[12px] border border-[#1d1a1c]/15 text-[14px] text-[#1d1a1c] focus:outline-none focus:border-[#1d1a1c]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-full bg-[#f39419] hover:bg-[#e1850e] text-white text-[14.5px] font-semibold transition-colors flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(243,148,25,0.25)] disabled:opacity-70"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center text-[12.5px] text-[#8a7f83]">
          {mode === 'login' ? (
            <p>
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#f39419] hover:underline"
              >
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#f39419] hover:underline"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
