import * as React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function RegisterPage() {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/register', {
      onSuccess: () => reset('password', 'password_confirmation'),
    });
  };

  return (
    <>
      <Head title="Register" />

      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <h1 className="mb-5 text-xl font-semibold">Daftar</h1>

          <label className="mb-2 block text-sm">Nama</label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => setData('name', e.target.value)}
            className="mb-2 w-full rounded-xl border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          {errors.name && <p className="mb-2 text-xs text-rose-500">{errors.name}</p>}

          <label className="mb-2 mt-3 block text-sm">Email</label>
          <input
            type="email"
            value={data.email}
            onChange={(e) => setData('email', e.target.value)}
            className="mb-2 w-full rounded-xl border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          {errors.email && <p className="mb-2 text-xs text-rose-500">{errors.email}</p>}

          <label className="mb-2 mt-3 block text-sm">Password</label>
          <input
            type="password"
            value={data.password}
            onChange={(e) => setData('password', e.target.value)}
            className="mb-2 w-full rounded-xl border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          {errors.password && <p className="mb-2 text-xs text-rose-500">{errors.password}</p>}

          <label className="mb-2 mt-3 block text-sm">Konfirmasi Password</label>
          <input
            type="password"
            value={data.password_confirmation}
            onChange={(e) => setData('password_confirmation', e.target.value)}
            className="mb-2 w-full rounded-xl border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          {errors.password_confirmation && (
            <p className="mb-2 text-xs text-rose-500">{errors.password_confirmation}</p>
          )}

          <button
            type="submit"
            disabled={processing}
            className="mt-5 w-full rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 dark:bg-white dark:text-slate-900"
          >
            {processing ? 'Memproses…' : 'Buat Akun'}
          </button>

          <p className="mt-4 text-center text-sm opacity-80">
            Sudah punya akun?{' '}
            <Link href="/login" className="font-medium hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </>
  );
}
