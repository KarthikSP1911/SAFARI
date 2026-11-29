'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/Navbar';
import { useAuthStore, useAuthHydrated } from '@/store/useAuthStore';
import { UserService, User } from '@/services/UserService';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, Trash2, Pencil, AlertTriangle } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';

export default function AdminUsersPage() {
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useAuthHydrated();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ROLE_ADMIN';

  async function loadUsers() {
    setIsLoading(true);
    setError('');
    try {
      const data = await UserService.getAllUsers();
      setUsers(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to load users.'));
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
    loadUsers();
  }, [hydrated, isAuthenticated, isAdmin]);


  const handleDelete = async (email: string) => {
    if (!confirm(`Are you sure you want to delete user ${email}?`)) return;
    try {
      await UserService.deleteUser(email);
      await loadUsers();
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to delete user.'));
    }
  };

  const ADMIN_NAV = [
    { label: 'All Drivers', href: '/drivers' },
    { label: 'Add Driver', href: '/admin/add-driver' },
    { label: 'All Users', href: '/admin/users', active: true },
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
          <div className="mb-[48px]">
            <h1 className="text-[40px] md:text-[48px] font-bold tracking-tight">All Users</h1>
            <p className="text-[18px] text-zinc-600 mt-2">Manage registered users on the platform</p>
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
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-zinc-400">
              <Users className="w-16 h-16 mb-4" />
              <p className="text-[18px] font-medium">No users found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[14px] border-collapse">
                <thead>
                  <tr className="border-b-2 border-zinc-200">
                    {['User ID', 'Name', 'Email', 'Mobile No.', 'Address', 'Role', 'Actions'].map((h) => (
                      <th key={h} className="text-left py-4 px-4 font-bold text-zinc-500 uppercase tracking-wide text-[12px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.userId} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                      <td className="py-4 px-4 font-bold">{u.userId}</td>
                      <td className="py-4 px-4 font-medium">{u.username}</td>
                      <td className="py-4 px-4 text-zinc-600">{u.email}</td>
                      <td className="py-4 px-4">{u.phone}</td>
                      <td className="py-4 px-4 text-zinc-600">{u.address}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${u.role === 'ROLE_ADMIN' ? 'bg-yellow-100 text-yellow-700' : 'bg-zinc-100 text-zinc-600'
                          }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/edit-user/${encodeURIComponent(u.email)}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 rounded-[6px] text-[12px] font-bold transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(u.email)}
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
