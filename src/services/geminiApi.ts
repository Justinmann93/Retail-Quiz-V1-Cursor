// Note: These error messages in service functions cannot be easily translated 
// as they don't have access to the React context. They would need to be handled 
// at the component level where the useLanguage hook is available.

import { QuizQuestion } from '../types';
import { buildEnhancedPrompt } from '../utils/adminStorage';

const GEMINI_API_KEY = 'AIzaSyDF0fKuX7m3Xv3ROyiTjlYeQkgrDkNuUgQ';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

interface GeminiResponse {
  candidates: {
    content: {
      parts: {
        text: string;
      }[];
    };
  }[];
}

interface GeminiQuestionFormat {
  question_text: string;
  question_type: 'single_select' | 'multi_select';
  options: {
    label: string;
    text: string;
    is_correct: boolean;
  }[];
  correct_answers_labels: string[];
}

export const generateQuizWithGemini = async (topic: string, numberOfQuestions: number, subTopics: string[] = [], language: string = 'en'): Promise<QuizQuestion[]> => {
  // Use the enhanced prompt that includes custom admin prompts and sub-topics
  const prompt = buildEnhancedPrompt(topic as any, numberOfQuestions, subTopics, language);

  const responseSchema = {
    type: "array",
    items: {
      type: "object",
      properties: {
        question_text: {
          type: "string",
          description: "The question text"
        },
        question_type: {
          type: "string",
          enum: ["single_select", "multi_select"],
          description: "Whether this is a single or multiple choice question"
        },
        options: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: {
                type: "string",
                enum: ["a", "b", "c", "d"],
                description: "The option label (a, b, c, or d)"
              },
              text: {
                type: "string",
                description: "The option text"
              },
              is_correct: {
                type: "boolean",
                description: "Whether this option is correct"
              }
            },
            required: ["label", "text", "is_correct"]
          },
          minItems: 4,
          maxItems: 4
        },
        correct_answers_labels: {
          type: "array",
          items: {
            type: "string",
            enum: ["a", "b", "c", "d"]
          },
          description: "Array of correct answer labels"
        }
      },
      required: ["question_text", "question_type", "options", "correct_answers_labels"]
    }
  };

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseSchema: responseSchema
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error Response:', errorText);
      throw new Error(`Gemini API request failed: ${response.status} ${response.statusText}`);
    }

    const data: GeminiResponse = await response.json();
    
    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No response from Gemini API');
    }

    const generatedText = data.candidates[0].content.parts[0].text;
    
    // With responseMimeType: "application/json", the response should be clean JSON
    let geminiQuestions: GeminiQuestionFormat[];
    
    try {
      geminiQuestions = JSON.parse(generatedText);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw response:', generatedText);
      throw new Error('Failed to parse Gemini response as JSON');
    }

    if (!Array.isArray(geminiQuestions) || geminiQuestions.length === 0) {
      throw new Error('Invalid response format from Gemini API');
    }

    // Convert to our QuizQuestion format (should already match, but ensure consistency)
    const quizQuestions: QuizQuestion[] = geminiQuestions.map((q) => ({
      topic,
      question_text: q.question_text,
      question_type: q.question_type,
      options: q.options,
      correct_answers_labels: q.correct_answers_labels
    }));

    // Validate that we have the requested number of questions
    if (quizQuestions.length < numberOfQuestions) {
      console.warn(`Requested ${numberOfQuestions} questions but only received ${quizQuestions.length}`);
    }

    return quizQuestions.slice(0, numberOfQuestions);

  } catch (error) {
    console.error('Error generating quiz with Gemini:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('API request failed')) {
        throw new Error('Unable to connect to Gemini API. Please check your internet connection and try again.');
      } else if (error.message.includes('parse')) {
        throw new Error('Received invalid response from Gemini API. Please try again.');
      } else {
        throw error;
      }
    }
    
    throw new Error('Failed to generate quiz questions. Please try again.');
  }
};