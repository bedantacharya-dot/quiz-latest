
import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Play, Star, Calculator, Triangle, FlaskConical, Landmark, Globe, BrainCircuit } from 'lucide-react';
import { ColorTheme } from '../types';

interface SubjectCardProps {
  subject: string;
  count: number;
  theme: ColorTheme;
  onPlay: () => void;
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

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject, count, theme, onPlay }) => {
  const Icon = getSubjectIcon(subject);
  
  // Extract color name for dynamic shadow
  const colorName = theme.primary.split('-')[1];

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className={`group relative overflow-hidden rounded-[2.5rem] ${theme.secondary} backdrop-blur-xl p-6 transition-all duration-300 border border-white/40 shadow-xl shadow-${colorName}-500/20 hover:shadow-2xl hover:shadow-${colorName}-500/30`}
    >
      {/* Decorative gradient blob inside card */}
      <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white opacity-40 blur-2xl group-hover:scale-150 transition-transform duration-500`} />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
            <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-white/50 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                <Icon size={28} className={theme.accent.replace('text-', 'text-')} strokeWidth={2.5} />
            </div>
            <div className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-full backdrop-blur-md border border-white/50 shadow-sm">
                {[1,2,3].map(i => <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />)}
            </div>
        </div>
        
        <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-2 tracking-tight">{subject}</h3>
            <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${theme.primary} shadow-sm`}></span>
                <p className="text-sm text-gray-600 font-medium">{count} Questions</p>
            </div>
        </div>
        
        <button
            onClick={onPlay}
            className={`w-full rounded-2xl py-4 text-sm font-bold text-white shadow-lg shadow-${colorName}-500/20 transition-transform active:scale-95 bg-gradient-to-r ${theme.gradient} flex items-center justify-center gap-3 relative overflow-hidden`}
        >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="relative">Start Quiz</span>
            <div className="relative bg-white/20 p-1.5 rounded-full">
                <Play size={12} fill="currentColor" />
            </div>
        </button>
      </div>
    </motion.div>
  );
};
