import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface QuizProgressIndicatorProps {
  currentQuestion: number;
  totalQuestions: number;
  className?: string;
}

const QuizProgressIndicator: React.FC<QuizProgressIndicatorProps> = ({ 
  currentQuestion, 
  totalQuestions, 
  className = '' 
}) => {
  const { t } = useLanguage();
  const progress = (currentQuestion / totalQuestions) * 100;

  return (
    <div className={`bg-white rounded-lg p-4 shadow-sm ${className}`}>
      {/* Question Counter */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-600">{t('Progress')}</span>
        <span className="text-sm font-bold text-gray-900">
          {currentQuestion} / {totalQuestions}
        </span>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {/* Question Dots */}
      <div className="flex justify-center space-x-2 mt-4">
        {Array.from({ length: totalQuestions }, (_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index < currentQuestion
                ? 'bg-blue-600 scale-110'
                : index === currentQuestion - 1
                ? 'bg-blue-400 scale-125 animate-pulse'
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default QuizProgressIndicator;