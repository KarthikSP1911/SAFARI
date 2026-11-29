'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/Navbar';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { DriverService, Driver } from '@/services/DriverService';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, UserPlus, Trash2, Pencil, AlertTriangle } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';

export default function DriversPage() {
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();
  const router = useRouter();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ROLE_ADMIN';

  async function loadDrivers() {
    setIsLoading(true);
    setError('');
    try {
      const data = await DriverService.getAllDrivers();
      setDrivers(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load drivers.'));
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
    loadDrivers();
  }, [hydrated, isAuthenticated, isAdmin]);


  const handleDelete = async (email: string) => {
    if (!confirm(`Are you sure you want to delete driver ${email}?`)) return;
    try {
      await DriverService.deleteDriver(email);
      await loadDrivers();
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to delete driver.'));
    }
  };

  const ADMIN_NAV = [
    { label: 'All Drivers', href: '/drivers', active: true },
    { label: 'Add Driver', href: '/admin/add-driver' },
    { label: 'All Users', href: '/admin/users' },
  ];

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
                className={`text-[16px] font-medium transition-colors ${nav.active ? 'text-black border-b-2 border-black pb-[2px]' : 'text-zinc-500 hover:text-black'}`}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="max-w-[1300px] mx-auto px-6 lg:px-16 pt-[32px] pb-[64px]">
          <div className="flex items-center justify-between mb-[48px]">
            <div>
              <h1 className="text-[40px] md:text-[48px] font-bold tracking-tight">All Drivers</h1>
              <p className="text-[18px] text-zinc-600 mt-2">Manage your fleet of drivers</p>
            </div>
            <Link
              href="/admin/add-driver"
              className="h-[56px] px-6 bg-black text-white rounded-[8px] text-[16px] font-bold hover:bg-zinc-800 transition-colors flex items-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Add Driver
            </Link>
          </div>

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-[12px] mb-[32px]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center h-[300px]">
              <div className="animate-spin w-8 h-8 border-2 border-black border-t-transparent rounded-full" />
            </div>
          ) : drivers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-zinc-400">
              <Users className="w-16 h-16 mb-4" />
              <p className="text-[18px] font-medium">No drivers registered yet.</p>
              <Link href="/admin/add-driver" className="mt-4 text-black font-bold underline hover:text-zinc-600">
                Add your first driver
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[14px] border-collapse">
                <thead>
                  <tr className="border-b-2 border-zinc-200">
                    {['Driver ID', 'Name', 'Email', 'Location', 'Mobile No.', 'Licence No.', 'Rating', 'Car', 'Actions'].map((h) => (
                      <th key={h} className="text-left py-4 px-4 font-bold text-zinc-500 uppercase tracking-wide text-[12px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver) => (
                    <tr key={driver.driverId} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                      <td className="py-4 px-4 font-bold">{driver.driverId}</td>
                      <td className="py-4 px-4 font-medium">{driver.driverName}</td>
                      <td className="py-4 px-4 text-zinc-600">{driver.email}</td>
                      <td className="py-4 px-4 text-zinc-600">{driver.newLocation}</td>
                      <td className="py-4 px-4">{driver.mobileNo}</td>
                      <td className="py-4 px-4 font-mono text-[13px]">{driver.licenceNo}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 font-bold">
                          ★ {driver.rating}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-zinc-600">
                        {driver.car?.carType} · {driver.car?.carNumber}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/edit-driver/${encodeURIComponent(driver.email)}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 rounded-[6px] text-[12px] font-bold transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(driver.email)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-[6px] text-[12px] font-bold transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      
    </div>
  );
}
