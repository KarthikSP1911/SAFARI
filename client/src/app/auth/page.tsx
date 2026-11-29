'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthService } from '@/services/authService';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';
import { LogoMark } from '@/components/brand/Logo';
import { getErrorMessage } from '@/lib/errors';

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
        // Signup always creates a regular user account. Admin accounts are
        // provisioned separately by an existing admin, never self-selected here.
        await AuthService.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          address: formData.address,
          role: 'user',
        });
        setIsLogin(true);
        setError('');
      }
    } catch (err: unknown) {
      console.error('Auth error:', err);
      setError(getErrorMessage(err, 'Authentication failed. Please check your credentials.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className={`${isLogin ? 'max-w-md' : 'max-w-xl'} w-full space-y-8 bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-zinc-200 border border-zinc-100 transition-all duration-300 animate-fade-up`}>
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" aria-label="Safari home" className="inline-flex mb-4">
            <LogoMark size={56} tone="dark" animate />
          </Link>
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
                id="username"
                label="Full Name"
                placeholder="John Doe"
                icon={<User className="w-5 h-5 text-zinc-400" />}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="phone"
                  label="Phone"
                  placeholder="+91 9876543210"
                  icon={<Phone className="w-5 h-5 text-zinc-400" />}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
                <Input
                  id="address"
                  label="Address"
                  placeholder="Delhi, India"
                  icon={<MapPin className="w-5 h-5 text-zinc-400" />}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>
            </>
          )}

          <Input
            id="email"
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            icon={<Mail className="w-5 h-5 text-zinc-400" />}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            id="password"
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
