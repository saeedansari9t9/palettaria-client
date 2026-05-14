import { useState } from 'react';
import Login from '../components/auth/Login';
import Signup from '../components/auth/Signup';
import logo from '../assets/logo.jpeg';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-accent-50 flex items-center justify-center pt-20 px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="card p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <img src={logo} alt="Palettaria Logo" className="w-16 h-16 mx-auto rounded-full object-cover shadow-brand mb-3" />
            <h1 className="font-display text-2xl font-bold text-gray-900">
              {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {mode === 'login' ? 'Sign in to your Palettaria account' : 'Join the Palettaria community'}
            </p>
          </div>



          {mode === 'login' ? (
            <Login toggleMode={() => setMode('register')} isSimpleCard={true} />
          ) : (
            <Signup toggleMode={() => setMode('login')} isSimpleCard={true} />
          )}

        </div>
      </div>
    </div>
  );
}
