import React, { useState, useRef } from 'react';
import { Upload, Download, Sparkles, Trash2, FileSpreadsheet, Plus, Edit2, X, Check, Save } from 'lucide-react';
import { Question, Difficulty } from '../types';
import { parseExcelFile, exportQuestionsToExcel } from '../services/excelService';
import { generateQuizQuestions } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';

interface ManagerViewProps {
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
}

export const ManagerView: React.FC<ManagerViewProps> = ({ questions, setQuestions }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [topic, setTopic] = useState('');
  const [genDifficulty, setGenDifficulty] = useState<string>('Mixed');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const newQuestions = await parseExcelFile(file);
        setQuestions(prev => [...prev, ...newQuestions]);
        alert(`Successfully imported ${newQuestions.length} questions!`);
      } catch (error) {
        console.error(error);
        alert('Failed to parse Excel file. Ensure headers are correct.');
      }
    }
  };

  const handleExport = () => {
    if (questions.length === 0) {
        alert("No questions to export.");
        return;
    }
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
      alert('Failed to generate questions. Check API Key or try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    if(confirm('Are you sure you want to delete this question?')) {
        setQuestions(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleUpdateQuestion = (updatedQ: Question) => {
    setQuestions(prev => prev.map(q => q.id === updatedQ.id ? updatedQ : q));
    setEditingQuestion(null);
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch(diff) {
        case 'Easy': return 'bg-green-100 text-green-700';
        case 'Medium': return 'bg-yellow-100 text-yellow-700';
        case 'Hard': return 'bg-red-100 text-red-700';
        default: return 'bg-gray-100 text-gray-700';
    }
  };

  const EditModal = ({ question, onClose, onSave }: { question: Question, onClose: () => void, onSave: (q: Question) => void }) => {
    const [formData, setFormData] = useState<Question>({ ...question });

    const handleChange = (field: keyof Question, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleOptionChange = (idx: number, value: string) => {
        const newOptions = [...formData.options];
        newOptions[idx] = value;
        
        // Auto-update correct answer reference if the text changes and it was currently selected
        if (formData.correctAnswer === formData.options[idx]) {
             setFormData(prev => ({ ...prev, options: newOptions, correctAnswer: value }));
        } else {
             setFormData(prev => ({ ...prev, options: newOptions }));
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200 ring-1 ring-black/5">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Edit Question</h3>
                        <p className="text-sm text-gray-500">Update details and options</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-6">
                    {/* Subject & Difficulty */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Subject</label>
                            <input 
                                type="text" 
                                value={formData.subject} 
                                onChange={(e) => handleChange('subject', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Difficulty</label>
                            <select 
                                value={formData.difficulty}
                                onChange={(e) => handleChange('difficulty', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700 appearance-none"
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    {/* Question Text */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Question</label>
                        <textarea 
                            value={formData.text}
                            onChange={(e) => handleChange('text', e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-gray-700 resize-none"
                        />
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Options (Click check to set correct)</label>
                        {formData.options.map((opt, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                <input 
                                    type="text" 
                                    value={opt} 
                                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                                    className={`flex-1 px-4 py-3 rounded-xl border focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium ${
                                        formData.correctAnswer === opt 
                                        ? 'border-green-500 bg-green-50 text-green-700 focus:border-green-500 focus:ring-green-500/10' 
                                        : 'bg-gray-50 border-transparent focus:bg-white focus:border-blue-500 text-gray-700'
                                    }`}
                                />
                                <button
                                    onClick={() => handleChange('correctAnswer', opt)}
                                    title="Mark as Correct"
                                    className={`p-2 rounded-xl transition-all shrink-0 ${
                                        formData.correctAnswer === opt 
                                        ? 'bg-green-500 text-white shadow-md shadow-green-200' 
                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600'
                                    }`}
                                >
                                    <Check size={20} strokeWidth={3} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 sticky bottom-0 z-10">
                    <button 
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => onSave(formData)}
                        className="px-8 py-3 rounded-xl text-sm font-bold text-white bg-gray-900 hover:bg-gray-800 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                    >
                        <Save size={18} />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-300">
      
      {/* Actions Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Import/Export */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <FileSpreadsheet className="text-green-600" />
            Excel Operations
          </h3>
          <div className="flex gap-4">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 text-gray-600 transition-all font-medium"
            >
                <Upload size={18} />
                Import
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".xlsx, .xls" 
                className="hidden" 
            />
            
            <button 
                onClick={handleExport}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-900 text-white hover:bg-gray-800 transition-all font-medium shadow-lg"
            >
                <Download size={18} />
                Export
            </button>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Format: Subject, Question, Option 1-4, Correct Answer, Difficulty
          </p>
        </div>

        {/* AI Generation */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-6 rounded-2xl shadow-lg text-white">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Sparkles className="text-yellow-300" />
            AI Generator
          </h3>
          <div className="flex flex-col gap-3">
             <div className="flex gap-2">
                <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic (e.g. 'Space')"
                className="flex-[2] px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                />
                <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/50 [&>option]:text-gray-900"
                >
                    <option value="Mixed">Mixed</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                </select>
             </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !topic}
              className="w-full bg-white text-indigo-600 px-4 py-3 rounded-xl font-bold hover:bg-opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                  <>Thinking...</>
              ) : (
                  <>
                    <Plus size={20} /> Generate Questions
                  </>
              )}
            </button>
          </div>
           <p className="mt-3 text-xs text-white/60">
            Powered by Gemini 2.5 Flash. Generates 5 questions.
          </p>
        </div>
      </div>

      {/* Question List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-800">Question Bank ({questions.length})</h3>
        </div>
        <div className="max-h-[500px] overflow-y-auto">
            {questions.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                    No questions yet. Import from Excel or generate with AI!
                </div>
            ) : (
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                            <th className="px-6 py-4">Subject</th>
                            <th className="px-6 py-4">Question</th>
                            <th className="px-6 py-4">Difficulty</th>
                            <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {questions.map((q) => (
                            <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-gray-900">{q.subject}</td>
                                <td className="px-6 py-4 text-gray-600 truncate max-w-md">{q.text}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(q.difficulty)}`}>
                                        {q.difficulty}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button 
                                            onClick={() => setEditingQuestion(q)}
                                            className="text-blue-500 hover:text-blue-700 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(q.id)}
                                            className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>

        {/* Edit Modal */}
        {editingQuestion && (
            <EditModal 
                question={editingQuestion} 
                onClose={() => setEditingQuestion(null)} 
                onSave={handleUpdateQuestion} 
            />
        )}
      </div>
    </div>
  );
};
