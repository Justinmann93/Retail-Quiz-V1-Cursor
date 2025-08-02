import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowLeft, ChevronDown } from 'lucide-react';
import Lottie from 'lottie-react';
import '../styles/gridAnimation.css';
import '../styles/borderAnimation.css';
import PageTransition from './PageTransition';
import HamburgerMenu from './HamburgerMenu';
import AdminLoginModal from './AdminLoginModal';
import { useLanguage } from '../contexts/LanguageContext';
import { getSubTopics } from '../utils/quiz';
import { getUserLevel } from '../utils/levelSystem';
import { Topic, QuizSettings } from '../types';

interface Character {
  id: string;
  name: string;
  title: string;
  animationUrl: string;
  thumbnailUrl: string;
}

const GameMenuPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [selectedCharacterIndex, setSelectedCharacterIndex] = useState(0);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showIntroModal, setShowIntroModal] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<'characterSelect' | 'missionTerminal' | 'quizConfig'>('characterSelect');
  const [selectedMissionOption, setSelectedMissionOption] = useState<number | null>(null);
  const [characterAnimations, setCharacterAnimations] = useState<any[]>([]);
  const [backgroundAnimation, setBackgroundAnimation] = useState<any>(null);
  const [transitionAnimation, setTransitionAnimation] = useState<any>(null);
  const [playTransition, setPlayTransition] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState<HTMLAudioElement | null>(null);
  const [hoverSound, setHoverSound] = useState<HTMLAudioElement | null>(null);
  const [selectSound, setSelectSound] = useState<HTMLAudioElement | null>(null);
  const [introModalSound, setIntroModalSound] = useState<HTMLAudioElement | null>(null);
  const [characterSelectSound, setCharacterSelectSound] = useState<HTMLAudioElement | null>(null);
  const [missionTerminalSound, setMissionTerminalSound] = useState<HTMLAudioElement | null>(null);
  const [quizConfigSound, setQuizConfigSound] = useState<HTMLAudioElement | null>(null);
  const [userLevel, setUserLevel] = useState(getUserLevel());

  // Refresh user level data when component mounts or when returning from quiz
  useEffect(() => {
    setUserLevel(getUserLevel());
  }, []);

  useEffect(() => {
  const audio = new Audio("https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Trivia_Quiz_VO.mp3");
  audio.volume = 0.4; // adjust as needed
  setQuizConfigSound(audio);
}, []);

  useEffect(() => {
  const audio = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Choose_your_mission.mp3');
  audio.volume = 0.4; // Adjust volume as you like
  setMissionTerminalSound(audio);
}, []);

  useEffect(() => {
  if (missionTerminalSound) {
    if (currentScreen === 'missionTerminal') {
      missionTerminalSound.currentTime = 0; // rewind to start
      missionTerminalSound.play().catch((e) => {
        console.warn('Mission Terminal sound play failed:', e);
      });
    } else {
      missionTerminalSound.pause();
      missionTerminalSound.currentTime = 0;
    }
  }
}, [currentScreen, missionTerminalSound]);

  useEffect(() => {
  if (quizConfigSound) {
    if (currentScreen === 'quizConfig') {
      quizConfigSound.currentTime = 0; // rewind so it always starts fresh
      quizConfigSound.play().catch((err) => {
        console.warn("Quiz Config VO blocked until user interacts:", err);
      });
    } else {
      quizConfigSound.pause();
      quizConfigSound.currentTime = 0;
    }
  }
}, [currentScreen, quizConfigSound]);

  // Load intro modal sound
  useEffect(() => {
    const audio = new Audio(
      "https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Greetings_Mission_Control.mp3"
    );
    audio.volume = 0.3;
    setIntroModalSound(audio);
  }, []);

  // Load character select sound
  useEffect(() => {
    const audio = new Audio(
      "https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Choose_Your_Commander.mp3"
    );
    audio.volume = 0.3;
    setCharacterSelectSound(audio);
  }, []);

  // Play intro modal sound when modal appears
  useEffect(() => {
    if (introModalSound && showIntroModal) {
      introModalSound.currentTime = 0;
      introModalSound.play().catch((err) => {
        console.warn("Intro modal sound play failed:", err);
      });
    } else if (introModalSound) {
      introModalSound.pause();
      introModalSound.currentTime = 0;
    }
  }, [introModalSound, showIntroModal]);

  // Play character select sound when entering character select screen
  useEffect(() => {
    if (characterSelectSound && currentScreen === 'characterSelect' && !showIntroModal) {
      characterSelectSound.currentTime = 0;
      characterSelectSound.play().catch((err) => {
        console.warn("Character select sound play failed:", err);
      });
    } else if (characterSelectSound) {
      characterSelectSound.pause();
      characterSelectSound.currentTime = 0;
    }
  }, [characterSelectSound, currentScreen, showIntroModal]);

  // Quiz configuration state (similar to HomePage)
  const [quizSettings, setQuizSettings] = useState<QuizSettings>({
    topic: 'Chromebook' as Topic,
    subTopics: [],
    numberOfQuestions: 5,
    timeLimit: 30
  });
  // Get userDetails from navigation state, fallback to empty values
  const userDetails = location.state?.userDetails || {
    name: '',
    storeName: '',
    storeLocation: ''
  };

  // Get configuration options
  const questionCounts = [5, 10, 15, 20];
  const timeLimits = [
    { value: 30, label: '30s' },
    { value: 45, label: '45s' },
    { value: 60, label: '60s' },
    { value: 0, label: 'No Time Limit' }
  ];

  // Get available sub-topics for the selected topic
  const availableSubTopics = getSubTopics(quizSettings.topic);

  // Grid animation state
  const ANIMATED_CELL_INDICES = [1, 5, 14, 18, 27, 31, 40, 44, 53, 57, 66, 70];
  const [fadingCellIndex, setFadingCellIndex] = useState<number | null>(null);
  const [animationQueue, setAnimationQueue] = useState<number[]>([]);
  const [isAnimationRunning, setIsAnimationRunning] = useState(false);
  const [activeAnimatedCell, setActiveAnimatedCell] = useState<number | null>(null);

  const characters: Character[] = [
    {
      id: 'chromebook',
      name: 'Chromebook',
      title: 'Chromebook',
      animationUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Chromebook%20Platform.json',
      thumbnailUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Chromebook%20Thumbnail.png'
    },
    {
      id: 'made-by-google',
      name: 'Made by Google',
      title: 'Made by Google',
      animationUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Made%20By%20Google%20Platform.json',
      thumbnailUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Made%20by%20Google%20Thumbnail.png'
    },
    {
      id: 'android',
      name: 'Android',
      title: 'Android',
      animationUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Android%20Platform.json',
      thumbnailUrl: 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Android%20Thumbnail.png'
    }
  ];

  // Load animations on component mount
  useEffect(() => {
    const loadAnimations = async () => {
      try {
        setIsLoading(true);
        
        // Load background animation
        const backgroundResponse = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Character%20Platform.json');
        if (backgroundResponse.ok) {
          const backgroundData = await backgroundResponse.json();
          setBackgroundAnimation(backgroundData);
        }

        // Load character animations
        const characterAnimationPromises = characters.map(async (character) => {
          try {
            const response = await fetch(character.animationUrl);
            if (response.ok) {
              return await response.json();
            }
            return null;
          } catch (error) {
            console.error(`Error loading animation for ${character.name}:`, error);
            return null;
          }
        });

        const loadedAnimations = await Promise.all(characterAnimationPromises);
        setCharacterAnimations(loadedAnimations);
        
        // Load transition animation
        const transitionResponse = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Character%20Platform%20Transition.json');
        if (transitionResponse.ok) {
          const transitionData = await transitionResponse.json();
          setTransitionAnimation(transitionData);
        }
      } catch (error) {
        console.error('Error loading animations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnimations();
  }, []);

  // Load sound effects and background music
  useEffect(() => {
    const loadSounds = () => {
      try {
        // Background music
        const bgMusic = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Music.mp3');
        bgMusic.loop = true;
        bgMusic.volume = 0.3; // Lower volume for background music
        setBackgroundMusic(bgMusic);

        // Hover sound effect
        const hover = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Answer_Hover.wav');
        hover.volume = 0.5;
        setHoverSound(hover);

        // Select sound effect
        const select = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Answer_Select.wav');
        select.volume = 0.6;
        setSelectSound(select);



        // Start background music
        bgMusic.play().catch(error => {
          console.log('Background music autoplay prevented:', error);
        });
      } catch (error) {
        console.error('Error loading sound effects:', error);
      }
    };

    loadSounds();

    // Cleanup function
    return () => {
      if (backgroundMusic) {
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
      }
    };
  }, []);

  // Clean up audio on component unmount
  useEffect(() => {
    return () => {
      // Clean up sound effects and background music
      if (backgroundMusic) {
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
      }
      if (hoverSound) {
        hoverSound.pause();
        hoverSound.currentTime = 0;
      }
      if (selectSound) {
        selectSound.pause();
        selectSound.currentTime = 0;
      }
      if (introModalSound) {
        introModalSound.pause();
        introModalSound.currentTime = 0;
      }
      if (characterSelectSound) {
        characterSelectSound.pause();
        characterSelectSound.currentTime = 0;
      }
    };
  }, [backgroundMusic, hoverSound, selectSound, introModalSound, characterSelectSound]);

  // Utility function to shuffle array
  const shuffleArray = (array: number[]): number[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Initialize animation queue on component mount
  useEffect(() => {
    setAnimationQueue(shuffleArray(ANIMATED_CELL_INDICES));
  }, []);

  // Manage animation sequence
  useEffect(() => {
    if (!isAnimationRunning && animationQueue.length > 0) {
      const nextCell = animationQueue[0];
      setActiveAnimatedCell(nextCell);
      setFadingCellIndex(null);
      setIsAnimationRunning(true);

      // Main animation duration is 2s (4 steps of 0.5s each)
      setTimeout(() => {
        // Start fade-out phase
        setActiveAnimatedCell(null);
        setFadingCellIndex(nextCell);
        
        // Fade-out duration is 1s
        setTimeout(() => {
          setFadingCellIndex(null);
          setIsAnimationRunning(false);
          
          // Remove the animated cell from queue
          const newQueue = animationQueue.slice(1);
          
          // Random delay between 1-3 seconds before next animation
          const randomDelay = Math.random() * 2000 + 1000; // 1000-3000ms
          
          setTimeout(() => {
            if (newQueue.length === 0) {
              // Reshuffle and restart the sequence
              setAnimationQueue(shuffleArray(ANIMATED_CELL_INDICES));
            } else {
              setAnimationQueue(newQueue);
            }
          }, randomDelay);
        }, 1000); // 1 second fade-out
      }, 2000); // Total animation duration
    }
  }, [isAnimationRunning, animationQueue]);

  // Update sub-topics when topic changes
  useEffect(() => {
    const subTopics = getSubTopics(quizSettings.topic);
    setQuizSettings(prev => ({
      ...prev,
      subTopics: subTopics
    }));
  }, [quizSettings.topic]);

  const playHoverSound = () => {
    if (hoverSound) {
      hoverSound.currentTime = 0;
      hoverSound.play().catch(error => {
        console.log('Hover sound play failed:', error);
      });
    }
  };

  const playSelectSound = () => {
    if (selectSound) {
      selectSound.currentTime = 0;
      selectSound.play().catch(error => {
        console.log('Select sound play failed:', error);
      });
    }
  };



  const handlePreviousCharacter = () => {
    playSelectSound();
    setPlayTransition(true);
    setSelectedCharacterIndex((prev) => 
      prev === 0 ? characters.length - 1 : prev - 1
    );
  };

  const handleNextCharacter = () => {
    playSelectSound();
    setPlayTransition(true);
    setSelectedCharacterIndex((prev) => 
      prev === characters.length - 1 ? 0 : prev + 1
    );
  };

  const handleThumbnailClick = (index: number) => {
    if (index !== selectedCharacterIndex) {
      playSelectSound();
      setPlayTransition(true);
    }
    setSelectedCharacterIndex(index);
  };

  const handleAdminLogin = () => {
    setShowAdminModal(false);
    navigate('/admin');
  };

  const handleIntroConfirm = () => {
    playSelectSound();
    setShowIntroModal(false);
  };

  const handleSelectClick = () => {
    playSelectSound();
    setCurrentScreen('missionTerminal');
  };

  const handleMissionSelect = (optionIndex: number) => {
    playSelectSound();
    setSelectedMissionOption(optionIndex);
    
    if (optionIndex === 0) { // Quiz Trivia option
      // Set the quiz topic based on selected character
      setQuizSettings(prev => ({
        ...prev,
        topic: selectedCharacter.title as Topic
      }));
      setCurrentScreen('quizConfig');
    }
  };

  const handleBackToMissionTerminal = () => {
    playSelectSound();
    setCurrentScreen('missionTerminal');
    setSelectedMissionOption(null);
  };

  const handleCloseMissionTerminal = () => {
    playSelectSound();
    setCurrentScreen('characterSelect');
    setSelectedMissionOption(null);
  };

  const handleStartQuiz = () => {
    playSelectSound();
    navigate('/quiz', { 
      state: { 
        settings: quizSettings, 
        userDetails
      } 
    });
  };

  const handleSubTopicToggle = (subTopic: string) => {
    playSelectSound();
    setQuizSettings(prev => ({
      ...prev,
      subTopics: prev.subTopics.includes(subTopic)
        ? prev.subTopics.filter(st => st !== subTopic)
        : [...prev.subTopics, subTopic]
    }));
  };

  const selectedCharacter = characters[selectedCharacterIndex];

  const getHeaderText = () => {
    switch (currentScreen) {
      case 'characterSelect':
        return t('Choose your commander');
      case 'missionTerminal':
        return t('Choose your mission');
      case 'quizConfig':
        return t('Choose your quiz settings');
      default:
        return t('Choose your commander');
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen relative overflow-hidden" style={{
        background: 'radial-gradient(ellipse at center, #031a3c 0%, #060726 40%, #000000 100%)'
      }}>
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 relative z-10">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Back Button */}
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 transform hover:scale-110"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>

              <div className="text-center flex-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('Mission Control')}
                </h1>
                <p className="text-gray-600 mt-1">
                  {getHeaderText()}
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
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 relative z-10">
          {/* Character Select Screen */}
          {currentScreen === 'characterSelect' && (
            <div className="animate-fadeIn flex flex-col items-center">
              {/* Character Name */}
              <div className="mb-8 flex justify-center">
                <div className="relative bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl px-6 py-3 border border-cyan-400/20 transition-all duration-500 ease-in-out">
                  {/* Glowing Border Animation */}
                  <div className="glowing-border-container">
                    <div className="glowing-border-bar glowing-border-top"></div>
                    <div className="glowing-border-bar glowing-border-right"></div>
                    <div className="glowing-border-bar glowing-border-bottom"></div>
                    <div className="glowing-border-bar glowing-border-left"></div>
                  </div>
                  
                  <h2 
                    key={selectedCharacter.name}
                    className="text-2xl font-bold text-white text-center tracking-wide animate-titleFade"
                  >
                    {selectedCharacter.name}
                  </h2>
                </div>
              </div>

              {/* Character Display Container */}
              <div className="relative flex items-center justify-center mb-8">
                {/* Left Arrow */}
                <button
                  onClick={handlePreviousCharacter}
                  onMouseEnter={playHoverSound}
                  className="absolute left-[-80px] z-20 p-4 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 rounded-full transition-all duration-300 transform hover:scale-110 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                  disabled={isLoading}
                >
                  <ChevronLeft className="w-8 h-8 text-cyan-400" />
                </button>

                {/* Character Animation Container */}
                <div className="relative w-96 h-96 flex items-center justify-center">
                  {/* Background Platform Animation */}
                  {backgroundAnimation && (
                    <div className="absolute inset-0 z-0 lottie-feather-bottom">
                      <Lottie
                        animationData={backgroundAnimation}
                        loop={true}
                        autoplay={true}
                        style={{
                          width: '100%',
                          height: '100%',
                        }}
                      />
                    </div>
                  )}

                  {/* Character Animation */}
                  {!isLoading && characterAnimations[selectedCharacterIndex] && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                      <Lottie
                        key={selectedCharacterIndex} // Force re-render when character changes
                        animationData={characterAnimations[selectedCharacterIndex]}
                        loop={true}
                        autoplay={true}
                        style={{
                          width: '100%',
                          height: '100%',
                        }}
                      />
                    </div>
                  )}

                  {/* Transition Animation - Top Layer */}
                  {playTransition && transitionAnimation && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center">
                      <Lottie
                        animationData={transitionAnimation}
                        loop={false}
                        autoplay={true}
                        style={{
                          width: '100%',
                          height: '100%',
                        }}
                        onComplete={() => setPlayTransition(false)}
                      />
                    </div>
                  )}

                  {/* Loading State */}
                  {isLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400"></div>
                    </div>
                  )}
                </div>

                {/* Right Arrow */}
                <button
                  onClick={handleNextCharacter}
                  onMouseEnter={playHoverSound}
                  className="absolute right-[-80px] z-20 p-4 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 rounded-full transition-all duration-300 transform hover:scale-110 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                  disabled={isLoading}
                >
                  <ChevronRight className="w-8 h-8 text-cyan-400" />
                </button>
              </div>

              {/* Level Progression Bar */}
              <div className="flex items-center justify-center space-x-4 mb-6 w-full max-w-2xl">
                <span className="text-cyan-300 font-medium">Lvl {userLevel.level}</span>
                <div 
                  className="flex-1 h-4 rounded-full border-2"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    borderColor: 'rgb(251, 191, 36)',
                    minWidth: '200px'
                  }}
                >
                  <div 
                    className="h-full rounded-full transition-all duration-500 animate-fuel-glow"
                    style={{ 
                      width: `${userLevel.progressPercentage}%`,
                      background: 'linear-gradient(to right, rgb(249, 115, 22), rgb(251, 191, 36))'
                    }}
                  />
                </div>
                <span className="text-cyan-300 font-bold">{userLevel.progressPercentage}%</span>
              </div>

              {/* Level Info */}
              <div className="text-center mb-6 text-cyan-300 text-sm">
                <p>Total Points: {userLevel.totalPoints}</p>
                <p>Points to Next Level: {userLevel.pointsNeededForNextLevel - userLevel.pointsInCurrentLevel}</p>
              </div>

              {/* Thumbnails */}
              <div className="flex space-x-4 mb-8">
                {characters.map((character, index) => (
                  <button
                    key={character.id}
                    onClick={() => handleThumbnailClick(index)}
                    onMouseEnter={playHoverSound}
                    className={`relative w-20 h-20 rounded-lg border-2 transition-all duration-300 transform hover:scale-105 ${
                      index === selectedCharacterIndex
                        ? 'border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)] bg-cyan-500/20'
                        : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'
                    }`}
                  >
                    <img
                      src={character.thumbnailUrl}
                      alt={character.name}
                      className={`w-full h-full object-cover rounded-md transition-all duration-300 ${
                        index === selectedCharacterIndex
                          ? 'opacity-100 brightness-110'
                          : 'opacity-60 grayscale hover:opacity-80 hover:grayscale-0'
                      }`}
                    />
                    
                    {/* Selection Indicator */}
                    {index === selectedCharacterIndex && (
                      <div className="absolute inset-0 rounded-md bg-cyan-400/20 border border-cyan-400/50 animate-pulse" />
                    )}
                  </button>
                ))}
              </div>

              {/* Select Button */}
              <button
                onClick={handleSelectClick}
                onMouseEnter={playHoverSound}
                className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-12 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.6)]"
                disabled={isLoading}
              >
                🚀 {t('SELECT')}
              </button>
            </div>
          )}

          {/* Mission Terminal Screen */}
          {currentScreen === 'missionTerminal' && (
            <div className="w-full max-w-4xl mx-4 animate-fadeIn">
              {/* Mission Terminal Box */}
              <div className="relative bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] flex flex-col max-h-[calc(100vh-120px)]">
                {/* Close Button */}
                <button
                  onClick={handleCloseMissionTerminal}
                  onMouseEnter={playHoverSound}
                  className="absolute top-4 right-4 z-10 w-12 h-12 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] flex items-center justify-center"
                >
                  <span className="text-cyan-400 text-xl font-bold">×</span>
                </button>

                {/* Header */}
                <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-b border-cyan-400/30 px-8 py-6">
                  <h2 className="text-3xl font-bold text-white text-center tracking-wider">
                    {t('MISSION TERMINAL')}
                  </h2>
                </div>

                {/* Mission Options */}
                <div className="p-8 space-y-4 flex-1 overflow-y-auto">
                  {/* Option 1 - Trivia Quiz */}
                  <div
                    onClick={() => handleMissionSelect(0)}
                    onMouseEnter={playHoverSound}
                    className={`flex flex-col md:flex-row items-start md:items-center p-4 rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                      selectedMissionOption === 0
                        ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                        : 'bg-white/5 border-white/20 hover:border-cyan-400/50 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-full h-auto md:w-32 md:h-20 rounded-lg overflow-hidden border border-cyan-400/30 flex-shrink-0 mb-4 md:mb-0">
                      <img
                        src="https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Image%201.jpg"
                        alt="Mission Option 1"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="ml-0 mt-4 md:ml-6 md:mt-0 flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{t('Trivia Quiz')}</h3>
                      <p className="text-cyan-200 text-sm leading-relaxed">
                        {t('Test your product knowledge in the ultimate challenge of Quiz Trivia. Tailor the quiz to your liking; set the number of questions, time limit, and focus areas.')}
                      </p>
                    </div>
                  </div>

                  {/* Option 2 */}
                  <div
                    onClick={() => handleMissionSelect(1)}
                    onMouseEnter={playHoverSound}
                    className={`flex flex-col md:flex-row items-start md:items-center p-4 rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                      selectedMissionOption === 1
                        ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                        : 'bg-white/5 border-white/20 hover:border-cyan-400/50 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-full h-auto md:w-32 md:h-20 rounded-lg overflow-hidden border border-cyan-400/30 flex-shrink-0 mb-4 md:mb-0">
                      <img
                        src="https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Image%202.png"
                        alt="Mission Option 2"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="ml-0 mt-4 md:ml-6 md:mt-0 flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{t('Guess the Feature')}</h3>
                      <p className="text-cyan-200 text-sm leading-relaxed">
                        {t('Think hangman but in space; for every wrong guess a new fire starts on the spaceship. You have 3 different life lines - but you can only pick one. So choose wisely!')}
                      </p>
                    </div>
                  </div>

                  {/* Option 3 */}
                  <div
                    onClick={() => handleMissionSelect(2)}
                    onMouseEnter={playHoverSound}
                    className={`flex flex-col md:flex-row items-start md:items-center p-4 rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                      selectedMissionOption === 2
                        ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                        : 'bg-white/5 border-white/20 hover:border-cyan-400/50 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-full h-auto md:w-32 md:h-20 rounded-lg overflow-hidden border border-cyan-400/30 flex-shrink-0 mb-4 md:mb-0">
                      <img
                        src="https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Image%203.jpg"
                        alt="Mission Option 3"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Content */}
                    <div className="ml-0 mt-4 md:ml-6 md:mt-0 flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{t('True or False')}</h3>
                      <p className="text-cyan-200 text-sm leading-relaxed">
                        {t('Challenge your colleagues in a game of True or False. Best out of 5 and the quickest correct answer wins.')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quiz Configuration Screen */}
          {currentScreen === 'quizConfig' && (
            <div className="w-full max-w-lg animate-fadeIn">
              <div className="relative bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] overflow-hidden p-8 transform transition-all duration-300">
                {/* Glowing Border Animation */}
                <div className="glowing-border-container">
                  <div className="glowing-border-bar glowing-border-top"></div>
                  <div className="glowing-border-bar glowing-border-right"></div>
                  <div className="glowing-border-bar glowing-border-bottom"></div>
                  <div className="glowing-border-bar glowing-border-left"></div>
                </div>
                
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-xl font-semibold text-white mb-2">
                      {t('Configure Your Quiz')}
                    </h2>
                    <p className="text-cyan-200">
                      {t('Set the number of questions, time limit, and focus areas for [Topic]', { Topic: quizSettings.topic })}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-cyan-200 mb-2">
                        {t('Number of Questions')}
                      </label>
                      <div className="relative">
                        <select
                          value={quizSettings.numberOfQuestions}
                          onChange={(e) => {
                            playSelectSound();
                            setQuizSettings({ ...quizSettings, numberOfQuestions: parseInt(e.target.value) });
                          }}
                          onMouseEnter={playHoverSound}
                          className="w-full px-4 py-3 pr-10 border border-white/20 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent appearance-none bg-white/5 text-white placeholder-cyan-300/70 transition-all duration-200 hover:border-cyan-400/50"
                        >
                          {questionCounts.map((count) => (
                            <option key={count} value={count}>
                              {t('[number] questions', { number: count })}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-cyan-200 mb-2">
                        {t('Time Limit per Question')}
                      </label>
                      <div className="relative">
                        <select
                          value={quizSettings.timeLimit}
                          onChange={(e) => {
                            playSelectSound();
                            setQuizSettings({ ...quizSettings, timeLimit: parseInt(e.target.value) });
                          }}
                          onMouseEnter={playHoverSound}
                          className="w-full px-4 py-3 pr-10 border border-white/20 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent appearance-none bg-white/5 text-white placeholder-cyan-300/70 transition-all duration-200 hover:border-cyan-400/50"
                        >
                          {timeLimits.map((limit) => (
                            <option key={limit.value} value={limit.value}>
                              {limit.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400 pointer-events-none" />
                      </div>
                    </div>

                    {/* Sub-topics Selection - Only show for topics that have sub-topics */}
                    {availableSubTopics.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-cyan-200 mb-3">
                          {t('Focus Areas (Select all that apply)')}
                        </label>
                        <div className="space-y-2">
                          {availableSubTopics.map((subTopic) => (
                            <label
                              key={subTopic}
                              onMouseEnter={playHoverSound}
                              className="flex items-center space-x-3 p-3 border border-white/20 rounded-lg hover:border-cyan-400/50 cursor-pointer transition-all duration-200 hover:bg-white/10"
                            >
                              <input
                                type="checkbox"
                                checked={quizSettings.subTopics.includes(subTopic)}
                                onChange={() => handleSubTopicToggle(subTopic)}
                                className="text-cyan-500 focus:ring-cyan-500 transition-all duration-200"
                              />
                              <span className="text-white font-medium">{subTopic}</span>
                            </label>
                          ))}
                        </div>
                        <p className="text-xs text-cyan-300 mt-2">
                          {t('Select the areas you want to focus on. All areas are selected by default.')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={handleBackToMissionTerminal}
                      onMouseEnter={playHoverSound}
                      className="flex items-center space-x-2 bg-gray-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-700 transition-all duration-200 transform hover:scale-105"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t('Back')}</span>
                    </button>
                    <button
                      onClick={handleStartQuiz}
                      onMouseEnter={playHoverSound}
                      className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 transform hover:scale-105"
                    >
                      {t("Let's Go!")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Animated Grid */}
          <div className="absolute inset-0 opacity-10 overflow-hidden">
            <div className="grid grid-cols-12 grid-rows-8 h-full w-full animated-grid">
              {Array.from({ length: 96 }).map((_, i) => (
                <div
                  key={i}
                  className={`grid-cell relative overflow-hidden ${ANIMATED_CELL_INDICES.includes(i) ? '' : 'border border-cyan-400/20'}`}
                  data-index={i}
                >
                  {/* Render animation only for the active cell */}
                  {activeAnimatedCell === i && (
                    <div className="grid-animation-container">
                      <div className="grid-animation-bar grid-animation-top"></div>
                      <div className="grid-animation-bar grid-animation-right"></div>
                      <div className="grid-animation-bar grid-animation-bottom"></div>
                      <div className="grid-animation-bar grid-animation-left"></div>
                    </div>
                  )}
                  {/* Fade-out animation for cells that are fading */}
                  {fadingCellIndex === i && (
                    <div className="grid-animation-container fading-out">
                      <div className="grid-animation-bar grid-animation-top"></div>
                      <div className="grid-animation-bar grid-animation-right"></div>
                      <div className="grid-animation-bar grid-animation-bottom"></div>
                      <div className="grid-animation-bar grid-animation-left"></div>
                    </div>
                  )}
                  {/* Static border for non-active animated cells */}
                  {ANIMATED_CELL_INDICES.includes(i) && activeAnimatedCell !== i && fadingCellIndex !== i && (
                    <div className="absolute inset-0 border border-cyan-400/20"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Level Progression Bar */}
          {/* Floating Particles */}
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 20 }, (_, i) => i).map((i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-cyan-400/30 rounded-full animate-float"
                style={{
                  left: `${(i * 7 + 13) % 100}%`,
                  top: `${(i * 11 + 23) % 100}%`,
                  animationDelay: `${(i * 0.3) % 5}s`,
                  animationDuration: `${3 + (i % 4)}s`
                }}
              />
            ))}
          </div>
        </div>

        {/* Admin Login Modal */}
        <AdminLoginModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          onLogin={handleAdminLogin}
        />

        {/* Intro Modal */}
        {showIntroModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={handleIntroConfirm}
            />
            
            {/* Modal Content */}
            <div className="relative bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] max-w-2xl w-full animate-fadeIn">
              {/* Glowing Border Animation */}
              <div className="glowing-border-container">
                <div className="glowing-border-bar glowing-border-top"></div>
                <div className="glowing-border-bar glowing-border-right"></div>
                <div className="glowing-border-bar glowing-border-bottom"></div>
                <div className="glowing-border-bar glowing-border-left"></div>
              </div>
              
              {/* Header */}
              <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-b border-cyan-400/30 px-8 py-6">
                <h2 className="text-3xl font-bold text-white text-center tracking-wider">
                  OBJECTIVE
                </h2>
              </div>

              {/* Content */}
              <div className="p-8 space-y-6">
                {/* Video Thumbnail */}
                <div className="w-full h-48 rounded-lg overflow-hidden border border-cyan-400/30">
                  <video
                    src="https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//IntroductionImage.mp4"
                    autoPlay
                    loop
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Text Content */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white text-center">
                    Greetings Mission Control
                  </h3>
                  <p className="text-cyan-200 text-sm leading-relaxed text-center">
                    Mission Control...we have a problem! Google Voyager has broken down leaving its crew stranded in uncharted space. Before we can restore power to modules on the ships computer, we need to answer a few security questions that only an expert Googler will know. Can you help get systems back online?
                  </p>
                </div>
              </div>

              {/* Confirm Button */}
              <div className="px-8 pb-8">
                <button
                  onClick={handleIntroConfirm}
                  onMouseEnter={playHoverSound}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white py-4 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.6)]"
                >
                  CONFIRM
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
              opacity: 0.3;
            }
            50% {
              transform: translateY(-20px) rotate(180deg);
              opacity: 0.8;
            }
          }
          
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          
          .lottie-feather-bottom {
            mask-image: linear-gradient(to bottom, black calc(100% - 14px), transparent 100%);
            -webkit-mask-image: linear-gradient(to bottom, black calc(100% - 14px), transparent 100%);
          }
          
          @keyframes titleFade {
            0% {
              opacity: 0;
              transform: translateY(-10px) scale(0.95);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          
          .animate-titleFade {
            animation: titleFade 0.6s ease-out;
          }
          
          @keyframes fuelGlow {
            0%, 100% { 
              box-shadow: 0 0 10px rgba(251,191,36,0.5);
            }
            50% { 
              box-shadow: 0 0 20px rgba(251,191,36,0.8), 0 0 30px rgba(249,115,22,0.4);
            }
          }
          
          .animate-fuel-glow {
            animation: fuelGlow 5s ease-in-out infinite;
          }
        `}</style>
      </div>
    </PageTransition>
  );
};

export default GameMenuPage;