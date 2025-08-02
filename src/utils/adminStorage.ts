import { Topic, QuizGenerationMode, TopicQuizSettings, CustomQuestionsData, QuizQuestion } from '../types';

const CUSTOM_PROMPTS_KEY = 'retailTraining_customPrompts';
const MAIN_TOPICS_KEY = 'retailTraining_mainTopics';
const SUB_TOPICS_KEY = 'retailTraining_subTopics';
const QUIZ_GENERATION_MODES_KEY = 'retailTraining_quizGenerationModes';
const CUSTOM_QUESTIONS_KEY = 'retailTraining_customQuestions';

interface CustomPrompts {
  [key: string]: string;
}

interface SubTopicsConfig {
  [key: string]: string[];
}

const getCustomPrompts = (): CustomPrompts => {
  try {
    const stored = localStorage.getItem(CUSTOM_PROMPTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error reading custom prompts from localStorage:', error);
    return {};
  }
};

export const getCustomPrompt = (topic: Topic): string => {
  const prompts = getCustomPrompts();
  return prompts[topic] || '';
};

export const saveCustomPrompt = (topic: Topic, prompt: string): void => {
  try {
    const prompts = getCustomPrompts();
    prompts[topic] = prompt;
    localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(prompts));
  } catch (error) {
    console.error('Error saving custom prompt to localStorage:', error);
  }
};

// Main Topics Management
export const getMainTopics = (): string[] => {
  try {
    const stored = localStorage.getItem(MAIN_TOPICS_KEY);
    return stored ? JSON.parse(stored) : ['Chromebook', 'Made by Google', 'Android'];
  } catch (error) {
    console.error('Error reading main topics from localStorage:', error);
    return ['Chromebook', 'Made by Google', 'Android'];
  }
};

export const saveMainTopics = (topics: string[]): void => {
  try {
    localStorage.setItem(MAIN_TOPICS_KEY, JSON.stringify(topics));
  } catch (error) {
    console.error('Error saving main topics to localStorage:', error);
  }
};

// Sub-topics Management
export const getSubTopicsConfig = (): SubTopicsConfig => {
  try {
    const stored = localStorage.getItem(SUB_TOPICS_KEY);
    return stored ? JSON.parse(stored) : {
      'Chromebook': ['Hardware & Design', 'ChromeOS Features', 'App Ecosystem'],
      'Made by Google': ['Pixel', 'Pixel watch and earbuds', 'AI features'],
      'Android': ['UI and customisation', 'Privacy and security', 'App Store & Play Services']
    };
  } catch (error) {
    console.error('Error reading sub-topics from localStorage:', error);
    return {
      'Chromebook': ['Hardware & Design', 'ChromeOS Features', 'App Ecosystem'],
      'Made by Google': ['Pixel', 'Pixel watch and earbuds', 'AI features'],
      'Android': ['UI and customisation', 'Privacy and security', 'App Store & Play Services']
    };
  }
};

export const saveSubTopicsConfig = (config: SubTopicsConfig): void => {
  try {
    localStorage.setItem(SUB_TOPICS_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Error saving sub-topics to localStorage:', error);
  }
};

// Quiz Generation Modes Management
export const getQuizGenerationModes = (): TopicQuizSettings => {
  try {
    const stored = localStorage.getItem(QUIZ_GENERATION_MODES_KEY);
    if (stored) {
      return JSON.parse(stored);
    } else {
      // Default all topics to AI generation
      const topics = getMainTopics();
      const defaultModes: TopicQuizSettings = {};
      topics.forEach(topic => {
        defaultModes[topic] = 'ai';
      });
      return defaultModes;
    }
  } catch (error) {
    console.error('Error reading quiz generation modes from localStorage:', error);
    const topics = getMainTopics();
    const defaultModes: TopicQuizSettings = {};
    topics.forEach(topic => {
      defaultModes[topic] = 'ai';
    });
    return defaultModes;
  }
};

export const saveQuizGenerationModes = (modes: TopicQuizSettings): void => {
  try {
    localStorage.setItem(QUIZ_GENERATION_MODES_KEY, JSON.stringify(modes));
  } catch (error) {
    console.error('Error saving quiz generation modes to localStorage:', error);
  }
};

// Custom Questions Management
export const getCustomQuestions = (): CustomQuestionsData => {
  try {
    const stored = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error reading custom questions from localStorage:', error);
    return {};
  }
};

export const saveCustomQuestions = (questions: CustomQuestionsData): void => {
  try {
    localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(questions));
  } catch (error) {
    console.error('Error saving custom questions to localStorage:', error);
  }
};

export const buildEnhancedPrompt = (topic: Topic, numberOfQuestions: number, subTopics: string[] = [], language: string = 'en'): string => {
  let basePrompt = '';
  let subTopicSentence = '';
  let questionDetails = '';
  let contentFocus = '';
  
  // Conditional logic based on the selected language
  if (language === 'fr') {
    basePrompt = `Créez un quiz qui permettra au personnel de vente au détail d'améliorer ses connaissances sur les arguments de vente uniques des produits. Le sujet est ${topic}.`;
    if (subTopics.length > 0) {
      subTopicSentence = ` Concentrez-vous sur les sous-thèmes suivants : ${subTopics.join(', ')}.`;
    }
    questionDetails = ` Le quiz doit contenir ${numberOfQuestions} questions. Chaque question doit avoir 4 choix de réponses (a, b, c, d). Aléatoirement, ces questions peuvent être à choix unique ou à choix multiples.`;
    contentFocus = ` Générez des questions qui testent les connaissances sur les arguments de vente uniques, les caractéristiques, les avantages et les avantages concurrentiels des produits ${topic}. Assurez-vous que les questions sont pratiques pour le personnel de vente au détail qui doit expliquer ces produits aux clients.`;
  } else { // Default to English
    basePrompt = `Create a quiz that will enable retail staff to increase their knowledge of product unique selling points. The topic is ${topic}.`;
    if (subTopics.length > 0) {
      subTopicSentence = ` Focus on the following sub-topics: ${subTopics.join(', ')}.`;
    }
    questionDetails = ` The quiz should have ${numberOfQuestions} questions. Each question should have 4 answer choices (a, b, c, d). Randomise whether these are multiple choice answers or not.`;
    contentFocus = ` Generate questions that test knowledge of unique selling points, features, benefits, and competitive advantages for ${topic} products. Make sure questions are practical for retail staff who need to explain these products to customers.`;
  }
  
  let fullPrompt = basePrompt + subTopicSentence + questionDetails + contentFocus;

  const customPrompt = getCustomPrompt(topic);
  if (customPrompt.trim()) {
    fullPrompt += ` ${customPrompt}`;
  }
  
  // This part is CRITICAL and MUST remain in English for the API to understand the desired output format
  fullPrompt += '\n\nReturn the response as a JSON array of question objects.';
  
  return fullPrompt;
};