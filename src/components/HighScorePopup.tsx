import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trophy } from 'lucide-react';
import Lottie from 'lottie-react';
import { useLanguage } from '../contexts/LanguageContext';
import '../styles/highScorePopup.css';

interface HighScorePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const HighScorePopup: React.FC<HighScorePopupProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [confettiData, setConfettiData] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const loadConfettiAnimation = async () => {
        try {
          const response = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/ui-elements/Confetti.json');
          if (response.ok) {
            const data = await response.json();
            setConfettiData(data);
            setShowConfetti(true);
          }
        } catch (error) {
          console.error('Error loading confetti animation:', error);
        }
      };

      loadConfettiAnimation();
    }
  }, [isOpen]);

  const handleHighScoresClick = () => {
    onClose();
    navigate('/high-scores', { state: { fromGameMenu: true } });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Confetti Animation */}
      {showConfetti && confettiData && (
        <div className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center">
          <Lottie
            animationData={confettiData}
            loop={false}
            autoplay={true}
            style={{
              width: '200%',
              height: '200%',
            }}
            onComplete={() => setShowConfetti(false)}
          />
        </div>
      )}

      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-50 flex items-center justify-center animate-fadeIn">
        <div 
          className="absolute inset-0"
          onClick={onClose}
        />
        
        {/* Modal Content */}
        <div className="relative bg-gradient-to-br from-blue-900/95 to-purple-900/95 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.4)] p-8 w-full max-w-md mx-4 animate-slideUp">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-all duration-200 transform hover:scale-110"
          >
            <X className="w-5 h-5 text-cyan-400" />
          </button>

          {/* Content */}
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-8 h-8 text-white animate-bounce" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-2">{t('Congratulations Commander!')}</h2>
            <p className="text-cyan-200 mb-8">{t("You've achieved a high score ranking!")}</p>

            <button
              onClick={handleHighScoresClick}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-3 px-6 rounded-full font-bold border-2 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-all duration-300 transform hover:scale-105"
            >
              🏆 {t('View High Scores')}
            </button>
          </div>
        </div>
      </div>

    </>
  );
};

export default HighScorePopup;