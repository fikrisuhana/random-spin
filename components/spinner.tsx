/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useRef, ChangeEvent } from 'react';

export function Spinner() {
  // State untuk tipe input: 'file' atau 'url'
  const [inputType, setInputType] = useState<'file' | 'url'>('url');
  // State untuk menyimpan daftar peserta
  const [participants, setParticipants] = useState<string[]>([]);
  // State untuk input URL Google Sheet
  const [sheetUrl, setSheetUrl] = useState<string>('');
  // State untuk pengaturan undian
  const [winnerCount, setWinnerCount] = useState<number>(1);
  const [duration, setDuration] = useState<number>(5);
  // State untuk status UI (loading, error, success)
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  // State untuk proses undian
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [displayedName, setDisplayedName] = useState<string>('-- Peserta --');
  const [winners, setWinners] = useState<string[]>([]);

  const spinIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fungsi untuk menangani perubahan file
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const names = text.split('\n').map(name => name.trim()).filter(Boolean);
      setParticipants(names);
      setSuccessMessage(`${names.length} peserta berhasil dimuat dari file.`);
      setError('');
    };
    reader.onerror = () => {
      setError('Gagal membaca file.');
      setSuccessMessage('');
    };
    reader.readAsText(file);
  };

  // Fungsi untuk mengambil data dari Google Sheet
  const fetchSheetData = async () => {
    if (!sheetUrl) {
      setError('URL Google Sheet tidak boleh kosong.');
      return;
    }
    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const response = await fetch(sheetUrl);
      if (!response.ok) throw new Error(`Gagal mengambil data: ${response.statusText}`);
      const csvData = await response.text();
      // Mengambil dari kolom F (indeks 5)
      const names = csvData.split('\n').map(row => (row.split(',')[5] || '').trim()).filter(Boolean);
      if (names.length === 0) throw new Error('Tidak ada data di kolom F atau format CSV salah.');
      
      setParticipants(names);
      setSuccessMessage(`${names.length} peserta berhasil dimuat dari Google Sheet.`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fungsi untuk memulai undian
  const handleSpin = () => {
    if (participants.length === 0) {
      setError('Tidak ada peserta untuk diundi. Silakan muat data terlebih dahulu.');
      return;
    }
    if (winnerCount > participants.length) {
      setError('Jumlah pemenang tidak boleh melebihi jumlah peserta.');
      return;
    }

    setIsSpinning(true);
    setError('');
    setWinners([]);

    spinIntervalRef.current = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * participants.length);
      setDisplayedName(participants[randomIndex]);
    }, 100);

    setTimeout(() => {
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
      
      // Algoritma Fisher-Yates untuk mengacak pemenang
      const shuffled = [...participants];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const selectedWinners = shuffled.slice(0, winnerCount);
      setWinners(selectedWinners);
      setDisplayedName('🎉 Pemenang! 🎉');
      setIsSpinning(false);
    }, duration * 1000);
  };

  // Fungsi untuk mereset semua state
  const resetAll = () => {
    setParticipants([]);
    setSheetUrl('');
    setIsLoading(false);
    setError('');
    setSuccessMessage('');
    setIsSpinning(false);
    setWinners([]);
    setDisplayedName('-- Peserta --');
    if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
  };

  const canStartSpin = participants.length > 0 && !isSpinning;

  return (
    <div className="space-y-8 rounded-lg bg-gray-800 p-6 sm:p-8 border border-gray-700">
      {/* Bagian 1: Input & Pengaturan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Kolom Kiri: Sumber Data */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-cyan-400">1. Sumber Peserta</h2>
          <div className="flex rounded-md bg-gray-700 p-1">
            <button onClick={() => setInputType('url')} className={`w-full rounded p-2 text-sm font-medium transition ${inputType === 'url' ? 'bg-cyan-500 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>Google Sheet</button>
            <button onClick={() => setInputType('file')} className={`w-full rounded p-2 text-sm font-medium transition ${inputType === 'file' ? 'bg-cyan-500 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>File .txt</button>
          </div>

          {inputType === 'url' && (
            <div className="space-y-2">
              <label htmlFor="sheetUrl" className="text-sm font-medium text-gray-300">URL Publikasi CSV Google Sheet</label>
              <input 
                type="text" 
                id="sheetUrl" 
                value={sheetUrl} 
                onChange={(e) => setSheetUrl(e.target.value)} 
                placeholder="Paste link .csv di sini" 
                className="w-full rounded-md border-gray-600 bg-gray-700 p-2 text-white focus:border-cyan-500 focus:ring-cyan-500"
              />
            </div>
          )}

          {inputType === 'file' && (
            <div className="space-y-2">
              <label htmlFor="fileInput" className="text-sm font-medium text-gray-300">Upload file .txt</label>
              <input 
                type="file" 
                id="fileInput" 
                accept=".txt" 
                onChange={handleFileChange} 
                className="w-full text-sm text-gray-400 file:mr-4 file:rounded-md file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-cyan-600"
              />
            </div>
          )}
          
          {inputType === 'url' && <button onClick={fetchSheetData} disabled={isLoading} className="w-full rounded-md bg-cyan-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-cyan-700 disabled:opacity-50">{isLoading ? 'Memuat...' : 'Muat Peserta'}</button>}
          
          {/* Status Messages */}
          {error && <p className="text-sm text-red-400">Error: {error}</p>}
          {successMessage && <p className="text-sm text-green-400">{successMessage}</p>}
        </div>

        {/* Kolom Kanan: Pengaturan Undian */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-cyan-400">2. Pengaturan Undian</h2>
          <div className="space-y-2">
            <label htmlFor="winnerCount" className="text-sm font-medium text-gray-300">Jumlah Pemenang</label>
            <input 
              type="number" 
              id="winnerCount" 
              value={winnerCount} 
              onChange={(e) => setWinnerCount(Number(e.target.value))} 
              min="1" 
              className="w-full rounded-md border-gray-600 bg-gray-700 p-2 text-white focus:border-cyan-500 focus:ring-cyan-500"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="duration" className="text-sm font-medium text-gray-300">Durasi Putaran (detik)</label>
            <input 
              type="number" 
              id="duration" 
              value={duration} 
              onChange={(e) => setDuration(Number(e.target.value))} 
              min="1" 
              className="w-full rounded-md border-gray-600 bg-gray-700 p-2 text-white focus:border-cyan-500 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Bagian 2: Tombol Aksi & Spinner */}
      <div className="space-y-6 text-center">
        <div className="flex items-center justify-center space-x-4">
            <button onClick={handleSpin} disabled={!canStartSpin} className="rounded-lg bg-green-600 px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed">Mulai Undi</button>
            <button onClick={resetAll} className="rounded-lg bg-gray-600 px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:bg-gray-700">Reset</button>
        </div>
        
        <div className="mx-auto max-w-md rounded-lg bg-gray-900 p-6 shadow-inner border border-gray-700">
            <p className="text-sm uppercase tracking-widest text-cyan-400">Mengundi untuk</p>
            <div className="mt-2 text-4xl font-bold text-white h-12">{displayedName}</div>
        </div>
      </div>

      {/* Bagian 3: Hasil */}
      {winners.length > 0 && (
        <div className="pt-8">
          <h2 className="text-2xl font-bold text-center text-cyan-400">🏆 Pemenang yang Beruntung 🏆</h2>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {winners.map((winner, index) => (
              <li key={index} className="rounded-lg bg-gray-700 p-4 text-center font-medium text-white">
                {winner}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}