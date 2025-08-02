import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { UserDetails } from '../types';
import LoadingScreen from './LoadingScreen';
import PageTransition from './PageTransition';
import HamburgerMenu from './HamburgerMenu';
import AdminLoginModal from './AdminLoginModal';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../contexts/LanguageContext';
import Lottie from 'lottie-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [currentStep, setCurrentStep] = useState<'welcome' | 'details'>('welcome');
  const [backgroundAnimationData, setBackgroundAnimationData] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const lottieRef = useRef<any>(null);
  const [userDetails, setUserDetails] = useState<UserDetails>({
    name: '',
    storeName: '',
    storeLocation: ''
  });

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initial loading animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Load background Lottie animation
  useEffect(() => {
    const loadBackgroundAnimation = async () => {
      try {
        const response = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//1920x1080_BG_All_Characters.json');
        if (response.ok) {
          const data = await response.json();
          setBackgroundAnimationData(data);
        }
      } catch (error) {
        console.error('Error loading background animation:', error);
      }
    };

    loadBackgroundAnimation();
  }, []);

  const handleGuestLogin = () => {
    setCurrentStep('details');
  };

  const handleGoToGameMenu = () => {
    navigate('/game-menu', { 
      state: { 
        userDetails
      } 
    });
  };

  const handleAdminLogin = () => {
    setShowAdminModal(false);
    navigate('/admin');
  };

  const handleLottieComplete = () => {
    // Manually restart the animation from the beginning to create a smoother loop
    if (lottieRef.current) {
      lottieRef.current.goToAndPlay(0, true);
    }
  };

  const isFormValid = userDetails.name && userDetails.storeName && userDetails.storeLocation;

  // Get the appropriate background image based on device type
  const getBackgroundImage = () => {
    return isMobile 
      ? "url('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//1080x1920_BG.jpg')"
      : "url('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//4K_BG.jpg')";
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <PageTransition>
      <div
        className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed flex flex-col relative"
        style={{
          backgroundImage: getBackgroundImage()
        }}
      >
        {/* Lottie Background Overlay */}
        {backgroundAnimationData && (
          <div className="fixed inset-0 z-0 pointer-events-none">
            <Lottie
              lottieRef={lottieRef}
              animationData={backgroundAnimationData}
              loop={false}
              autoplay={true}
              onComplete={handleLottieComplete}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
        )}

        {/* Header */}
       <div className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 relative z-10">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="text-center flex-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('Mission Control')}
</h1>
                <p className="text-gray-600 mt-1">
                  <span className="inline md:inline">{t("Help Google's astronauts get home")}</span>
                  <span className="block md:inline"> {t('— one quiz at a time')}</span>
                </p>
              </div>
              
              {/* Hamburger Menu */}
              <div className="absolute right-4">
                <HamburgerMenu onAdminLogin={() => setShowAdminModal(true)} />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center px-4 py-8 relative z-10">
          <div className="w-full max-w-lg">
            {/* Welcome Screen */}
            {currentStep === 'welcome' && (
              <div className="bg-white rounded-xl shadow-lg p-8 transform transition-all duration-300 hover:shadow-xl animate-slideUp">
                <div className="space-y-6 animate-fadeIn">
                  <div className="text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                      {t('Welcome Commander!')}
                    </h2>
                    <p className="text-gray-600 mb-8">
                      {t('Ready to embark on your training mission?')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <button
                      onClick={() => alert(t('Login functionality coming soon!'))}
                      className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
                    >
                      <LogIn className="w-5 h-5" />
                      <span>{t('Login')}</span>
                    </button>

                    <button
                      onClick={handleGuestLogin}
                      className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
                    >
                      <UserPlus className="w-5 h-5" />
                      <span>{t('Guest Login')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* User Details Form */}
            {currentStep === 'details' && (
              <div className="bg-white rounded-xl shadow-lg p-8 transform transition-all duration-300 hover:shadow-xl animate-slideUp">
                <div className="space-y-6 animate-fadeIn">
                  <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                      {t('Your Details')}
                    </h2>
                    <p className="text-gray-600">
                      {t('Tell us about yourself and your store')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('Your Name')}
                      </label>
                      <input
                        type="text"
                        value={userDetails.name}
                        onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                        placeholder={t('Enter your name')}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('Store Name')}
                      </label>
                      <input
                        type="text"
                        value={userDetails.storeName}
                        onChange={(e) => setUserDetails({ ...userDetails, storeName: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                        placeholder={t('Enter store name')}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('Store Location')}
                      </label>
                      <input
                        type="text"
                        value={userDetails.storeLocation}
                        onChange={(e) => setUserDetails({ ...userDetails, storeLocation: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                        placeholder={t('Enter store location')}
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleGoToGameMenu}
                    disabled={!isFormValid}
                    className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100"
                  >
                    {t("Let's Go!")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Language Selector */}
        <div className="fixed bottom-4 left-4 z-50">
          <LanguageSelector />
        </div>

        {/* Admin Login Modal */}
        <AdminLoginModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          onLogin={handleAdminLogin}
        />

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .animate-fadeIn {
            animation: fadeIn 0.4s ease-out;
          }
          
          .animate-slideUp {
            animation: slideUp 0.5s ease-out;
          }
          
          .animate-slideDown {
            animation: slideDown 0.5s ease-out;
          }
        `}</style>
      </div>
    </PageTransition>
  );
};

export default HomePage;