
import React, { useState } from 'react';
import { Play, Target, BrainCircuit } from 'lucide-react';
import { SubjectStats, Difficulty } from '../types';

interface QuizSetupViewProps {
  stats: SubjectStats[];
  onStart: (subject: string, difficulty: Difficulty | 'All') => void;
}

export const QuizSetupView: React.FC<QuizSetupViewProps> = ({ stats, onStart }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(stats[0]?.subject || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');

  const handleStart = () => {
    if (selectedSubject) {
        onStart(selectedSubject, selectedDifficulty);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Quiz Zone</h2>
        <p className="text-gray-400">Challenge yourself with a custom test.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-indigo-500/10 border border-gray-100">
         
         <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <BrainCircuit size={20} />
                </div>
                <label className="font-bold text-gray-700">Choose Topic</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {stats.map(stat => (
                    <button
                        key={stat.subject}
                        onClick={() => setSelectedSubject(stat.subject)}
                        className={`p-4 rounded-xl text-left border-2 transition-all ${
                            selectedSubject === stat.subject 
                            ? `border-${stat.colorTheme.primary.split('-')[1]}-500 bg-${stat.colorTheme.primary.split('-')[1]}-50 shadow-md shadow-${stat.colorTheme.primary.split('-')[1]}-500/10` 
                            : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                        <span className={`block font-bold ${selectedSubject === stat.subject ? 'text-gray-900' : 'text-gray-600'}`}>
                            {stat.subject}
                        </span>
                        <span className="text-xs opacity-60">{stat.questionCount} Qs</span>
                    </button>
                ))}
            </div>
         </div>

         <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                    <Target size={20} />
                </div>
                <label className="font-bold text-gray-700">Difficulty</label>
            </div>
            <div className="flex bg-gray-50 p-1.5 rounded-xl">
                {(['All', 'Easy', 'Medium', 'Hard'] as const).map(diff => (
                    <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${
                            selectedDifficulty === diff 
                            ? 'bg-white text-gray-900 shadow-sm' 
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        {diff}
                    </button>
                ))}
            </div>
         </div>

         <button
            onClick={handleStart}
            disabled={!selectedSubject}
            className="w-full py-5 rounded-2xl bg-gray-900 text-white font-bold text-lg shadow-xl shadow-gray-200 hover:bg-gray-800 hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:translate-y-0"
         >
            <Play size={24} fill="currentColor" />
            Start Quiz
         </button>
      </div>
    </div>
  );
};
