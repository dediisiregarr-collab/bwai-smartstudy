import React, { useState } from 'react';
import { Mail, Lock, User, Sparkles, Brain, ArrowRight, Loader2, KeyRound, AlertCircle, CheckCircle } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (user: { name: string; email: string }) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  // Navigation inside login: 'login' | 'register' | 'forgot'
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Input fields state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // States for UX feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Simulating existing users database in localStorage for testing accounts
  const getStoredUsers = (): Array<{ email: string; name: string; pass: string }> => {
    const list = localStorage.getItem('smartstudy_mock_db');
    if (!list) {
      return [
        { email: 'dediisiregarr@gmail.com', name: 'Dedi Siregar', pass: 'dedi123' },
        { email: 'mahasiswa@univ.ac.id', name: 'Budi Santoso', pass: 'budi123' }
      ];
    }
    try {
      return JSON.parse(list);
    } catch {
      return [];
    }
  };

  const saveToStoredUsers = (users: Array<{ email: string; name: string; pass: string }>) => {
    localStorage.setItem('smartstudy_mock_db', JSON.stringify(users));
  };

  // Field validation helper
  const validateEmail = (input: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(input.trim());
  };

  // Handler: Standard Email/Password Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    const trimmedPassword = password;

    // 1. Basic checks for empty fields
    if (!trimmedEmail) {
      setErrorMsg('Email tidak boleh kosong. Silakan isi email mahasiswa Anda.');
      return;
    }
    if (!trimmedPassword) {
      setErrorMsg('Kata sandi tidak boleh kosong. Silakan masuk kata sandi Anda.');
      return;
    }

    // 2. Format checks
    if (!validateEmail(trimmedEmail)) {
      setErrorMsg('Format alamat email tidak valid (contoh: nama@kampus.ac.id).');
      return;
    }

    setIsLoading(true);

    // Simulate server verification delay (1.2 seconds)
    setTimeout(() => {
      const users = getStoredUsers();
      const user = users.find(u => u.email.toLowerCase() === trimmedEmail.toLowerCase());

      if (!user) {
        // If user is new but formats match, we creatively auto-register or reject based on standard simulation
        setIsLoading(false);
        setErrorMsg('Email ini belum terdaftar. Silakan klik "Daftar Akun Baru" terlebih dahulu.');
        return;
      }

      if (user.pass !== trimmedPassword) {
        setIsLoading(false);
        setErrorMsg('Kata sandi salah. Silakan periksa kembali atau gunakan fitur Lupa Sandi.');
        return;
      }

      // Success
      setSuccessMsg(`Selamat datang kembali, ${user.name}! Mengalihkan ke ruang belajar...`);
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess({ name: user.name, email: user.email });
      }, 800);
    }, 1200);
  };

  // Handler: Simulated Register Action
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password;

    // 1. Field Emptiness
    if (!trimmedName) {
      setErrorMsg('Nama lengkap tidak boleh kosong agar penasihat AI bisa menyapa Anda.');
      return;
    }
    if (!trimmedEmail) {
      setErrorMsg('Email tidak boleh kosong.');
      return;
    }
    if (!trimmedPassword) {
      setErrorMsg('Kata sandi baru tidak boleh kosong.');
      return;
    }

    // 2. Password Strength Check
    if (trimmedPassword.length < 6) {
      setErrorMsg('Kata sandi harus minimal terdiri dari 6 karakter untuk melindungi rencana belajar.');
      return;
    }

    // 3. Email validation
    if (!validateEmail(trimmedEmail)) {
      setErrorMsg('Format email tidak valid.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Anda harus menyetujui Ketentuan Penggunaan SmartStudy AI.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = getStoredUsers();
      const exists = users.some(u => u.email.toLowerCase() === trimmedEmail.toLowerCase());

      if (exists) {
        setIsLoading(false);
        setErrorMsg('Email ini telah terdaftar. Gunakan menu log in atau reset sandi.');
        return;
      }

      // Add user
      const newUser = { email: trimmedEmail, name: trimmedName, pass: trimmedPassword };
      users.push(newUser);
      saveToStoredUsers(users);

      setSuccessMsg('Pendaftaran akun berhasil! Silakan masuk ke dalam dasbor cerdas Anda.');
      
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess({ name: newUser.name, email: newUser.email });
      }, 1000);
    }, 1200);
  };

  // Handler: Simulated Password Recovery
  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Silakan masukkan alamat email yang ingin dipulihkan.');
      return;
    }
    if (!validateEmail(trimmedEmail)) {
      setErrorMsg('Format email tidak valid.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setSuccessMsg(`Instruksi pengaturan ulang sandi telah dikirim ke: ${trimmedEmail}. Silakan periksa kotak masuk atau spam dalam 2 menit.`);
      setIsLoading(false);
      // Wait and return to login screen
      setTimeout(() => {
        setView('login');
        setSuccessMsg('');
      }, 5000);
    }, 1000);
  };

  // Handler: Simulated Google OAuth Sign-in flow
  const handleGoogleSignIn = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    // Simulate visual Google Sign-In delay
    setTimeout(() => {
      // Simulate OAuth redirect or authorization payload
      const googleUser = {
        name: 'Dedi Siregar (Google)',
        email: 'dediisiregarr@gmail.com'
      };

      setSuccessMsg('Otorisasi Google Berhasil! Mengakses akun mahasiswa Anda...');
      
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(googleUser);
      }, 800);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans">
      
      {/* Visual background ambient details representing AI/Productivity slate aesthetic */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70 pointer-events-none" />
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-violet-100/50 rounded-full blur-3xl pointer-events-none" />

      {/* Main Single-Card Container (styled minimalist and SaaS-like) */}
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/40 p-6 sm:p-8 relative z-10 transition-all duration-300">
        
        {/* Header - App title logo & visual branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white p-3 rounded-2xl shadow-md shadow-indigo-600/10 mb-4 animate-bounce-subtle">
            <Brain className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-1.5 font-sans">
            SmartStudy <span className="text-indigo-600">AI</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium font-sans">
            Plan smarter, study better with AI.
          </p>
        </div>

        {/* Dynamic Alerts inside Card */}
        {errorMsg && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-start gap-2.5 animate-fade-in font-sans">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5 animate-fade-in font-sans">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{successMsg}</div>
          </div>
        )}

        {/* View renderer */}
        {view === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-sans">
                Email Mahasiswa
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="login-email-input"
                  type="email"
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nim@student.univ.ac.id"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-sans"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider font-sans">
                  Kata Sandi
                </label>
                <button
                  id="forgot-password-link"
                  type="button"
                  tabIndex={-1}
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setView('forgot');
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer transition-colors"
                >
                  Lupa Sandi?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="login-password-input"
                  type="password"
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-sans"
                />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 mt-2 font-sans"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sedang Masuk...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Separator */}
            <div className="relative my-6 flex items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-semibold uppercase tracking-widest font-mono">
                atau
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* Google Authentication */}
            <button
              id="login-google-btn"
              type="button"
              disabled={isLoading}
              onClick={handleGoogleSignIn}
              className="w-full bg-white hover:bg-slate-50 border border-slate-250 rounded-xl py-2.5 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer transition-all flex items-center justify-center gap-2.5 font-sans"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
              ) : (
                <svg className="w-4 h-4 hover:opacity-95" viewBox="0 0 24 24" fill="none">
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.1-2 3.7-4.9 3.7-8.7z" />
                  <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1 .7-2.4 1.1-4.3 1.1-3.3 0-6.1-2.2-7.1-5.2l-3.8 3c2 3.9 6 6.5 10.9 6.5z" />
                  <path fill="#FBBC05" d="M4.9 14.1c-.3-.8-.4-1.7-.4-2.6 0-.9.1-1.8.4-2.6l-3.8-3C.4 7.6 0 9.7 0 12s.4 4.4 1.1 6.1l3.8-3z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.1 0 3.1 2.6 1.1 6.5l3.8 3c1-3 3.8-5.2 7.1-5.2z" />
                </svg>
              )}
              <span>Lanjutkan dengan Google</span>
            </button>

            {/* Hint text / navigation toggle */}
            <div className="text-center pt-4 border-t border-slate-100 mt-2">
              <p className="text-xs text-slate-500 font-sans">
                Belum punya akun?{' '}
                <button
                  id="toggle-register-view-btn"
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setView('register');
                  }}
                  className="text-indigo-600 hover:text-indigo-800 font-bold inline-flex items-center gap-0.5 cursor-pointer ml-1 transition-colors"
                >
                  Daftar Akun Baru
                </button>
              </p>
            </div>
            
            {/* Quick Helper Credentials Tip */}
            <div className="p-3 bg-slate-50 hover:bg-indigo-50/35 border border-slate-100 rounded-xl transition-colors text-[10.5px] text-slate-500 leading-relaxed font-mono">
              <span className="font-extrabold text-indigo-700">💡 Preset Demo Fast-In:</span><br/>
              Email: <code className="bg-slate-200/60 px-1 py-0.2 rounded text-slate-900">dediisiregarr@gmail.com</code> <br/>
              Sandi: <code className="bg-slate-200/60 px-1 py-0.2 rounded text-slate-900">dedi123</code>
            </div>
          </form>
        )}

        {view === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 font-sans">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-sans">
                Nama Lengkap Anda
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="register-fullname-input"
                  type="text"
                  disabled={isLoading}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dedi Siregar"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-sans">
                Email Akademik / Pribadi
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="register-email-input"
                  type="email"
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@student.univ.ac.id"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-sans"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Buat Kata Sandi Baru
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="register-password-input"
                  type="password"
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 karakter keamanan"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <input
                id="register-agree-checkbox"
                type="checkbox"
                disabled={isLoading}
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="register-agree-checkbox" className="text-xs text-slate-600 leading-normal select-none cursor-pointer">
                Saya menyetujui Ketentuan Penggunaan, privasi belajar terlindungi oleh algoritma enkripsi SmartStudy AI.
              </label>
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mendaftarkan Akun...</span>
                </>
              ) : (
                <>
                  <span>Selesaikan Pendaftaran</span>
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Sudah memiliki akun?{' '}
                <button
                  id="toggle-login-view-btn"
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setView('login');
                  }}
                  className="text-indigo-600 hover:text-indigo-800 font-bold cursor-pointer transition-colors"
                >
                  Masuk Sekarang
                </button>
              </p>
            </div>
          </form>
        )}

        {view === 'forgot' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 font-sans_">
            <div className="p-3 bg-indigo-50 text-indigo-800 rounded-xl text-xs leading-relaxed flex items-start gap-2 mb-2 font-sans">
              <KeyRound className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
              <span>Masukkan email Anda yang terdaftar. Kami akan memformulasikan link pengaturan ulang sandi dan menyalurkannya instan.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-sans">
                Email Terdaftar
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="forgot-email-input"
                  type="email"
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dediisiregarr@gmail.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-sans"
                />
              </div>
            </div>

            <button
              id="forgot-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2 mt-2 font-sans"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mengirim Email...</span>
                </>
              ) : (
                <span>Atur Ulang Sandi Saya</span>
              )}
            </button>

            <div className="text-center pt-2">
              <button
                id="forgot-cancel-btn"
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setView('login');
                }}
                className="text-xs text-slate-500 hover:text-slate-700 font-bold cursor-pointer transition-colors font-sans"
              >
                Kembali ke Form Masuk
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Decorative Brand Tagline Footer (Minimal and clean in bottom) */}
      <div className="absolute bottom-4 left-0 w-full text-center text-[10.5px] text-slate-400/80 font-mono font-medium tracking-tight pointer-events-none">
        SmartStudy AI • Universitas Cerdas Mandiri Kelas Dunia
      </div>
    </div>
  );
}
