import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';
import { useLanguage } from '../contexts/LanguageContext';

const LoadingScreen: React.FC = () => {
  const { t } = useLanguage();
  const [animationData, setAnimationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadLottieAnimation = async () => {
      try {
        const response = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/ui-elements//Loading_Shapes.json');
        if (!response.ok) {
          throw new Error('Failed to load animation');
        }
        const data = await response.json();
        setAnimationData(data);
      } catch (error) {
        console.error('Error loading Lottie animation:', error);
        // Animation will fallback to the backup loading indicator
      } finally {
        setIsLoading(false);
      }
    };

    loadLottieAnimation();
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center z-50">
      <div className="text-center">
        {/* Lottie Animation Container */}
        <div className="relative w-32 h-32 mx-auto mb-16">
          {!isLoading && animationData ? (
            <Lottie
              animationData={animationData}
              loop={true}
              autoplay={true}
              style={{
                width: '400%',
                height: '400%',
                transform: 'translate(-37.5%, -37.5%)',
              }}
              className="drop-shadow-lg"
            />
          ) : (
            // Fallback animation while Lottie loads or if it fails
            <>
              {/* Outer Ring */}
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-pulse"></div>
              
              {/* Wave Rings */}
              <div className="absolute inset-2 border-4 border-blue-400 rounded-full animate-ping"></div>
              <div className="absolute inset-4 border-4 border-blue-500 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
              <div className="absolute inset-6 border-4 border-blue-600 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
              
              {/* Center Circle */}
              <div className="absolute inset-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                <div className="text-white text-2xl font-bold animate-bounce">G</div>
              </div>
            </>
          )}
        </div>
        
        {/* Loading Text */}
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Retail Staff Training')}</h2>
        <p className="text-gray-600 animate-pulse">{t('Loading your quiz platform...')}</p>
        
        {/* Progress Dots */}
        <div className="flex justify-center space-x-2 mt-6">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;