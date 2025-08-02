import React, { useEffect, useState } from 'react';
import { Star, Trophy } from 'lucide-react';
import '../styles/borderAnimation.css';

interface LevelUpPopupProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  previousLevel: number;
}

const LevelUpPopup: React.FC<LevelUpPopupProps> = ({ 
  isOpen, 
  onClose, 
  newLevel, 
  previousLevel 
}) => {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowAnimation(true);
      // Auto-close after 4 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      setShowAnimation(false);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] max-w-md w-full animate-fadeIn">
        {/* Glowing Border Animation */}
        <div className="glowing-border-container">
          <div className="glowing-border-bar glowing-border-top"></div>
          <div className="glowing-border-bar glowing-border-right"></div>
          <div className="glowing-border-bar glowing-border-bottom"></div>
          <div className="glowing-border-bar glowing-border-left"></div>
        </div>
        
        {/* Content */}
        <div className="p-8 text-center space-y-6">
          {/* Level Up Icon */}
          <div className="relative">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-bounce">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
              <Star className="w-5 h-5 text-white" />
            </div>
          </div>

          {/* Level Up Text */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white tracking-wider">
              LEVEL UP!
            </h2>
            <p className="text-xl text-cyan-200">
              Level {previousLevel} → Level {newLevel}
            </p>
            <p className="text-cyan-300 text-sm">
              Congratulations! You've reached a new milestone.
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <p className="text-cyan-200 text-sm">Progress to next level:</p>
            <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-1000 ease-out"
                style={{ width: '0%' }}
              />
            </div>
            <p className="text-cyan-300 text-xs">0%</p>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-3 rounded-lg font-bold transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            CONTINUE
          </button>
        </div>
      </div>
    </div>
  );
};

export default LevelUpPopup; 