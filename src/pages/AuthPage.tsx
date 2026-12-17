import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { mockStorage } from '@/lib/mockStorage';
import { Heart, Wallet, Loader2, User, Sparkles, ArrowRight } from 'lucide-react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-blue-200 bg-white text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 transition';

// Mock users for development
const MOCK_USERS = [
  { name: 'Raju', email: 'raju@example.com', avatar: '👨' },
  { name: 'Jovita', email: 'jovita@example.com', avatar: '👩' },
];

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup' | 'mock'>('mock');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Check if using mock client
  const useMockClient = !import.meta.env.VITE_SUPABASE_URL || 
    import.meta.env.VITE_SUPABASE_URL === 'your-project-url-here';

  const handleMockLogin = async (user: typeof MOCK_USERS[0]) => {
    setBusy(true);
    setError('');
    
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock login will be handled by mock client
    const { error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: 'mock-password',
    });
    
    if (error) {
      setError('Gagal masuk: ' + error.message);
    }
    setBusy(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi');
      return;
    }
    setBusy(true);
    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Nama lengkap wajib diisi');
        setBusy(false);
        return;
      }
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (signUpError) {
        setError(
          signUpError.message.includes('already registered')
            ? 'Email sudah terdaftar. Silakan masuk.'
            : 'Gagal mendaftar: ' + signUpError.message
        );
        setBusy(false);
        return;
      }
      // auto sign-in after sign-up (email confirmation off)
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError('Akun dibuat. Silakan masuk secara manual.');
        setMode('login');
      }
      setBusy(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setError('Email atau kata sandi salah');
      setBusy(false);
      return;
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-indigo-200/20 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
      
      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-2xl shadow-blue-500/40 mb-6">
            <Wallet size={36} />
          </div>
          <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
            Tabungan Bersama
          </h1>
          <p className="text-stone-600 flex items-center justify-center gap-2">
            <Heart size={16} className="text-red-500" fill="currentColor" />
            Kelola keuangan bersama dengan bijak
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8">
          {useMockClient && mode === 'mock' ? (
            // Mock Login Mode
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-sm font-medium mb-4">
                  <Sparkles size={14} />
                  Mode Demo
                </div>
                <h2 className="text-xl font-bold text-stone-800 mb-2">Pilih Pengguna</h2>
                <p className="text-sm text-stone-500">Login sebagai Raju atau Jovita</p>
              </div>

              <div className="space-y-3">
                {MOCK_USERS.map((user) => (
                  <button
                    key={user.email}
                    onClick={() => handleMockLogin(user)}
                    disabled={busy}
                    className="group w-full p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border-2 border-blue-200 hover:border-blue-400 transition-all disabled:opacity-60 flex items-center gap-4"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-3xl shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                      {user.avatar}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-bold text-stone-800 text-lg">{user.name}</p>
                      <p className="text-sm text-stone-500">{user.email}</p>
                    </div>
                    <ArrowRight size={24} className="text-blue-600 group-hover:translate-x-1 transition-transform" />
                  </button>
                ))}
              </div>

              {error && (
                <p className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3 border border-red-200">{error}</p>
              )}

              <div className="pt-4 border-t border-stone-200">
                <button
                  onClick={() => setMode('login')}
                  className="w-full text-sm text-stone-500 hover:text-blue-600 transition-colors"
                >
                  Atau login dengan email →
                </button>
                <button
                  onClick={() => {
                    if (confirm('Hapus semua data demo?')) {
                      mockStorage.clearAll();
                      window.location.reload();
                    }
                  }}
                  className="w-full text-xs text-red-500 hover:text-red-700 transition-colors mt-2"
                >
                  🗑️ Hapus Semua Data Demo
                </button>
              </div>
            </div>
          ) : (
            // Regular Login/Signup Mode
            <>
              <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl mb-6">
                {(['login', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setMode(m);
                      setError('');
                    }}
                    className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                      mode === m 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30' 
                        : 'text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    {m === 'login' ? 'Masuk' : 'Daftar'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-2">Nama Lengkap</label>
                    <input
                      className={inputCls}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama panggilan kamu"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-2">Email</label>
                  <input
                    type="email"
                    className={inputCls}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-2">Kata Sandi</label>
                  <input
                    type="password"
                    className={inputCls}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3 border border-red-200">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                >
                  {busy && <Loader2 size={16} className="animate-spin" />}
                  {mode === 'login' ? 'Masuk' : 'Daftar'}
                </button>
              </form>

              {useMockClient && (
                <div className="pt-4 border-t border-stone-200 mt-4">
                  <button
                    onClick={() => setMode('mock')}
                    className="w-full text-sm text-stone-500 hover:text-blue-600 transition-colors"
                  >
                    ← Kembali ke mode demo
                  </button>
                </div>
              )}

              {mode === 'signup' && (
                <p className="text-xs text-stone-400 text-center mt-4 leading-relaxed">
                  Setelah mendaftar, buat ruang keuangan bersama lalu bagikan kode undangan ke pasanganmu.
                </p>
              )}
            </>
          )}
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-stone-400 mt-6">
          Dibuat dengan ❤️ untuk pasangan yang peduli masa depan
        </p>
      </div>
    </div>
  );
}
