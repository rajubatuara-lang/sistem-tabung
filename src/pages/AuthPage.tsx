import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Heart, Wallet, Loader2 } from 'lucide-react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-sage-400/40 focus:border-sage-400 transition';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-sage-600 text-white shadow-lg shadow-sage-600/20 mb-4">
            <Wallet size={28} />
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">OUR POCKET</h1>
          <p className="text-sm text-stone-500 mt-2 flex items-center justify-center gap-1.5">
            <Heart size={14} className="text-terracotta-500" />
            Tabungan bersama untuk masa depan bersama
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-stone-100 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl mb-6">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError('');
                }}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                  mode === m ? 'bg-white text-sage-800 shadow-sm' : 'text-stone-500'
                }`}
              >
                {m === 'login' ? 'Masuk' : 'Daftar'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1.5">Nama Lengkap</label>
                <input
                  className={inputCls}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama panggilan kamu"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1.5">Email</label>
              <input
                type="email"
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1.5">Kata Sandi</label>
              <input
                type="password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>

            {error && (
              <p className="text-sm text-terracotta-700 bg-terracotta-50 rounded-xl px-4 py-2.5">{error}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              {mode === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>

          {mode === 'signup' && (
            <p className="text-xs text-stone-400 text-center mt-4 leading-relaxed">
              Setelah mendaftar, buat ruang keuangan bersama lalu bagikan kode undangan ke pasanganmu.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
