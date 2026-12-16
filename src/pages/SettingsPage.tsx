import { useState } from 'react';
import { Copy, Check, LogOut, Users, Wallet } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/shared';

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-sage-400/40 focus:border-sage-400 transition';
const labelCls = 'block text-xs font-medium text-stone-500 mb-1.5';

export default function SettingsPage() {
  const { space, updateSpace } = useData();
  const { profile, refreshProfile } = useAuth();
  const { notify } = useToast();
  const [name, setName] = useState(space?.name || '');
  const [p1, setP1] = useState(space?.partner1_name || '');
  const [p2, setP2] = useState(space?.partner2_name || '');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!space) return null;

  const handleSave = async () => {
    if (!name.trim() || !p1.trim() || !p2.trim()) {
      notify('Semua nama wajib diisi', 'error');
      return;
    }
    setSaving(true);
    const res = await updateSpace({ name: name.trim(), partner1_name: p1.trim(), partner2_name: p2.trim() });
    setSaving(false);
    if (res.error) notify(res.error, 'error');
    else notify('Pengaturan disimpan');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(space.invite_code);
      setCopied(true);
      notify('Kode undangan disalin');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Gagal menyalin kode', 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Pengaturan" subtitle="Kelola ruang keuangan bersama kalian" />

      {/* Invite code */}
      <div className="bg-gradient-to-br from-sage-700 via-sage-600 to-sage-800 rounded-3xl p-6 sm:p-8 text-white mb-6 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-sm text-white/70 flex items-center gap-2">
            <Users size={16} />
            Kode Undangan Pasangan
          </p>
          <div className="flex items-center gap-3 mt-3">
            <span className="font-display text-3xl font-semibold tracking-[0.25em]">{space.invite_code}</span>
            <button
              onClick={copyCode}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
              aria-label="Salin kode"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <p className="text-sm text-white/60 mt-3">
            Minta pasanganmu mendaftar lalu masukkan kode ini untuk bergabung ke ruang keuangan bersama.
          </p>
        </div>
      </div>

      {/* Space settings */}
      <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm mb-6">
        <h3 className="font-display font-semibold text-stone-900 mb-4 flex items-center gap-2">
          <Wallet size={18} className="text-sage-700" />
          Identitas Ruang Keuangan
        </h3>
        <div className="flex flex-col gap-4 max-w-lg">
          <div>
            <label className={labelCls}>Nama Ruang</label>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Nama Pasangan 1</label>
              <input className={inputCls} value={p1} onChange={(e) => setP1(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Nama Pasangan 2</label>
              <input className={inputCls} value={p2} onChange={(e) => setP2(e.target.value)} />
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="self-start px-6 py-2.5 rounded-xl bg-sage-700 text-white text-sm font-semibold hover:bg-sage-800 disabled:opacity-60 transition-colors"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {/* Account info */}
      <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
        <h3 className="font-display font-semibold text-stone-900 mb-4">Akun</h3>
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between py-2 border-b border-stone-50">
            <span className="text-stone-400">Nama</span>
            <span className="font-medium text-stone-800">{profile?.full_name || '-'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-stone-50">
            <span className="text-stone-400">Email</span>
            <span className="font-medium text-stone-800">{profile?.email || '-'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-stone-400">Ruang Keuangan</span>
            <span className="font-medium text-stone-800">{space.name}</span>
          </div>
        </div>
        <button
          onClick={() => {
            refreshProfile();
            notify('Profil disegarkan');
          }}
          className="mt-4 text-sm text-sage-700 font-medium hover:text-sage-800 transition-colors"
        >
          Segarkan Data
        </button>
      </div>
    </div>
  );
}
