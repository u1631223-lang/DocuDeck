import React, { useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Language } from '../types';

interface DropzoneProps {
  onFileAccepted: (file: File) => void;
  disabled?: boolean;
  lang: Language;
}

const labels = {
  ja: {
    title: "ドキュメントまたは画像をアップロード",
    subtitle: "ドラッグ＆ドロップ、またはクリックして参照",
    support: "対応形式: PDF, JPEG, PNG (最大 10MB)",
    fileType: "対応ファイル",
    errorType: "PDF, JPEG, PNG, WebPファイルのみ対応しています。",
    errorSize: "ファイルサイズが大きすぎます（最大 10MB）。"
  },
  en: {
    title: "Upload Document or Image",
    subtitle: "Drag & drop or click to browse",
    support: "Supports PDF, JPEG, PNG (Max 10MB)",
    fileType: "File Types",
    errorType: "Only PDF, JPEG, PNG, and WebP files are supported.",
    errorSize: "File is too large. Max 10MB."
  }
};

const Dropzone: React.FC<DropzoneProps> = ({ onFileAccepted, disabled, lang }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = labels[lang];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const validateAndAccept = (file: File) => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError(t.errorType);
      return;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError(t.errorSize);
        return;
    }
    setError(null);
    onFileAccepted(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndAccept(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndAccept(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
        <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
            relative group border-2 border-dashed rounded-2xl p-12 transition-all duration-300 ease-out
            flex flex-col items-center justify-center text-center cursor-pointer
            ${disabled 
                ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-900/50 border-slate-300 dark:border-slate-700' 
                : isDragOver 
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 scale-[1.02] shadow-2xl shadow-indigo-500/20' 
                    : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800/50 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-800'
            }
        `}
        >
        <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            onChange={handleInputChange}
            disabled={disabled}
        />
        
        <div className={`p-4 rounded-full mb-4 transition-transform duration-300 
            ${isDragOver 
                ? 'scale-110 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400' 
                : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-400'
            }`}>
            {isDragOver ? <Upload className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
        </div>

        <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">
            {t.title}
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            {t.subtitle}<br/>
            {t.support}
        </p>

        <div className="flex gap-4 text-xs text-slate-400 dark:text-slate-500 font-mono">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span>PDF</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400"></span>JPG</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400"></span>PNG</span>
        </div>
        </div>

        {error && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg flex items-center gap-2 text-red-600 dark:text-red-400 text-sm animate-pulse">
                <AlertCircle size={16} />
                {error}
            </div>
        )}
    </div>
  );
};

export default Dropzone;