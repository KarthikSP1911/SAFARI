'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthService } from '@/services/authService';
import { useRouter } from 'next/navigation';
import { Car, Mail, Lock, User, Phone, MapPin, ShieldCheck } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    phone: '',
    address: '',
    role: 'user',
  });

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      if (isLogin) {
        const data = await AuthService.login({ email: formData.email, password: formData.password });
        // Role-based redirect matching legacy login.js behavior
        if (data?.role === 'ROLE_ADMIN') {
          router.push('/drivers');
        } else {
          router.push('/profile');
        }
      } else {
        await AuthService.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          address: formData.address,
          role: formData.role,
        });
        setIsLogin(true);
        setError('');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err?.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className={`${isLogin ? 'max-w-md' : 'max-w-xl'} w-full space-y-8 bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-zinc-200 border border-zinc-100 transition-all duration-300`}>
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-black rounded-2xl mb-4">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-zinc-900 tracking-tight">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-zinc-500 font-medium">
            {isLogin ? 'Log in to your safari account' : 'Join the safest ride-sharing platform'}
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <>
              <Input
                label="Full Name"
                placeholder="John Doe"
                icon={<User className="w-5 h-5 text-zinc-400" />}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone"
                  placeholder="+91 9876543210"
                  icon={<Phone className="w-5 h-5 text-zinc-400" />}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
                <Input
                  label="Address"
                  placeholder="Delhi, India"
                  icon={<MapPin className="w-5 h-5 text-zinc-400" />}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 mb-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 ml-1">Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'user' })}
                    className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'user' ? 'bg-black text-white shadow-lg' : 'bg-white text-zinc-600 hover:bg-zinc-100'}`}
                  >
                    User
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, role: 'admin' })}
                    className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'admin' ? 'bg-black text-white shadow-lg' : 'bg-white text-zinc-600 hover:bg-zinc-100'}`}
                  >
                    Admin
                  </button>
                </div>
              </div>
            </>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            icon={<Mail className="w-5 h-5 text-zinc-400" />}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={<Lock className="w-5 h-5 text-zinc-400" />}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />

          <Button
            type="submit"
            className="w-full mt-6 py-4 rounded-2xl"
            isLoading={isLoading}
          >
            {isLogin ? 'Sign In' : 'Get Started'}
          </Button>
        </form>

        {/* Toggle */}
        <div className="text-center">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-sm font-semibold text-zinc-600 hover:text-black transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </div>
      </div>
    </div>
  );
}
