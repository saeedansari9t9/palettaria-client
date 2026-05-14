import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login({ toggleMode, isSimpleCard }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (f) => (e) => {
    setForm((v) => ({ ...v, [f]: e.target.value }));
    if (errors[f]) setErrors(v => ({ ...v, [f]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!form.email) newErrors.email = 'Email is required';
    if (!form.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await login(form.email, form.password);
      if (res.ok) {
        navigate('/');
      } else {
        setErrors({ general: res.error || 'Login failed' });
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
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-500">Enter your details to access your account</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {errors.general && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm animate-fade-in">
            {errors.general}
          </div>
        )}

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


        <div className="flex items-center justify-end">
          <button type="button" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-4 text-lg disabled:opacity-70 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Sign In
              <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-gray-500">
          Don't have an account?{' '}
          <button
            onClick={toggleMode}
            className="text-brand-600 font-bold hover:underline decoration-2 underline-offset-4"
          >
            Create Account
          </button>
        </p>
      </div>
    </div>
  );
}
