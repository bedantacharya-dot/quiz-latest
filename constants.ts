
import { ColorTheme, Question } from './types';

export const THEMES: Record<string, ColorTheme> = {
  emerald: {
    primary: 'bg-emerald-500',
    secondary: 'bg-emerald-50',
    accent: 'text-emerald-600',
    text: 'text-white',
    gradient: 'from-emerald-400 to-teal-500',
  },
  blue: {
    primary: 'bg-blue-500',
    secondary: 'bg-blue-50',
    accent: 'text-blue-600',
    text: 'text-white',
    gradient: 'from-blue-400 to-indigo-500',
  },
  orange: {
    primary: 'bg-orange-500',
    secondary: 'bg-orange-50',
    accent: 'text-orange-600',
    text: 'text-white',
    gradient: 'from-orange-400 to-red-400',
  },
  violet: {
    primary: 'bg-violet-500',
    secondary: 'bg-violet-50',
    accent: 'text-violet-600',
    text: 'text-white',
    gradient: 'from-violet-400 to-fuchsia-500',
  },
  rose: {
    primary: 'bg-rose-500',
    secondary: 'bg-rose-50',
    accent: 'text-rose-600',
    text: 'text-white',
    gradient: 'from-rose-400 to-pink-500',
  },
  cyan: {
    primary: 'bg-cyan-500',
    secondary: 'bg-cyan-50',
    accent: 'text-cyan-600',
    text: 'text-white',
    gradient: 'from-cyan-400 to-blue-400',
  }
};

export const DEFAULT_QUESTIONS: Question[] = [
  {
    id: '1',
    subject: 'General Knowledge',
    text: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 'Paris',
    difficulty: 'Easy'
  },
  {
    id: '2',
    subject: 'Science',
    text: 'What is the chemical symbol for Gold?',
    options: ['Ag', 'Au', 'Fe', 'Cu'],
    correctAnswer: 'Au',
    difficulty: 'Medium'
  },
  {
    id: '3',
    subject: 'Science',
    text: 'Which planet is known as the Red Planet?',
    options: ['Earth', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 'Mars',
    difficulty: 'Easy'
  },
  {
    id: '4',
    subject: 'History',
    text: 'In which year did World War II end?',
    options: ['1942', '1945', '1948', '1950'],
    correctAnswer: '1945',
    difficulty: 'Medium'
  },
  {
    id: '5',
    subject: 'Science',
    text: 'What is the speed of light in vacuum (approx)?',
    options: ['300,000 km/s', '150,000 km/s', '1,000 km/s', '3,000 km/s'],
    correctAnswer: '300,000 km/s',
    difficulty: 'Hard'
  },
  {
    id: '6',
    subject: 'Math',
    text: 'What is the square root of 144?',
    options: ['10', '11', '12', '14'],
    correctAnswer: '12',
    difficulty: 'Easy'
  },
  {
    id: '7',
    subject: 'Math',
    text: 'Solve for x: 2x + 5 = 15',
    options: ['5', '10', '7.5', '2.5'],
    correctAnswer: '5',
    difficulty: 'Medium'
  },
  {
    id: '8',
    subject: 'Geometry',
    text: 'A triangle with all sides equal is called?',
    options: ['Isosceles', 'Scalene', 'Equilateral', 'Right-angled'],
    correctAnswer: 'Equilateral',
    difficulty: 'Easy'
  },
  {
    id: '9',
    subject: 'Geometry',
    text: 'What is the formula for the area of a circle?',
    options: ['2πr', 'πr²', 'πd', '2πr²'],
    correctAnswer: 'πr²',
    difficulty: 'Medium'
  },
  {
    id: '10',
    subject: 'Math',
    text: 'What is the next prime number after 7?',
    options: ['9', '10', '11', '13'],
    correctAnswer: '11',
    difficulty: 'Medium'
  }
];

export const ANIMATION_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};
