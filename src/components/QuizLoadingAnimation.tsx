import React from 'react';
import { Topic } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import '../styles/loadingAnimation.css';

interface QuizLoadingAnimationProps {
  topic: Topic;
}

const QuizLoadingAnimation: React.FC<QuizLoadingAnimationProps> = ({ topic }) => {
  const { t } = useLanguage();
  
  const getTopicIcon = () => {
    switch (topic) {
      case 'Chromebook': return '💻';
      case 'Made by Google': return '📱';
      case 'Android': return '🤖';
      default: return '📚';
    }
  };

  const getTopicColor = () => {
    switch (topic) {
      case 'Chromebook': return 'from-blue-500 to-blue-600';
      case 'Made by Google': return 'from-red-500 to-pink-600';
      case 'Android': return 'from-green-500 to-emerald-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        {/* Animated Icon */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className={`absolute inset-0 bg-gradient-to-br ${getTopicColor()} rounded-full animate-pulse`}></div>
          <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
            <span className="text-3xl animate-bounce">{getTopicIcon()}</span>
          </div>
        </div>
        
        {/* Loading Text */}
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Preparing Your Quiz')}</h2>
        <p className="text-gray-600 mb-6">{t('Generating [Topic] questions...', { Topic: topic })}</p>
        
        {/* Progress Bar */}
        <div className="w-64 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
          <div className={`h-full bg-gradient-to-r ${getTopicColor()} rounded-full animate-pulse`} 
               style={{ width: '100%', animation: 'loading 2s ease-in-out infinite' }}></div>
        </div>
      </div>
    </div>
  );
};

export default QuizLoadingAnimation;