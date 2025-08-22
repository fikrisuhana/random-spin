import { Spinner } from '@/components/spinner';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4 sm:p-8">
      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-cyan-400">
            Aplikasi Undian Pemenang
          </h1>
          <p className="mt-2 text-lg text-gray-400">Pilih sumber data, atur, dan mulai undian!</p>
        </header>
        <Spinner />
      </div>
    </main>
  );
}
