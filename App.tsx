import React, { useState, useEffect } from 'react';
import Dropzone from './components/Dropzone';
import { AppState, PresentationData, Language, Theme } from './types';
import { analyzeDocument } from './services/geminiService';
import { generatePptx } from './services/pptxService';
import { CheckCircle2, FileVideo, Layout, Wand2, RefreshCw, AlertCircle, Moon, Sun, Languages, Save } from 'lucide-react';

const i18n = {
  ja: {
    appTitle: "DocuDeck",
    poweredBy: "Powered by Gemini",
    heroTitle: "画像・PDFデータを\n編集可能なPPTXへ",
    heroDesc: "AIで生成したPDF資料や、撮影したスライド写真をアップロードしてください。\nGeminiが視覚情報を解析し、編集可能なPowerPointファイルとして再構築します。",
    analyzingTitle: "スライド解析中...",
    analyzingDesc: "Geminiが画像・PDF内のレイアウトとテキストを読み取り、構造化しています。",
    generatingTitle: "PPTX生成中...",
    generatingDesc: "解析データからPowerPointファイルを構築しています...",
    errorTitle: "処理エラー",
    tryAgain: "再試行",
    successTitle: "変換完了",
    successDesc: (count: number) => `${count}枚のスライドデータを抽出しました。\n以下のボタンから保存してください。`,
    preview: "スライドプレビュー",
    untitled: "タイトルなし",
    more: "他",
    processAnother: "別のファイルを変換",
    download: "PowerPointとして保存",
    failRead: "ファイルの読み込みに失敗しました。",
    failGen: "PPTXファイルの生成に失敗しました。",
    aiFail: "AI処理に失敗しました。"
  },
  en: {
    appTitle: "DocuDeck",
    poweredBy: "Powered by Gemini",
    heroTitle: "Static Slides to \nEditable PPTX",
    heroDesc: "Upload AI-generated PDFs or photos of slides.\nOur AI decomposes the visual layout and rebuilds a clean, native PowerPoint file for you to edit.",
    analyzingTitle: "Analyzing Slides...",
    analyzingDesc: "Gemini is extracting layout and text hierarchies from your visual data.",
    generatingTitle: "Generating PPTX...",
    generatingDesc: "Building your PowerPoint file...",
    errorTitle: "Processing Error",
    tryAgain: "Try Again",
    successTitle: "Conversion Ready",
    successDesc: (count: number) => `Successfully extracted ${count} slides.\nPlease save your file below.`,
    preview: "Slide Preview",
    untitled: "Untitled Slide",
    more: "more",
    processAnother: "Convert Another",
    download: "Save as PowerPoint",
    failRead: "Failed to read file.",
    failGen: "Failed to generate PPTX file.",
    aiFail: "AI processing failed."
  }
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [data, setData] = useState<PresentationData | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>('ja');
  const [theme, setTheme] = useState<Theme>('light'); 

  const t = i18n[lang];

  useEffect(() => {
    // Handle theme class on html element
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleLang = () => setLang(prev => prev === 'ja' ? 'en' : 'ja');

  const processFile = async (file: File) => {
    setState(AppState.ANALYZING);
    setFileName(file.name);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = (reader.result as string).split(',')[1];
        const result = await analyzeDocument(base64Data, file.type, lang);
        setData(result);
        setState(AppState.COMPLETE);
      } catch (error: any) {
        console.error(error);
        setErrorMessage(`${t.aiFail} ${(error.message || "Unknown error")}`);
        setState(AppState.ERROR);
      }
    };
    reader.onerror = () => {
        setErrorMessage(t.failRead);
        setState(AppState.ERROR);
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = async () => {
    if (!data) return;
    setState(AppState.GENERATING);
    try {
        await generatePptx(data);
        setState(AppState.COMPLETE);
    } catch (e) {
        console.error(e);
        setErrorMessage(t.failGen);
        setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setState(AppState.IDLE);
    setData(null);
    setFileName("");
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30 transition-colors duration-300">
      
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Layout className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">{t.appTitle}</h1>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button 
                onClick={toggleLang}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors flex items-center gap-1.5 font-medium text-sm"
                aria-label="Toggle Language"
            >
                <Languages size={18} />
                <span>{lang === 'ja' ? 'EN' : '日本語'}</span>
            </button>
            <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
                aria-label="Toggle Theme"
            >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 py-12">
        
        {/* Intro */}
        <div className="text-center mb-12 space-y-6">
          <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400 whitespace-pre-line leading-tight">
            {t.heroTitle}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed whitespace-pre-line">
            {t.heroDesc}
          </p>
        </div>

        {/* Main Interface Area */}
        <div className="transition-all duration-500 ease-in-out">
            
            {state === AppState.IDLE && (
                <Dropzone onFileAccepted={processFile} lang={lang} />
            )}

            {(state === AppState.ANALYZING || state === AppState.GENERATING) && (
                <div className="max-w-xl mx-auto bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xl dark:shadow-none">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                        <Wand2 className="absolute inset-0 m-auto text-indigo-500 dark:text-indigo-400 w-8 h-8 animate-pulse" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                        {state === AppState.ANALYZING ? t.analyzingTitle : t.generatingTitle}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400">
                        {state === AppState.ANALYZING ? t.analyzingDesc : t.generatingDesc}
                    </p>
                </div>
            )}

            {state === AppState.ERROR && (
                <div className="max-w-xl mx-auto bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-500/20 rounded-2xl p-8 text-center">
                     <div className="w-16 h-16 bg-red-100 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-red-500 dark:text-red-400" />
                     </div>
                     <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">{t.errorTitle}</h3>
                     <p className="text-red-600 dark:text-red-300/70 mb-6">{errorMessage}</p>
                     <button 
                        onClick={reset}
                        className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-red-500/20"
                     >
                        {t.tryAgain}
                     </button>
                </div>
            )}

            {state === AppState.COMPLETE && data && (
                <div className="max-w-2xl mx-auto animate-fade-in-up">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-black/50">
                        {/* Success Header */}
                        <div className="bg-green-50 dark:bg-green-500/10 border-b border-green-100 dark:border-green-500/10 p-6 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center text-green-600 dark:text-green-400">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">{t.successTitle}</h3>
                                <p className="text-green-700/80 dark:text-green-200/60 text-sm whitespace-pre-line">{t.successDesc(data.slides.length)}</p>
                            </div>
                        </div>

                        {/* Preview List */}
                        <div className="p-6 max-h-[400px] overflow-y-auto space-y-4 custom-scrollbar bg-slate-50/50 dark:bg-black/20">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.preview}</h4>
                            {data.slides.map((slide, idx) => (
                                <div key={idx} className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors">
                                    <div className="w-8 h-8 flex-shrink-0 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-mono text-xs font-bold">
                                        {idx + 1}
                                    </div>
                                    <div>
                                        <h5 className="font-medium text-slate-800 dark:text-slate-200">{slide.title || t.untitled}</h5>
                                        <div className="flex gap-2 mt-2 flex-wrap">
                                            {slide.elements.slice(0, 3).map((el, i) => (
                                                <span key={i} className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                                                    {el.type}
                                                </span>
                                            ))}
                                            {slide.elements.length > 3 && <span className="text-[10px] text-slate-400 self-center">+{slide.elements.length - 3} {t.more}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-center sticky bottom-0">
                             <button 
                                onClick={reset}
                                className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors text-sm font-medium order-2 sm:order-1"
                            >
                                <RefreshCw className="w-4 h-4" /> {t.processAnother}
                            </button>
                            <button 
                                onClick={handleDownload}
                                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] order-1 sm:order-2 text-lg"
                            >
                                <Save className="w-6 h-6" />
                                {t.download}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-slate-500 dark:text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} DocuDeck. Built with React, Tailwind & Gemini.</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.5); 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.5); 
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.5);
        }
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;