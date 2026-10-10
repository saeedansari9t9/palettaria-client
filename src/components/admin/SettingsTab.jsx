import { useState, useEffect } from 'react';
import { useSettingsStore, useAuthStore, DEFAULT_SETTINGS } from '../../store';
import {
  Store, Truck, CreditCard, Shield, Lock, Save,
  RotateCcw, Check, AlertCircle, Phone, Mail, MapPin,
  Sparkles, DollarSign, ExternalLink, Eye, EyeOff, Building2,
  Smartphone, Bell
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsTab() {
  const { settings, loading, fetchSettings, updateSettings, changePassword, updateProfile } = useSettingsStore();
  const { user: currentUser } = useAuthStore();

  const [formData, setFormData] = useState(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general'); // general | shipping | payments | security

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Profile update state
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || ''
      });
    }
  }, [currentUser]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveSettings = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    const res = await updateSettings(formData);
    setSaving(false);

    if (res.ok) {
      toast.success('Store settings updated successfully! ✨');
    } else {
      toast.error(res.error || 'Failed to save settings');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error('Please enter current and new password');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    const res = await changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    });
    setSavingPassword(false);

    if (res.ok) {
      toast.success('Admin password updated successfully! 🔐');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      toast.error(res.error || 'Failed to update password');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      toast.error('Name and email are required');
      return;
    }

    setSavingProfile(true);
    const res = await updateProfile(profileForm);
    setSavingProfile(false);

    if (res.ok) {
      toast.success('Admin profile updated successfully! 👤');
    } else {
      toast.error(res.error || 'Failed to update profile');
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all settings back to default values?')) {
      setFormData(DEFAULT_SETTINGS);
      toast('Reset to defaults — click "Save Changes" to apply.', { icon: 'ℹ️' });
    }
  };

  const navItems = [
    { id: 'general',  label: 'General & Store',   icon: Store,      desc: 'Name, contacts, announcement banner' },
    { id: 'shipping', label: 'Shipping & Delivery', icon: Truck,     desc: 'Delivery fees, free shipping, timelines' },
    { id: 'payments', label: 'Payment Accounts',    icon: CreditCard, desc: 'JazzCash, EasyPaisa, bank transfer details' },
    { id: 'security', label: 'Admin & Security',    icon: Shield,     desc: 'Admin profile, password change' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Sub Navigation Tabs ───────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-gray-100/80 rounded-2xl border border-gray-200/60 max-w-fit">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <Icon size={15} className={active ? 'text-brand-500' : 'text-gray-400'} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ── Content Sections ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Forms */}
        <div className="lg:col-span-2 space-y-6">

          {/* SECTION 1: General & Store Info */}
          {activeSection === 'general' && (
            <div className="card p-6 border border-gray-100 shadow-xs space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Store size={18} className="text-brand-500" />
                  Store Identity & Contacts
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">Customize your brand details, customer support info and header banner.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Store Name</label>
                  <input
                    type="text"
                    value={formData.storeName || ''}
                    onChange={(e) => handleChange('storeName', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="Palettaria"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Store Tagline</label>
                  <input
                    type="text"
                    value={formData.tagline || ''}
                    onChange={(e) => handleChange('tagline', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="Handmade with love & devotion"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <Bell size={13} className="text-brand-500" />
                    Top Announcement Bar Text
                  </label>
                  <input
                    type="text"
                    value={formData.announcement || ''}
                    onChange={(e) => handleChange('announcement', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="Free shipping on orders above Rs. 2,500 across Pakistan! ✨"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                    <Mail size={13} className="text-gray-400" /> Customer Support Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail || ''}
                    onChange={(e) => handleChange('contactEmail', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                    <Phone size={13} className="text-[#25D366]" /> Official WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={formData.whatsapp || ''}
                    onChange={(e) => handleChange('whatsapp', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                    placeholder="0327-8282721"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                    <MapPin size={13} className="text-gray-400" /> Studio Location / Address
                  </label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="Studio Palettaria, Karachi, Pakistan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Instagram Profile Link</label>
                  <input
                    type="url"
                    value={formData.instagramUrl || ''}
                    onChange={(e) => handleChange('instagramUrl', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="https://instagram.com/palettaria"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Currency & Symbol</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.currency || 'PKR'}
                      onChange={(e) => handleChange('currency', e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                      placeholder="PKR"
                    />
                    <input
                      type="text"
                      value={formData.currencySymbol || 'Rs.'}
                      onChange={(e) => handleChange('currencySymbol', e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                      placeholder="Rs."
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSettings}
                  className="btn-primary py-2 px-5 text-xs shadow-brand flex items-center gap-1.5 cursor-pointer"
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save General Settings'}
                </button>
              </div>
            </div>
          )}

          {/* SECTION 2: Shipping & Delivery Rules */}
          {activeSection === 'shipping' && (
            <div className="card p-6 border border-gray-100 shadow-xs space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Truck size={18} className="text-brand-500" />
                  Shipping Rates & Delivery Rules
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">Control courier fees, free shipping incentives, and estimated transit times.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Standard Shipping Fee (Rs.)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-mono">Rs.</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.shippingFee !== undefined ? formData.shippingFee : 200}
                      onChange={(e) => handleChange('shippingFee', Number(e.target.value))}
                      className="w-full pl-10 pr-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">Charged on orders below the free shipping threshold</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Free Shipping Minimum (Rs.)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-mono">Rs.</span>
                    <input
                      type="number"
                      min="0"
                      value={formData.freeShippingThreshold !== undefined ? formData.freeShippingThreshold : 2500}
                      onChange={(e) => handleChange('freeShippingThreshold', Number(e.target.value))}
                      className="w-full pl-10 pr-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">Free delivery automatically applied above this amount</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Estimated Delivery Timeline</label>
                  <input
                    type="text"
                    value={formData.estimatedDeliveryDays || ''}
                    onChange={(e) => handleChange('estimatedDeliveryDays', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    placeholder="3 - 5 business days"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-2 space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Checkout Options</h4>

                <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/50 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-gray-800">Cash on Delivery (COD)</div>
                    <div className="text-[11px] text-gray-400">Allow customers to pay in cash upon package arrival</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableCOD !== false}
                    onChange={(e) => handleChange('enableCOD', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 hover:bg-gray-50/50 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-gray-800">Direct WhatsApp Ordering</div>
                    <div className="text-[11px] text-gray-400">Enable one-click order placement via WhatsApp conversation</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableWhatsAppCheckout !== false}
                    onChange={(e) => handleChange('enableWhatsAppCheckout', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer"
                  />
                </label>

                <div className="p-3.5 rounded-xl border border-gray-100 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-gray-800">Advance Payment Policy</div>
                      <div className="text-[11px] text-gray-400">Require an advance deposit for handmade / custom orders</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.advancePaymentRequired !== false}
                      onChange={(e) => handleChange('advancePaymentRequired', e.target.checked)}
                      className="w-4 h-4 rounded text-brand-500 accent-brand-500 cursor-pointer"
                    />
                  </label>

                  {formData.advancePaymentRequired && (
                    <div className="pt-2 border-t border-gray-100 flex items-center gap-3">
                      <span className="text-xs text-gray-600 font-medium">Standard Advance Required:</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="10"
                          max="100"
                          value={formData.advancePercent || 50}
                          onChange={(e) => handleChange('advancePercent', Number(e.target.value))}
                          className="w-20 px-2.5 py-1 text-xs bg-gray-50 border border-gray-200 rounded-lg text-center font-mono font-bold"
                        />
                        <span className="text-xs font-bold text-gray-500">%</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSettings}
                  className="btn-primary py-2 px-5 text-xs shadow-brand flex items-center gap-1.5 cursor-pointer"
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save Shipping Settings'}
                </button>
              </div>
            </div>
          )}

          {/* SECTION 3: Payment Accounts */}
          {activeSection === 'payments' && (
            <div className="card p-6 border border-gray-100 shadow-xs space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <CreditCard size={18} className="text-brand-500" />
                  Receiving Payment Accounts
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">These account credentials are displayed to customers during checkout and on order invoices.</p>
              </div>

              {/* JazzCash */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                  <Smartphone size={15} className="text-red-500" /> JazzCash Account
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account Title</label>
                    <input
                      type="text"
                      value={formData.jazzCashTitle || ''}
                      onChange={(e) => handleChange('jazzCashTitle', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500"
                      placeholder="e.g. Saeed Ansari"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account / Mobile Number</label>
                    <input
                      type="text"
                      value={formData.jazzCashNumber || ''}
                      onChange={(e) => handleChange('jazzCashNumber', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500 font-mono"
                      placeholder="e.g. 0327-8282721"
                    />
                  </div>
                </div>
              </div>

              {/* EasyPaisa */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                  <Smartphone size={15} className="text-emerald-500" /> EasyPaisa Account
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account Title</label>
                    <input
                      type="text"
                      value={formData.easyPaisaTitle || ''}
                      onChange={(e) => handleChange('easyPaisaTitle', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500"
                      placeholder="e.g. Saeed Ansari"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account / Mobile Number</label>
                    <input
                      type="text"
                      value={formData.easyPaisaNumber || ''}
                      onChange={(e) => handleChange('easyPaisaNumber', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500 font-mono"
                      placeholder="e.g. 0327-8282721"
                    />
                  </div>
                </div>
              </div>

              {/* Bank Transfer */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                  <Building2 size={15} className="text-blue-500" /> Bank Transfer Account
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bankName || ''}
                      onChange={(e) => handleChange('bankName', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500"
                      placeholder="e.g. Meezan Bank"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account Title</label>
                    <input
                      type="text"
                      value={formData.bankAccountTitle || ''}
                      onChange={(e) => handleChange('bankAccountTitle', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500"
                      placeholder="e.g. Saeed Ansari"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={formData.bankAccountNumber || ''}
                      onChange={(e) => handleChange('bankAccountNumber', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500 font-mono"
                      placeholder="0101-0102030405"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">IBAN Number</label>
                    <input
                      type="text"
                      value={formData.bankIban || ''}
                      onChange={(e) => handleChange('bankIban', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:border-brand-500 font-mono uppercase"
                      placeholder="PK12MEZN0001010102030405"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSettings}
                  className="btn-primary py-2 px-5 text-xs shadow-brand flex items-center gap-1.5 cursor-pointer"
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save Payment Accounts'}
                </button>
              </div>
            </div>
          )}

          {/* SECTION 4: Security & Admin Profile */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              {/* Profile Details */}
              <div className="card p-6 border border-gray-100 shadow-xs space-y-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Shield size={18} className="text-purple-600" />
                    Admin Account Profile
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">Update your display name and administrative email address.</p>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Your Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Admin Email</label>
                      <input
                        type="email"
                        required
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="btn-primary py-2 px-5 text-xs shadow-brand cursor-pointer"
                    >
                      {savingProfile ? 'Updating Profile...' : 'Save Profile Changes'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Password Change */}
              <div className="card p-6 border border-gray-100 shadow-xs space-y-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Lock size={18} className="text-red-500" />
                    Change Admin Password
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">Ensure your account uses a secure password (minimum 6 characters).</p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Current Password</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter current password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      {showPassword ? 'Hide Passwords' : 'Show Passwords'}
                    </button>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="btn-primary py-2 px-5 text-xs shadow-brand cursor-pointer"
                    >
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Live Store Summary & Quick Actions */}
        <div className="space-y-6">
          {/* Store Overview Card */}
          <div className="card p-5 border border-gray-100 shadow-xs bg-gradient-to-br from-white to-gray-50/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-sm">
                🎨
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">{formData.storeName || 'Palettaria'}</h4>
                <p className="text-[11px] text-gray-400">{formData.tagline || 'Handmade with love'}</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-gray-100 text-xs text-gray-600">
              <div className="flex justify-between">
                <span className="text-gray-400">Standard Delivery:</span>
                <span className="font-semibold text-gray-900">Rs. {formData.shippingFee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Free Delivery Above:</span>
                <span className="font-semibold text-emerald-600">Rs. {Number(formData.freeShippingThreshold || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">COD Available:</span>
                <span className={`font-semibold ${formData.enableCOD !== false ? 'text-green-600' : 'text-red-500'}`}>
                  {formData.enableCOD !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">WhatsApp Ordering:</span>
                <span className={`font-semibold ${formData.enableWhatsAppCheckout !== false ? 'text-green-600' : 'text-red-500'}`}>
                  {formData.enableWhatsAppCheckout !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Advance Requirement:</span>
                <span className="font-semibold text-indigo-600">
                  {formData.advancePaymentRequired ? `${formData.advancePercent || 50}% Advance` : 'None'}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveSettings}
                className="w-full btn-primary py-2.5 text-xs shadow-brand font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save size={14} /> {saving ? 'Saving...' : 'Save All Settings'}
              </button>

              <button
                type="button"
                onClick={handleResetDefaults}
                className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} /> Reset to Defaults
              </button>
            </div>
          </div>

          {/* Logged in Admin Badge */}
          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
              <Shield size={14} className="text-purple-600" /> Admin Privileges Active
            </div>
            <p className="text-[11px] text-purple-700 leading-relaxed">
              Logged in as <span className="font-semibold">{currentUser?.name}</span> ({currentUser?.email}). You have full authority to update store rules, shipping fees, and credentials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
