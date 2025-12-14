
import React, { useState, useEffect } from 'react';
import { BookOpen, LayoutGrid, User, PlayCircle } from 'lucide-react';
import { Question, AppView, SubjectStats, Difficulty } from './types';
import { THEMES, DEFAULT_QUESTIONS } from './constants';
import { SubjectCard } from './components/SubjectCard';
import { QuizView } from './components/QuizView';
import { SubjectView } from './components/SubjectView';
import { ProfileView } from './components/ProfileView';
import { QuizSetupView } from './components/QuizSetupView';

type FilterType = 'All' | Difficulty;

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [questions, setQuestions] = useState<Question[]>(() => {
    const saved = localStorage.getItem('quiz_questions');
    return saved ? JSON.parse(saved) : DEFAULT_QUESTIONS;
  });
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [filterDifficulty, setFilterDifficulty] = useState<FilterType>('All');
  const [activeDifficulty, setActiveDifficulty] = useState<FilterType>('All');

  useEffect(() => {
    localStorage.setItem('quiz_questions', JSON.stringify(questions));
  }, [questions]);

  // Derived Statistics
  const subjects: string[] = Array.from(new Set(questions.map(q => q.subject))).sort();
  const subjectStats: SubjectStats[] = subjects.map((sub) => {
    const themeKeys = Object.keys(THEMES);
    const hash = sub.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const themeKey = themeKeys[hash % themeKeys.length];
    
    return {
      subject: sub,
      questionCount: questions.filter(q => q.subject === sub).length,
      colorTheme: THEMES[themeKey],
    };
  });

  const startQuiz = (subject: string, difficulty: Difficulty | 'All' = 'All') => {
    setActiveSubject(subject);
    setActiveDifficulty(difficulty);
    setView('active-quiz');
  };

  const getActiveQuestions = () => {
    if (!activeSubject) return [];
    return questions.filter(q => 
        q.subject === activeSubject && 
        (activeDifficulty === 'All' || q.difficulty === activeDifficulty)
    );
  };

  const renderContent = () => {
    switch(view) {
        case 'home':
            return (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
                    <div className="mb-8 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-800/90 backdrop-blur-sm">Recommended course</h2>
                        <button className="text-sm font-bold text-white/60 hover:text-white transition-colors bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">More</button>
                    </div>
                    
                    {subjectStats.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {subjectStats.slice(0, 4).map((stat) => (
                                <SubjectCard
                                    key={stat.subject}
                                    subject={stat.subject}
                                    count={stat.questionCount}
                                    theme={stat.colorTheme}
                                    onPlay={() => startQuiz(stat.subject)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500 bg-white/40 backdrop-blur-md rounded-3xl border border-white/50 shadow-xl shadow-gray-200/20">
                            No questions found. Go to "My" to add some!
                        </div>
                    )}
                </div>
            );
        case 'subject':
            return (
                <div className="pb-24">
                  <SubjectView 
                      questions={questions} 
                      stats={subjectStats} 
                      setQuestions={setQuestions} 
                  />
                </div>
            );
        case 'quiz':
            return (
               <div className="pb-24">
                <QuizSetupView 
                    stats={subjectStats} 
                    onStart={startQuiz} 
                />
               </div>
            );
        case 'profile':
            return (
               <div className="pb-24">
                <ProfileView 
                    questions={questions}
                    setQuestions={setQuestions}
                />
               </div>
            );
        case 'active-quiz':
            if (!activeSubject) return null;
            return (
                <QuizView
                    questions={getActiveQuestions()}
                    subject={activeSubject}
                    theme={subjectStats.find(s => s.subject === activeSubject)?.colorTheme || THEMES.blue}
                    onExit={() => setView('home')}
                />
            );
        default:
            return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-pink-200">
      
      {/* Dynamic Background Blobs */}
      <div className="fixed inset-0 -z-10 bg-gray-50">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-400 rounded-full mix-blend-multiply filter blur-[90px] opacity-40 animate-blob" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-[90px] opacity-40 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-fuchsia-400 rounded-full mix-blend-multiply filter blur-[90px] opacity-40 animate-blob animation-delay-4000" />
        {/* Glass Overlay for smoother text reading */}
        <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]" />
      </div>

      {/* Header (Hidden on Quiz View) */}
      {view !== 'active-quiz' && (
      <nav className="sticky top-0 z-50">
        <div className="absolute inset-0 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-sm" />
        <div className="relative max-w-6xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
                 <p className="text-gray-500 text-xs font-bold mb-1 uppercase tracking-wider">Student Portal</p>
                 <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
                    {view === 'home' ? 'Welcome, John' : 
                     view === 'subject' ? 'Course Catalog' :
                     view === 'quiz' ? 'Test Yourself' : 'My Space'}
                 </h1>
            </div>
          </div>
        </div>
      </nav>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-4 relative z-0">
        {renderContent()}
      </main>

      {/* Bottom Fixed Navigation */}
      {view !== 'active-quiz' && (
        <div className="fixed bottom-6 left-6 right-6 z-50">
           <div className="max-w-md mx-auto bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl shadow-purple-500/10 rounded-[2rem] p-2 flex items-center justify-between px-6">
               <button 
                onClick={() => setView('home')}
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${view === 'home' ? 'bg-white text-emerald-600 shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
               >
                   <LayoutGrid size={22} strokeWidth={view === 'home' ? 2.5 : 2} />
               </button>
               
               <button 
                onClick={() => setView('subject')}
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${view === 'subject' ? 'bg-white text-blue-600 shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
               >
                   <BookOpen size={22} strokeWidth={view === 'subject' ? 2.5 : 2} />
               </button>

               <button 
                onClick={() => setView('quiz')}
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${view === 'quiz' ? 'bg-white text-violet-600 shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
               >
                   <PlayCircle size={22} strokeWidth={view === 'quiz' ? 2.5 : 2} />
               </button>

               <button 
                onClick={() => setView('profile')}
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${view === 'profile' ? 'bg-white text-pink-600 shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
               >
                   <User size={22} strokeWidth={view === 'profile' ? 2.5 : 2} />
               </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
