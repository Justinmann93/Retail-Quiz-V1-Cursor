export interface QuizQuestion {
  id?: string;
  topic: string;
  question_text: string;
  question_type: 'single_select' | 'multi_select';
  options: {
    label: string;
    text: string;
    is_correct: boolean;
  }[];
  correct_answers_labels: string[];
}

export interface UserDetails {
  name: string;
  storeName: string;
  storeLocation: string;
}

export interface QuizSettings {
  topic: Topic;
  subTopics: string[];
  numberOfQuestions: number;
  timeLimit: number; // in seconds, 0 for no limit
}

export interface QuizState {
  currentQuestionIndex: number;
  userAnswers: { [questionIndex: number]: string[] };
  startTime: number;
  endTime?: number;
  score: number;
  isComplete: boolean;
}

export interface HighScoreEntry {
  id: string;
  topic: string;
  userName: string;
  storeName: string;
  storeLocation: string;
  score: number;
  totalQuestions: number;
  timeTaken: number; // in seconds
  timestamp: number;
}

export type Topic = 'Chromebook' | 'Made by Google' | 'Android';

export interface SubTopicConfig {
  [key: string]: string[];
}

export type QuizGenerationMode = 'custom' | 'ai';

export interface TopicQuizSettings {
  [topic: string]: QuizGenerationMode;
}

export interface CustomQuestionsData {
  [topic: string]: {
    [subTopic: string]: QuizQuestion[];
  };
}