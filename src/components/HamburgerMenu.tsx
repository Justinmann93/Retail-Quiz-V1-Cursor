import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Menu, X, Home, Trophy } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HamburgerMenuProps {
  onAdminLogin: () => void;
}

const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ onAdminLogin }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleAdminLogin = () => {
    setIsOpen(false);
    onAdminLogin();
  };

  const handleHomeClick = () => {
    setIsOpen(false);
    navigate('/');
  };

  const handleHighScoresClick = () => {
    setIsOpen(false);
    navigate('/high-scores', { state: { fromGameMenu: true } });
  };
  return (
  <div className="relative z-[9999]">
      {/* Hamburger Button */}
      <button
        onClick={toggleMenu}
        className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 transform hover:scale-110"
        aria-label={t('Menu')}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-gray-600" />
        ) : (
          <Menu className="w-6 h-6 text-gray-600" />
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        createPortal(
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-[9998]"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Menu Content */}
            <div 
              className="fixed right-4 top-16 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-[9999] pointer-events-auto"
              style={{
                animation: 'slideDown 0.2s ease-out'
              }}
            >
              <div className="py-2">
                <button
                  onClick={handleHomeClick}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-all duration-200 flex items-center space-x-2"
                >
                  <Home className="w-4 h-4" />
                  <span>{t('Home')}</span>
                </button>
                <button
                  onClick={handleHighScoresClick}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-all duration-200 flex items-center space-x-2"
                >
                  <Trophy className="w-4 h-4" />
                  <span>{t('High Scores')}</span>
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-all duration-200 flex items-center space-x-2"
                >
                  <span className="w-4 h-4" /> {/* Placeholder for consistent flex behavior */}
                  <span>{t('Admin Login')}</span>
                </button>
              </div>
            </div>
          </>,
          document.body
        )
      )}

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default HamburgerMenu;