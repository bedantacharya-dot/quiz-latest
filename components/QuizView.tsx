
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight, X, Eye, FileText } from 'lucide-react';
import { Question, ColorTheme } from '../types';
import confetti from 'canvas-confetti';

interface QuizViewProps {
  questions: Question[];
  subject: string;
  theme: ColorTheme;
  onExit: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ questions, subject, theme, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  const currentQuestion = questions[currentIndex];
  
  // Extract shadow color
  const shadowColor = theme.primary.split('-')[1];

  const handleOptionClick = (option: string) => {
    if (isAnswered || isAnswerRevealed) return;
    setSelectedOption(option);
  };

  const handleShowAnswer = () => {
      if (isAnswered) return;
      setIsAnswerRevealed(true);
      // We do not set score for revealed answers
  };

  const handleConfirm = () => {
    if (!selectedOption) return;
    
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    if (isCorrect) setScore(s => s + 1);
    setIsAnswered(true);

    if (isCorrect) {
       confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#4ADE80', '#60A5FA']
      });
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setIsAnswerRevealed(false);
    } else {
      setShowResult(true);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });
    }
  };

  const getDifficultyStars = (diff: string) => {
    const count = diff === 'Easy' ? 1 : diff === 'Medium' ? 2 : 3;
    return (
        <div className="flex gap-0.5">
            {[...Array(3)].map((_, i) => (
                <div key={i} className={`h-1.5 w-1.5 rounded-full ${i < count ? 'bg-yellow-400' : 'bg-gray-200'}`} />
            ))}
        </div>
    );
  };

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6">
        <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-${shadowColor}-500/30 max-w-md w-full`}
        >
            <div className={`mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-full ${theme.secondary} ring-8 ring-white shadow-lg`}>
                <span className={`text-4xl font-extrabold ${theme.accent}`}>{percentage}%</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Well Done!</h2>
            <p className="text-gray-400 font-medium mb-10">You scored {score} out of {questions.length} in {subject}.</p>
            
            <button 
                onClick={onExit}
                className={`w-full py-5 rounded-2xl font-bold text-white shadow-xl shadow-${theme.primary.split('-')[1]}-500/30 bg-gradient-to-r ${theme.gradient} hover:shadow-2xl transition-all`}
            >
                Back to Home
            </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto w-full h-full flex flex-col">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 pt-2">
        <button onClick={onExit} className="p-2 -ml-2 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
        </button>
        <span className="font-bold text-gray-800 text-lg">Multiple choice</span>
        <button className="p-2 -mr-2 text-gray-400 hover:text-gray-600 transition-colors">
            <FileText size={20} />
        </button>
      </div>

      {/* Main Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          className="flex-1 flex flex-col"
        >
           {/* Question Meta */}
           <div className="flex items-end justify-between mb-6 px-1">
                <h1 className="text-5xl font-bold text-gray-200 leading-none">
                    {currentIndex + 1}<span className="text-2xl font-medium text-gray-300">/{questions.length}</span>
                </h1>
                <div className="flex flex-col items-end gap-1 mb-1">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{currentQuestion.difficulty}</span>
                    {getDifficultyStars(currentQuestion.difficulty)}
                </div>
           </div>

           {/* Question Text */}
           <div className={`bg-white rounded-[2rem] p-8 shadow-xl shadow-${shadowColor}-500/10 border border-gray-100 mb-6 min-h-[200px] flex items-center`}>
                <h2 className="text-xl font-medium text-gray-800 leading-relaxed">
                    {currentQuestion.text}
                </h2>
           </div>

           {/* Options Grid */}
           <div className="grid grid-cols-1 gap-4 mb-8">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              
              let bgClass = "bg-white";
              let borderClass = "border-transparent";
              let textClass = "text-gray-600";
              let shadowClass = "shadow-sm hover:shadow-md";
              
              // Only use Green for correct answers
              if (isAnswered || isAnswerRevealed) {
                if (isCorrect) {
                    bgClass = "bg-emerald-500";
                    textClass = "text-white font-bold";
                    shadowClass = "shadow-emerald-200";
                } else if (isSelected && isAnswered) {
                    // Only mark wrong if it was submitted
                    bgClass = "bg-red-400";
                    textClass = "text-white font-bold";
                    shadowClass = "shadow-red-200";
                } else {
                    bgClass = "bg-gray-50 opacity-50";
                }
              } else if (isSelected) {
                bgClass = `${theme.primary}`;
                textClass = "text-white font-bold";
                shadowClass = `shadow-lg shadow-${theme.primary.split('-')[1]}-500/30`;
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(option)}
                  disabled={isAnswered || isAnswerRevealed}
                  className={`w-full p-5 rounded-2xl flex items-center gap-4 transition-all duration-300 ${bgClass} ${borderClass} ${textClass} ${shadowClass}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                      (isAnswered || isAnswerRevealed) && (isCorrect || isSelected) || isSelected 
                      ? 'border-white text-white' 
                      : 'border-gray-200 text-gray-400'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className="text-left text-lg flex-1">{option}</span>
                  {(isAnswered || isAnswerRevealed) && isCorrect && <CheckCircle className="text-white" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="text-white" />}
                </button>
              );
            })}
           </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-gray-100">
        <div className="max-w-md mx-auto flex gap-4">
            <button 
                onClick={handleShowAnswer}
                disabled={isAnswered || isAnswerRevealed}
                className="flex-[1] py-4 rounded-2xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                title="Show Answer"
            >
                <Eye size={20} />
                <span className="hidden sm:inline">Show Answer</span>
            </button>
            
            {(!isAnswered && !isAnswerRevealed) ? (
                <button
                    onClick={handleConfirm}
                    disabled={!selectedOption}
                    className={`flex-[3] py-4 rounded-2xl font-bold text-white shadow-xl shadow-${theme.primary.split('-')[1]}-500/30 bg-gradient-to-r ${theme.gradient} transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    Submit
                </button>
            ) : (
                <button
                    onClick={handleNext}
                    className="flex-[3] py-4 rounded-2xl font-bold text-white shadow-xl shadow-gray-900/20 bg-gray-900 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                >
                    {currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
                    <ArrowRight size={20} />
                </button>
            )}
        </div>
      </div>
      {/* Spacer for fixed bottom bar */}
      <div className="h-24" />
    </div>
  );
};
