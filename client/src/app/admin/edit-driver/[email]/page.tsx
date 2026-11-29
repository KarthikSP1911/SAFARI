'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/shared/Navbar';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { DriverService, Driver } from '@/services/DriverService';
import Link from 'next/link';
import { CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';

const ADMIN_NAV = [
  { label: 'All Drivers', href: '/drivers' },
  { label: 'Add Driver', href: '/admin/add-driver' },
  { label: 'All Users', href: '/admin/users' },
];

export default function EditDriverPage() {
  const params = useParams();
  // email is URL-encoded in the dynamic segment: /admin/edit-driver/[email]
  const email = decodeURIComponent(params.email as string);
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();

  const [formData, setFormData] = useState({
    driverName: '',
    mobileNo: '',
    newLocation: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ROLE_ADMIN';

  async function prefillDriver() {
    setIsLoading(true);
    setError('');
    try {
      const all = await DriverService.getAllDrivers();
      const driver = all.find((d) => d.email === email);
      if (!driver) {
        setError(`Driver with email "${email}" not found.`);
        return;
      }
      setFormData({
        driverName: driver.driverName ?? '',
        mobileNo: driver.mobileNo ?? '',
        newLocation: driver.newLocation ?? '',
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load driver data.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Wait for the persisted session to load before deciding to redirect.
    if (!hydrated) return;
    if (!isAuthenticated) {
      router.push('/auth');
      return;
    }
    if (!isAdmin) {
      router.push('/');
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount; the setState happens in the async loader
    prefillDriver();
  }, [hydrated, isAuthenticated, isAdmin]);

  // Pre-fill: fetch the full driver list and find by email.
  // The backend exposes GET /ADMIN/drivers (list); no single-driver GET endpoint in legacy code.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    try {
      await DriverService.updateDriver(email, {
        driverName: formData.driverName,
        mobileNo: formData.mobileNo,
        newLocation: formData.newLocation,
      });
      setSuccess(true);
      setTimeout(() => router.push('/drivers'), 1500);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to update driver.'));
    } finally {
      setIsSaving(false);
    }
  };

  const update = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen bg-white font-sans text-black antialiased">
      <Navbar />
      <main className="pt-[80px]">
        {/* Admin Sub-Navbar */}
        <div className="border-b border-zinc-200 bg-zinc-50">
          <div className="max-w-[1300px] mx-auto px-6 lg:px-16 flex items-center gap-6 h-[56px]">
            {ADMIN_NAV.map((nav) => (
              <Link
                key={nav.label}
                href={nav.href}
                className="text-[16px] font-medium text-zinc-500 hover:text-black transition-colors"
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="max-w-[1300px] mx-auto px-6 lg:px-16 pt-[32px] pb-[64px]">
          {/* Back */}
          <button
            onClick={() => router.push('/drivers')}
            className="flex items-center gap-2 text-[16px] font-medium text-zinc-500 hover:text-black transition-colors mb-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Drivers
          </button>

          <h1 className="text-[40px] md:text-[48px] font-bold tracking-tight mb-2">Edit Driver</h1>
          <p className="text-[18px] text-zinc-500 mb-[48px]">{email}</p>

          {success && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-[12px] mb-[32px]">
              <CheckCircle className="w-5 h-5 shrink-0" />
              Driver updated successfully! Redirecting...
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-[12px] mb-[32px]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center h-[240px]">
              <div className="animate-spin w-8 h-8 border-2 border-black border-t-transparent rounded-full" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-[640px] space-y-[24px]">
              {/* Email — read-only, used as identifier */}
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Email (read-only)</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] text-zinc-400 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                {/* Driver Name */}
                <div>
                  <label className="block text-[14px] font-medium text-zinc-600 mb-2">Driver Name</label>
                  <input
                    type="text"
                    placeholder="Rakesh Kumar"
                    value={formData.driverName}
                    onChange={(e) => update('driverName', e.target.value)}
                    required
                    className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                  />
                </div>

                {/* Mobile No. */}
                <div>
                  <label className="block text-[14px] font-medium text-zinc-600 mb-2">Mobile No.</label>
                  <input
                    type="tel"
                    placeholder="9134573824"
                    value={formData.mobileNo}
                    onChange={(e) => update('mobileNo', e.target.value)}
                    required
                    className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-[14px] font-medium text-zinc-600 mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Delhi"
                  value={formData.newLocation}
                  onChange={(e) => update('newLocation', e.target.value)}
                  required
                  className="w-full bg-zinc-100 rounded-[8px] h-[56px] px-4 text-[16px] outline-none hover:bg-zinc-200 transition-colors"
                />
              </div>

              <div className="flex gap-[12px] pt-[8px]">
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`h-[56px] px-8 bg-black text-white rounded-[8px] text-[18px] font-bold hover:bg-zinc-800 transition-colors ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => router.push('/drivers')}
                  className="h-[56px] px-8 bg-zinc-100 text-black rounded-[8px] text-[18px] font-bold hover:bg-zinc-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      
    </div>
  );
}
