
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Question {
  id: string;
  subject: string;
  subsection?: string; // Grouping within a subject (e.g., "Algebra" inside "Math")
  text: string;
  options: string[];
  correctAnswer: string; // The exact text of the correct option
  difficulty: Difficulty;
}

export interface SubjectStats {
  subject: string;
  questionCount: number;
  colorTheme: ColorTheme;
}

export interface ColorTheme {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  gradient: string;
}

export type AppView = 'home' | 'subject' | 'quiz' | 'profile' | 'active-quiz';

export interface QuizState {
  currentQuestionIndex: number;
  score: number;
  answers: { questionId: string; selectedAnswer: string; isCorrect: boolean }[];
  activeSubject: string | null;
  questions: Question[];
}
