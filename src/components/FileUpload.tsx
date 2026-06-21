'use client';

import { useCallback, useState } from 'react';
import { DataRow } from '@/types';
import { parseCSV } from '@/lib/dataParser';

interface FileUploadProps {
  onDataLoaded: (data: DataRow[], fileName: string) => void;
}

export default function FileUpload({ onDataLoaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'csv') {
      alert('Currently only CSV is supported. Excel support coming soon.');
      return;
    }
    const text = await file.text();
    const rows = parseCSV(text);
    if (rows.length === 0) {
      alert('No valid data rows found.');
      return;
    }
    setFileName(file.name);
    onDataLoaded(rows, file.name);
  }, [onDataLoaded]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx,.xls';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) handleFile(file);
    };
    input.click();
  }, [handleFile]);

  return (
    <div>
      <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
        Data Source
      </h3>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onClick={handleClick}
        className={`
          cursor-pointer border-2 border-dashed rounded-xl p-5 text-center transition-all
          ${isDragging
            ? 'border-[#00A8F3] bg-blue-50/80 scale-[1.01]'
            : fileName
              ? 'border-green-300 bg-green-50/50 hover:border-green-400'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
          }
        `}
      >
        {fileName ? (
          <div className="space-y-1">
            <div className="text-lg">✓</div>
            <p className="text-xs font-semibold text-green-700">{fileName}</p>
            <p className="text-[10px] text-gray-400">Click to upload another file</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="text-2xl opacity-40">↑</div>
            <p className="text-xs font-semibold text-gray-600">
              Drop CSV or click to upload
            </p>
            <p className="text-[10px] text-gray-400">
              CSV format supported · Excel coming soon
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
