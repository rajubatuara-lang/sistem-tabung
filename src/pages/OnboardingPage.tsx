import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabase';
import { LogOut, Wallet, HeartHandshake } from 'lucide-react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-blue-200 bg-white text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 transition';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 8; i++) code += chars[arr[i] % chars.length];
  return code;
}

export default function OnboardingPage() {
  const { profile, refreshProfile, signOut } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [spaceName, setSpaceName] = useState('Tabungan Kita');
  const [yourName, setYourName] = useState(profile?.full_name || '');
  const [partner1Name, setPartner1Name] = useState(profile?.full_name || '');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreate = async () => {
    setError('');
    if (!spaceName.trim()) return setError('Nama ruang keuangan wajib diisi');
    if (!partner1Name.trim()) return setError('Namamu wajib diisi');
    setBusy(true);
    const code = generateInviteCode();
    const { data: spaceData, error: spaceError } = await supabase
      .from('spaces')
      .insert({ name: spaceName.trim(), invite_code: code, partner1_name: partner1Name.trim() })
      .select()
      .single();
    if (spaceError || !spaceData) {
      setError('Gagal membuat ruang: ' + (spaceError?.message || 'coba lagi'));
      setBusy(false);
      return;
    }
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ space_id: spaceData.id, full_name: partner1Name.trim() })
      .eq('id', profile!.id);
    if (profileError) {
      setError('Gagal bergabung ke ruang: ' + profileError.message);
      setBusy(false);
      return;
    }
    await refreshProfile();
    setBusy(false);
    notify('Ruang keuangan berhasil dibuat');
  };

  const handleJoin = async () => {
    setError('');
    const code = inviteCode.trim().toUpperCase();
    if (!code) return setError('Kode undangan wajib diisi');
    setBusy(true);
    const { data: spaceData } = await supabase
      .from('spaces')
      .select('*')
      .eq('invite_code', code)
      .maybeSingle();
    if (!spaceData) {
      setError('Kode undangan tidak ditemukan');
      setBusy(false);
      return;
    }
    const nameToUse = yourName.trim() || profile?.full_name || '';
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ space_id: spaceData.id, full_name: nameToUse })
      .eq('id', profile!.id);
    if (profileError) {
      setError('Gagal bergabung: ' + profileError.message);
      setBusy(false);
      return;
    }
    // register as partner2 if slot free and name not taken
    if (!spaceData.partner2_name || spaceData.partner2_name === 'Pasangan 2') {
      await supabase.from('spaces').update({ partner2_name: nameToUse }).eq('id', spaceData.id);
    }
    await refreshProfile();
    setBusy(false);
    notify('Berhasil bergabung ke ruang keuangan');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-2xl shadow-blue-500/40 mb-4">
            <Wallet size={28} />
          </div>
          <h1 className="font-display text-2xl font-semibold text-stone-900">Selamat Datang{profile?.full_name ? `, ${profile.full_name}` : ''}</h1>
          <p className="text-sm text-stone-500 mt-1">Buat ruang keuangan bersama atau gabung dengan kode undangan</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl mb-6">
            {(['create', 'join'] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setError('');
                }}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30' : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                {t === 'create' ? 'Buat Ruang' : 'Gabung'}
              </button>
            ))}
          </div>

          {tab === 'create' ? (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1.5">Nama Ruang Keuangan</label>
                <input className={inputCls} value={spaceName} onChange={(e) => setSpaceName(e.target.value)} placeholder="Contoh: Rumah Kita" />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1.5">Namamu (Pasangan 1)</label>
                <input className={inputCls} value={partner1Name} onChange={(e) => setPartner1Name(e.target.value)} placeholder="Nama kamu" />
              </div>
              <button
                onClick={handleCreate}
                disabled={busy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 transition-all shadow-lg shadow-blue-500/30"
              >
                Buat Ruang Keuangan
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1.5">Kode Undangan</label>
                <input
                  className={`${inputCls} tracking-[0.3em] uppercase text-center font-semibold`}
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="XXXXXXXX"
                  maxLength={8}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-500 mb-1.5">Namamu (Pasangan 2)</label>
                <input className={inputCls} value={yourName} onChange={(e) => setYourName(e.target.value)} placeholder="Nama kamu" />
              </div>
              <button
                onClick={handleJoin}
                disabled={busy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
              >
                <HeartHandshake size={16} />
                Gabung ke Ruang
              </button>
            </div>
          )}

          {error && <p className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-2.5 mt-4 border border-red-200">{error}</p>}
        </div>

        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 mx-auto flex items-center gap-2 text-sm text-stone-400 hover:text-stone-600 transition-colors"
        >
          <LogOut size={14} />
          Keluar
        </button>
      </div>
    </div>
  );
}
