import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import { Eye, EyeOff, Mail, Lock, User, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Signup({ toggleMode, isSimpleCard }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (f) => (e) => {
    setForm((v) => ({ ...v, [f]: e.target.value }));
    // Clear error when user typing
    if (errors[f]) setErrors(v => ({ ...v, [f]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!form.name) newErrors.name = 'Name is required';
    if (!form.email) newErrors.email = 'Email is required';
    if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await register(form.name, form.email, form.password);
      if (res.ok) {
        navigate('/');
      } else {
        setErrors({ general: res.error || 'Registration failed' });
      }
    } catch (error) {
      setErrors({ general: 'Something went wrong. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={!isSimpleCard ? "animate-slide-up" : ""}>
      {!isSimpleCard && (
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Join Palettaria</h1>
          <p className="text-gray-500">Create an account to start your journey</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm animate-fade-in">
            {errors.general}
          </div>
        )}

        <div>
          <label className="label">Full Name</label>
          <div className="relative">
            <User className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.name ? 'text-red-400' : 'text-gray-400'}`} size={18} />
            <input
              className={`input pl-10 ${errors.name ? 'border-red-300 focus:ring-red-200' : ''}`}
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange('name')}
            />
          </div>
          {errors.name && <p className="text-red-500 text-xs mt-1 animate-slide-up">{errors.name}</p>}
        </div>

        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.email ? 'text-red-400' : 'text-gray-400'}`} size={18} />
            <input
              className={`input pl-10 ${errors.email ? 'border-red-300 focus:ring-red-200' : ''}`}
              type="email"
              placeholder="email@example.com"
              value={form.email}
              onChange={handleChange('email')}
            />
          </div>
          {errors.email && <p className="text-red-500 text-xs mt-1 animate-slide-up">{errors.email}</p>}
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.password ? 'text-red-400' : 'text-gray-400'}`} size={18} />
            <input
              className={`input pl-10 pr-11 ${errors.password ? 'border-red-300 focus:ring-red-200' : ''}`}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange('password')}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-500 transition-colors"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-xs mt-1 animate-slide-up">{errors.password}</p>}
        </div>

        <div>
          <label className="label">Confirm Password</label>
          <div className="relative">
            <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${errors.confirmPassword ? 'text-red-400' : 'text-gray-400'}`} size={18} />
            <input
              className={`input pl-10 ${errors.confirmPassword ? 'border-red-300 focus:ring-red-200' : ''}`}
              type="password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
            />
          </div>
          {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 animate-slide-up">{errors.confirmPassword}</p>}
        </div>


        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-4 text-lg disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Create Account
              <UserPlus size={20} className="group-hover:scale-110 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-gray-500">
          Already have an account?{' '}
          <button
            onClick={toggleMode}
            className="text-brand-600 font-bold hover:underline decoration-2 underline-offset-4"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
