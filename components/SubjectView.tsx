
import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, ArrowLeft, Edit2, Trash2, BookOpen, Search, X, Check, Save, Plus, Calculator, Triangle, FlaskConical, Landmark, Globe, BrainCircuit, FolderPlus, Layers, Sigma } from 'lucide-react';
import { Question, SubjectStats, Difficulty } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { THEMES } from '../constants';

interface SubjectViewProps {
  questions: Question[];
  stats: SubjectStats[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
}

const getSubjectIcon = (subject: string) => {
  const s = subject.toLowerCase();
  if (s.includes('math')) return Calculator;
  if (s.includes('geometry')) return Triangle;
  if (s.includes('science') || s.includes('chem') || s.includes('physics')) return FlaskConical;
  if (s.includes('history')) return Landmark;
  if (s.includes('general')) return Globe;
  if (s.includes('tech') || s.includes('computer')) return BrainCircuit;
  return BookOpen;
};

export const SubjectView: React.FC<SubjectViewProps> = ({ questions, stats, setQuestions }) => {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewSubjectModal, setShowNewSubjectModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  
  // Renaming State
  const [renamingSubject, setRenamingSubject] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Edit/Add Modal Component
  const EditModal = ({ question, onClose, onSave }: { question: Question, onClose: () => void, onSave: (q: Question) => void }) => {
    const [formData, setFormData] = useState<Question>({ ...question });
    const [activeField, setActiveField] = useState<'text' | number>('text');
    
    const textRef = useRef<HTMLTextAreaElement>(null);
    const optionsRef = useRef<(HTMLInputElement | null)[]>([]);

    const MATH_SYMBOLS = [
        '√', 'π', '²', '³', '⁰', '₁', '∞', '≈', '≠', 
        '≤', '≥', '×', '÷', '±', 'Δ', 'Σ', 'θ', '∫', 
        'α', 'β', '½', '¼', '°', '→'
    ];

    const handleChange = (field: keyof Question, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleOptionChange = (idx: number, value: string) => {
        const newOptions = [...formData.options];
        newOptions[idx] = value;
        if (formData.correctAnswer === formData.options[idx]) {
             setFormData(prev => ({ ...prev, options: newOptions, correctAnswer: value }));
        } else {
             setFormData(prev => ({ ...prev, options: newOptions }));
        }
    };

    const insertMathSymbol = (symbol: string) => {
        if (activeField === 'text') {
            const el = textRef.current;
            if (el) {
                const start = el.selectionStart;
                const end = el.selectionEnd;
                const text = formData.text;
                const newText = text.substring(0, start) + symbol + text.substring(end);
                handleChange('text', newText);
                setTimeout(() => {
                    el.focus();
                    el.setSelectionRange(start + symbol.length, start + symbol.length);
                }, 0);
            }
        } else if (typeof activeField === 'number') {
            const idx = activeField;
            const el = optionsRef.current[idx];
            if (el) {
                const start = el.selectionStart || 0;
                const end = el.selectionEnd || 0;
                const text = formData.options[idx];
                const newText = text.substring(0, start) + symbol + text.substring(end);
                handleOptionChange(idx, newText);
                setTimeout(() => {
                    el.focus();
                    el.setSelectionRange(start + symbol.length, start + symbol.length);
                }, 0);
            }
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 rounded-xl text-gray-500">
                            {questions.some(q => q.id === question.id) ? <Edit2 size={20} /> : <Plus size={20} />}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 leading-tight">
                                {questions.some(q => q.id === question.id) ? 'Edit Question' : 'Add Question'}
                            </h3>
                            <p className="text-xs text-gray-400 font-medium">Fill in the details below</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto space-y-6 bg-white">
                    {/* Meta Data Group */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Subject</label>
                            <input 
                                type="text"
                                value={formData.subject}
                                onChange={(e) => handleChange('subject', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700"
                            />
                        </div>
                        <div className="space-y-1.5">
                             <label className="text-xs font-bold text-gray-400 uppercase ml-1">Topic / Sub-section</label>
                             <div className="relative">
                                <input 
                                    type="text"
                                    list="subsections"
                                    value={formData.subsection || ''}
                                    onChange={(e) => handleChange('subsection', e.target.value)}
                                    placeholder="e.g. Algebra"
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700"
                                />
                                <datalist id="subsections">
                                    {Array.from(new Set(questions.filter(q => q.subject === formData.subject).map(q => q.subsection))).map(sub => (
                                        <option key={sub} value={sub} />
                                    ))}
                                </datalist>
                             </div>
                        </div>
                    </div>

                    {/* Math Toolbar */}
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                        <label className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1.5">
                            <Sigma size={14} className="text-blue-500" /> 
                            Math & Symbols Helper
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {MATH_SYMBOLS.map(sym => (
                                <button
                                    key={sym}
                                    onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
                                    onClick={() => insertMathSymbol(sym)}
                                    className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 font-serif font-medium shadow-sm transition-all active:scale-95 text-gray-600 text-lg"
                                    title={`Insert ${sym}`}
                                >
                                    {sym}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Question Text */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">Question Text</label>
                        <textarea 
                            ref={textRef}
                            value={formData.text}
                            onChange={(e) => handleChange('text', e.target.value)}
                            onFocus={() => setActiveField('text')}
                            rows={3}
                            placeholder="Type your question here..."
                            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700 resize-none"
                        />
                    </div>

                    {/* Difficulty */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">Difficulty</label>
                        <div className="flex gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-100">
                            {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((level) => (
                                <button
                                    key={level}
                                    onClick={() => handleChange('difficulty', level)}
                                    className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                                        formData.difficulty === level
                                        ? level === 'Easy' ? 'bg-white text-teal-600 shadow-sm ring-1 ring-black/5'
                                        : level === 'Medium' ? 'bg-white text-yellow-600 shadow-sm ring-1 ring-black/5'
                                        : 'bg-white text-red-600 shadow-sm ring-1 ring-black/5'
                                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">Options (Check the correct answer)</label>
                        {formData.options.map((opt, idx) => (
                            <div key={idx} className="flex items-center gap-3 group">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                                    formData.correctAnswer === opt && opt !== '' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                                }`}>
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                <input 
                                    ref={el => optionsRef.current[idx] = el}
                                    type="text" 
                                    value={opt} 
                                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                                    onFocus={() => setActiveField(idx)}
                                    placeholder={`Option ${idx + 1}`}
                                    className={`flex-1 px-4 py-3 rounded-xl border-2 outline-none font-medium transition-all ${
                                        formData.correctAnswer === opt && opt !== ''
                                        ? 'border-green-500 bg-green-50/30 text-green-800 focus:ring-4 focus:ring-green-500/10' 
                                        : 'border-transparent bg-gray-50 text-gray-700 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                                    }`}
                                />
                                <button
                                    onClick={() => handleChange('correctAnswer', opt)}
                                    disabled={!opt}
                                    title="Mark as Correct Answer"
                                    className={`p-2.5 rounded-xl transition-all ${
                                        formData.correctAnswer === opt && opt !== ''
                                        ? 'bg-green-500 text-white shadow-md shadow-green-200' 
                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                    }`}
                                >
                                    <Check size={18} strokeWidth={2.5} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0 z-10">
                    <button onClick={onClose} className="px-6 py-3 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-colors">Cancel</button>
                    <button 
                        onClick={() => onSave(formData)} 
                        disabled={!formData.text || !formData.correctAnswer}
                        className="px-8 py-3 rounded-xl text-sm font-bold text-white bg-gray-900 hover:bg-gray-800 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        <Save size={18} /> 
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
  };

  const handleDelete = (id: string) => {
    if(confirm('Delete this question permanently?')) {
        setQuestions(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleSaveQuestion = (savedQ: Question) => {
    setQuestions(prev => {
        const exists = prev.some(q => q.id === savedQ.id);
        if (exists) {
            return prev.map(q => q.id === savedQ.id ? savedQ : q);
        } else {
            return [...prev, savedQ];
        }
    });
    setEditingQuestion(null);
  };

  const handleAddNew = (subsection?: string) => {
    if (!selectedSubject) return;
    setEditingQuestion({
        id: uuidv4(),
        subject: selectedSubject,
        subsection: subsection || '',
        text: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        difficulty: 'Medium'
    });
  };

  const handleCreateSubject = () => {
    if (newSubjectName.trim()) {
        setSelectedSubject(newSubjectName.trim());
        setNewSubjectName('');
        setShowNewSubjectModal(false);
    }
  };

  const openRenameModal = (subject: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setRenamingSubject(subject);
      setRenameValue(subject);
  };

  const handleRenameSubject = () => {
      if (renamingSubject && renameValue.trim()) {
          const newName = renameValue.trim();
          if (newName !== renamingSubject) {
              setQuestions(prev => prev.map(q => 
                  q.subject === renamingSubject ? { ...q, subject: newName } : q
              ));
          }
          setRenamingSubject(null);
          setRenameValue('');
      }
  };

  // DETAIL VIEW (Questions in Subject)
  if (selectedSubject) {
    const subjectQuestions = questions
        .filter(q => q.subject === selectedSubject)
        .filter(q => q.text.toLowerCase().includes(searchTerm.toLowerCase()));

    const theme = stats.find(s => s.subject === selectedSubject)?.colorTheme || THEMES.blue;
    const themeColor = theme.primary.split('-')[1];

    // Group by Subsection
    const groupedQuestions: Record<string, Question[]> = {};
    subjectQuestions.forEach(q => {
        const sub = q.subsection || 'General';
        if (!groupedQuestions[sub]) groupedQuestions[sub] = [];
        groupedQuestions[sub].push(q);
    });

    const subsections = Object.keys(groupedQuestions).sort();

    return (
        <div className="animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="flex items-center gap-4 mb-6 sticky top-0 bg-[#FAFAFA]/95 backdrop-blur-sm py-4 z-10">
                <button 
                    onClick={() => setSelectedSubject(null)}
                    className="p-3 bg-white rounded-full shadow-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-800">{selectedSubject}</h2>
                    <p className="text-sm text-gray-400">{subjectQuestions.length} Questions</p>
                </div>
                <button 
                    onClick={() => handleAddNew()}
                    className="flex items-center gap-2 px-5 py-3 bg-gray-900 text-white rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all active:scale-95"
                >
                    <Plus size={18} />
                    <span className="hidden sm:inline">Add Question</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex items-center gap-3 text-gray-400">
                    <Search size={20} />
                    <input 
                        type="text" 
                        placeholder="Search questions..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-gray-700 font-medium"
                    />
                </div>
            </div>

            <div className="pb-20 space-y-8">
                {subsections.length > 0 ? subsections.map(subsection => (
                    <div key={subsection} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="flex items-center justify-between mb-3 px-2">
                             <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                <Layers size={18} className="text-gray-400"/>
                                {subsection}
                             </h3>
                             <button 
                                onClick={() => handleAddNew(subsection)}
                                className="text-xs font-bold text-blue-500 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"
                             >
                                + Add to section
                             </button>
                        </div>
                        
                        <div className="space-y-4">
                            {groupedQuestions[subsection].map(q => (
                                <div key={q.id} className={`bg-${themeColor}-50/50 backdrop-blur-sm p-5 rounded-2xl shadow-md shadow-${themeColor}-500/5 hover:shadow-${themeColor}-500/20 border border-${themeColor}-100 hover:shadow-lg transition-all group`}>
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                                    q.difficulty === 'Easy' ? 'bg-teal-100 text-teal-700' :
                                                    q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                    {q.difficulty}
                                                </span>
                                            </div>
                                            <h4 className="text-gray-800 font-medium leading-relaxed">{q.text}</h4>
                                            <div className="mt-3 text-sm text-gray-500">
                                                <span className="font-bold text-gray-400">Answer:</span> {q.correctAnswer}
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => setEditingQuestion(q)}
                                                className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(q.id)}
                                                className="p-2 text-red-400 hover:bg-red-100 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )) : (
                     <div className="text-center py-12 text-gray-400 bg-white rounded-[2rem] border border-dashed border-gray-200">
                        <p className="mb-4">No questions yet in this chapter.</p>
                        <button 
                            onClick={() => handleAddNew()}
                            className="text-blue-500 font-bold hover:underline"
                        >
                            Create one now
                        </button>
                    </div>
                )}
            </div>
            
            {editingQuestion && (
                <EditModal 
                    question={editingQuestion} 
                    onClose={() => setEditingQuestion(null)} 
                    onSave={handleSaveQuestion} 
                />
            )}
        </div>
    );
  }

  // MAIN LIST VIEW (Subjects)
  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6 flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Chapters</h2>
            <p className="text-gray-400">Select a subject to manage questions.</p>
        </div>
        <button 
            onClick={() => setShowNewSubjectModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold shadow-sm hover:bg-gray-50 transition-all active:scale-95"
        >
            <FolderPlus size={18} />
            <span className="hidden sm:inline">New Chapter</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map((stat, idx) => {
            const Icon = getSubjectIcon(stat.subject);
            const shadowColor = stat.colorTheme.primary.split('-')[1];

            return (
                <div
                    key={stat.subject}
                    onClick={() => setSelectedSubject(stat.subject)}
                    className={`${stat.colorTheme.secondary} p-6 rounded-[2rem] shadow-lg shadow-${shadowColor}-500/10 border border-white/50 hover:shadow-xl hover:shadow-${shadowColor}-500/20 hover:-translate-y-1 transition-all text-left group relative cursor-pointer`}
                >
                    {/* Rename Button - Only visible on hover */}
                    <button
                        onClick={(e) => openRenameModal(stat.subject, e)}
                        className="absolute top-4 right-4 p-2 bg-white/50 text-gray-400 hover:text-blue-600 hover:bg-white rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
                        title="Rename Chapter"
                    >
                        <Edit2 size={16} />
                    </button>

                    <div className="flex justify-between items-start mb-4">
                        <div className={`h-14 w-14 rounded-2xl bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <Icon size={24} className={stat.colorTheme.accent.replace('text-', 'text-')} />
                        </div>
                        <div className="h-8 w-8 rounded-full bg-white/50 flex items-center justify-center text-gray-400">
                            <ChevronRight size={16} />
                        </div>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{stat.subject}</h3>
                    <p className="text-sm text-gray-500 font-medium">{stat.questionCount} Questions</p>
                </div>
            );
        })}
        
        {stats.length === 0 && (
             <div className="col-span-full text-center py-12 bg-white rounded-[2rem] border border-dashed border-gray-300 text-gray-400">
                 No subjects found. Use the "New Chapter" button to get started.
             </div>
        )}
      </div>

       {/* New Subject Modal */}
       {showNewSubjectModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Chapter</h3>
                <input
                    autoFocus
                    type="text"
                    placeholder="Enter chapter name (e.g. Biology)"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-gray-700 mb-6"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateSubject()}
                />
                <div className="flex justify-end gap-3">
                    <button onClick={() => setShowNewSubjectModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Cancel</button>
                    <button onClick={handleCreateSubject} disabled={!newSubjectName.trim()} className="px-5 py-2.5 rounded-xl font-bold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-50">Create</button>
                </div>
            </div>
        </div>
      )}

      {/* Rename Subject Modal */}
      {renamingSubject && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Rename Chapter</h3>
                <input
                    autoFocus
                    type="text"
                    placeholder="Enter new name"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium text-gray-700 mb-6"
                    onKeyDown={(e) => e.key === 'Enter' && handleRenameSubject()}
                />
                <div className="flex justify-end gap-3">
                    <button onClick={() => setRenamingSubject(null)} className="px-5 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Cancel</button>
                    <button onClick={handleRenameSubject} disabled={!renameValue.trim()} className="px-5 py-2.5 rounded-xl font-bold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-50">Save</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
