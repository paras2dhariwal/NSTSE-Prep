import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert, User } from 'lucide-react';
import { checkLoginCredentials } from '../engine/storage';

interface LoginViewProps {
  onLoginSuccess: (userId: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError('Please enter both your Login ID and Password.');
      return;
    }
    if (!checkLoginCredentials(loginId, password)) {
      setError('Invalid Login ID or Password. Check your Class 9 NSTSE credentials and try again.');
      return;
    }
    setError('');
    onLoginSuccess(loginId.trim());
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        {/* Left editorial academic panel */}
        <div className="lg:col-span-5 bg-slate-900 text-slate-100 p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-mono text-blue-400 tracking-wide">
              Class 9 · National Science Talent Search Exam
            </p>
            <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              NSTSE Offline Prep Workbench
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Built for uninterrupted offline practice across Mathematics, Physics, Chemistry, Biology, and Critical Thinking.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 space-y-3 text-xs text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Offline Question Bank</span>
              <span className="font-mono font-medium text-white tabular-nums">5,000 Questions</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Difficulty Scaling</span>
              <span className="font-mono font-medium text-white">Progressive Q1 → Q25+</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Anti-Memorization</span>
              <span className="font-mono font-medium text-white">Fresh Values Every Run</span>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-xl font-bold text-slate-900">Student Sign In</h2>
            <p className="mt-1 text-sm text-slate-600">
              Sign in to access your offline practice papers, editable PDF bank, AI mentor, and reports.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="nstse-login-id" className="block text-sm font-medium text-slate-800">
                  Login ID
                </label>
                <div className="mt-1.5 relative">
                  <User
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="nstse-login-id"
                    type="text"
                    autoComplete="username"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter Login ID"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="nstse-password" className="block text-sm font-medium text-slate-800">
                  Password
                </label>
                <div className="mt-1.5 relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="nstse-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Password"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 cursor-pointer"
              >
                Unlock Prep Workspace
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
