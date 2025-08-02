// Note: These error messages in utility functions cannot be easily translated 
// as they don't have access to the React context. They would need to be handled 
// at the component level where the useLanguage hook is available.

import { QuizQuestion, Topic } from '../types';
import { placeholderQuestions } from '../data/quizData';
import { generateQuizWithGemini } from '../services/geminiApi';
import { getSubTopicsConfig, getQuizGenerationModes, getCustomQuestions } from './adminStorage';

const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const shuffleOptionsAndReassignLabels = (question: QuizQuestion): QuizQuestion => {
  // Create a copy of the question to avoid mutating the original
  const questionCopy = { ...question };
  
  // Shuffle the options array
  const shuffledOptions = shuffleArray([...question.options]);
  
  // Reassign labels a, b, c, d based on new order
  const labels = ['a', 'b', 'c', 'd'];
  const newOptions = shuffledOptions.map((option, index) => ({
    ...option,
    label: labels[index]
  }));
  
  // Update correct_answers_labels to match the new labels
  const newCorrectLabels: string[] = [];
  newOptions.forEach(option => {
    if (option.is_correct) {
      newCorrectLabels.push(option.label);
    }
  });
  
  return {
    ...questionCopy,
    options: newOptions,
    correct_answers_labels: newCorrectLabels
  };
};

const selectCustomQuestions = (
  customQuestions: any,
  topic: string,
  subTopics: string[],
  numberOfQuestions: number
): QuizQuestion[] => {
  const topicQuestions = customQuestions[topic] || {};
  let allQuestions: QuizQuestion[] = [];
  
  // If specific sub-topics are selected, only use those
  if (subTopics.length > 0) {
    subTopics.forEach(subTopic => {
      const subTopicQuestions = topicQuestions[subTopic] || [];
      allQuestions = [...allQuestions, ...subTopicQuestions];
    });
  } else {
    // If no sub-topics specified, use all questions for the topic
    Object.values(topicQuestions).forEach((subTopicQuestions: any) => {
      allQuestions = [...allQuestions, ...subTopicQuestions];
    });
  }
  
  // Remove duplicates based on question text
  const uniqueQuestions = allQuestions.filter((question, index, self) => 
    index === self.findIndex(q => q.question_text === question.question_text)
  );
  
  // Shuffle and select the requested number of questions
  const shuffledQuestions = shuffleArray(uniqueQuestions);
  const selectedQuestions = shuffledQuestions.slice(0, numberOfQuestions);
  
  // Shuffle options and reassign labels for each question
  return selectedQuestions.map(question => shuffleOptionsAndReassignLabels(question));
};

export const generateQuiz = async (topic: Topic, numberOfQuestions: number, subTopics: string[] = [], useGemini: boolean = true, language: string = 'en'): Promise<QuizQuestion[]> => {
  // Check quiz generation mode for this topic
  const quizGenerationModes = getQuizGenerationModes();
  const generationMode = quizGenerationModes[topic] || 'ai';
  
  if (generationMode === 'custom') {
    try {
      const customQuestions = getCustomQuestions();
      const selectedQuestions = selectCustomQuestions(customQuestions, topic, subTopics, numberOfQuestions);
      
      if (selectedQuestions.length > 0) {
        return selectedQuestions;
      } else {
        console.warn(`No custom questions available for ${topic}${subTopics.length > 0 ? ` with sub-topics: ${subTopics.join(', ')}` : ''}, falling back to AI generation`);
      }
    } catch (error) {
      console.warn('Error generating custom quiz, falling back to AI generation:', error);
    }
  }
  
  // AI generation mode or fallback
  if (useGemini) {
    try {
      const geminiQuestions = await generateQuizWithGemini(topic, numberOfQuestions, subTopics, language);
      return geminiQuestions;
    } catch (error) {
      console.error('Gemini API failed, falling back to placeholder questions:', error);
      // Fall back to placeholder questions if Gemini fails
    }
  }
  
  // Fallback to placeholder questions
  const topicQuestions = placeholderQuestions.filter(q => q.topic === topic);
  const shuffledQuestions = shuffleArray(topicQuestions);
  return shuffledQuestions.slice(0, Math.min(numberOfQuestions, shuffledQuestions.length));
};

export const calculateScore = (questions: QuizQuestion[], userAnswers: { [questionIndex: number]: string[] }): number => {
  let correct = 0;
  questions.forEach((question, index) => {
    const userAnswer = userAnswers[index] || [];
    const correctAnswers = question.correct_answers_labels;
    
    if (userAnswer.length === correctAnswers.length && 
        userAnswer.every(answer => correctAnswers.includes(answer))) {
      correct++;
    }
  });
  return correct;
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const getTopicTheme = (topic: Topic) => {
  const themes = {
    'Chromebook': {
      primary: 'rgb(66, 133, 244)', // Google Blue
      secondary: 'rgb(52, 168, 83)', // Google Green
      accent: 'rgb(251, 188, 4)', // Google Yellow
      background: 'rgb(248, 249, 250)',
      logo: '🖥️'
    },
    'Made by Google': {
      primary: 'rgb(234, 67, 53)', // Google Red
      secondary: 'rgb(66, 133, 244)', // Google Blue
      accent: 'rgb(52, 168, 83)', // Google Green
      background: 'rgb(255, 255, 255)',
      logo: 'G'
    },
    'Android': {
      primary: 'rgb(61, 220, 132)', // Android Green
      secondary: 'rgb(3, 169, 244)', // Android Blue
      accent: 'rgb(255, 193, 7)', // Android Yellow
      background: 'rgb(250, 250, 250)',
      logo: '🤖'
    }
  };

  // Default theme for unknown topics
  const defaultTheme = {
    primary: 'rgb(99, 102, 241)', // Indigo
    secondary: 'rgb(139, 92, 246)', // Purple
    accent: 'rgb(59, 130, 246)', // Blue
    background: 'rgb(249, 250, 251)',
    logo: '📚'
  };

  return themes[topic] || defaultTheme;
};

// Sub-topic configurations - now uses admin storage
export const getSubTopics = (topic: Topic): string[] => {
  const config = getSubTopicsConfig();
  return config[topic] || [];
};