
import React, { useRef, useState } from 'react';
import { Upload, Download, Sparkles, Plus, HardDrive, RefreshCw, LogIn, User, Cloud, Check, LogOut } from 'lucide-react';
import { Question, Difficulty } from '../types';
import { parseExcelFile, exportQuestionsToExcel } from '../services/excelService';
import { generateQuizQuestions } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';

interface ProfileViewProps {
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ questions, setQuestions }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [topic, setTopic] = useState('');
  const [genDifficulty, setGenDifficulty] = useState<string>('Mixed');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogin = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        setIsLoggedIn(true);
        setIsLoading(false);
    }, 1500);
  };

  const handleLogout = () => {
      setIsLoggedIn(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const newQuestions = await parseExcelFile(file);
        setQuestions(prev => [...prev, ...newQuestions]);
        alert(`Successfully imported ${newQuestions.length} questions!`);
      } catch (error) {
        alert('Failed to parse Excel. Check format.');
      }
    }
  };

  const handleExport = () => {
    if (questions.length === 0) return alert("No questions to export.");
    exportQuestionsToExcel(questions);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const generated = await generateQuizQuestions(topic, 5, genDifficulty);
      const formatted = generated.map(q => ({ 
          ...q, 
          id: uuidv4(), 
          subject: topic,
          difficulty: (q.difficulty as Difficulty) || 'Medium'
      }));
      setQuestions(prev => [...prev, ...formatted]);
      setTopic('');
    } catch (error) {
      alert('Generation failed. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isLoggedIn) {
      return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-[70vh] flex flex-col items-center justify-center">
             <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-500/20 w-full max-w-md text-center">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-inner">
                    <User size={40} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back</h2>
                <p className="text-gray-500 mb-8">Sign in to access your cloud library.</p>
                
                <div className="space-y-4">
                    <input type="email" placeholder="Email address" className="w-full px-5 py-4 rounded-xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-200 transition-all" />
                    <input type="password" placeholder="Password" className="w-full px-5 py-4 rounded-xl bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-200 transition-all" />
                    
                    <button 
                        onClick={handleLogin}
                        disabled={isLoading}
                        className="w-full py-4 rounded-xl bg-gray-900 text-white font-bold shadow-lg hover:shadow-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2 mt-4"
                    >
                        {isLoading ? <RefreshCw className="animate-spin" /> : "Sign In"}
                    </button>

                    <div className="relative py-4">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                        <div className="relative flex justify-center text-sm"><span className="px-2 bg-transparent bg-white/50 backdrop-blur text-gray-400">Or continue with</span></div>
                    </div>

                    <button 
                        onClick={handleLogin}
                        className="w-full py-4 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                    >
                         <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Google Drive
                    </button>
                </div>
             </div>
        </div>
      )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
       <div className="flex justify-between items-end mb-2">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">My Space</h2>
                <p className="text-gray-500 font-medium">Manage your library & cloud sync.</p>
            </div>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors bg-white/50 rounded-xl backdrop-blur-sm">
                <LogOut size={20} />
            </button>
       </div>

       {/* User Profile Card */}
       <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-[2rem] shadow-xl shadow-blue-500/10 flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <span className="text-2xl font-bold">JD</span>
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-gray-800 text-lg">John Doe</h3>
                <p className="text-sm text-green-600 font-bold flex items-center gap-1">
                    <Cloud size={14} /> Drive Connected
                </p>
            </div>
            <div className="text-right">
                <p className="text-2xl font-bold text-gray-800">{questions.length}</p>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wide">Questions</p>
            </div>
       </div>

      {/* Cloud Sync / Storage Card */}
      <div className="bg-white/70 backdrop-blur-xl p-6 rounded-[2rem] shadow-xl shadow-cyan-500/10 border border-white/60">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <Cloud size={20} />
            </div>
            Google Drive Sync
          </h3>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Your library is synced with <strong>My Drive / QuizMaster / backups</strong>. 
            Last sync: Just now.
          </p>
          <div className="flex gap-4">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-4 rounded-xl bg-white border border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-600 hover:text-blue-600 font-bold transition-all flex flex-col items-center gap-2 shadow-sm"
             >
                <Upload size={24} />
                <span className="text-xs">Import Backup</span>
             </button>
             <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />
             
             <button 
                onClick={handleExport}
                className="flex-1 py-4 rounded-xl bg-gray-900 text-white font-bold shadow-lg hover:shadow-xl hover:bg-gray-800 transition-all flex flex-col items-center gap-2"
             >
                <Download size={24} />
                <span className="text-xs">Save to Cloud</span>
             </button>
          </div>
      </div>

      {/* AI Generator Card */}
      <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-6 rounded-[2rem] shadow-2xl shadow-fuchsia-500/30 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-8 opacity-20">
              <Sparkles size={140} className="animate-pulse" />
          </div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm border border-white/20">
                <Sparkles size={20} className="text-yellow-300" />
            </div>
            AI Generator
          </h3>
          <p className="text-white/80 text-sm mb-6 relative z-10 font-medium">
            Expand your library automatically using Gemini AI.
          </p>
          
          <div className="space-y-3 relative z-10">
             <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter topic (e.g. 'Photosynthesis')"
                className="w-full px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/40 font-medium backdrop-blur-sm transition-all"
             />
             <div className="flex gap-3">
                 <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    className="flex-1 px-4 py-4 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/40 [&>option]:text-gray-900 font-medium backdrop-blur-sm cursor-pointer"
                >
                    <option value="Mixed">Mixed</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                </select>
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !topic}
                    className="flex-[2] bg-white text-violet-600 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors disabled:opacity-70 shadow-lg"
                >
                    {isGenerating ? <RefreshCw className="animate-spin" /> : <Plus strokeWidth={3} />}
                    Generate
                </button>
             </div>
          </div>
      </div>

      <div className="text-center text-xs text-gray-400 py-4 font-medium">
        Cloud Library ID: {uuidv4().slice(0, 8)}
      </div>
    </div>
  );
};
