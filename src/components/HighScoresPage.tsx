import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Medal, Award, ArrowLeft } from 'lucide-react';
import '../styles/gridAnimation.css';
import { getHighScoresByTopic, checkAndResetQuarterly } from '../utils/storage';
import { getMainTopics } from '../utils/adminStorage';
import { formatTime } from '../utils/quiz';
import { useLanguage } from '../contexts/LanguageContext';
import PageTransition from './PageTransition';
import Lottie from 'lottie-react';

const HighScoresPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [hasReset, setHasReset] = useState(false);
  const [highScores, setHighScores] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confettiData, setConfettiData] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [hoverSound, setHoverSound] = useState<HTMLAudioElement | null>(null);
  const [selectSound, setSelectSound] = useState<HTMLAudioElement | null>(null);

  // Grid animation state (copied from GameMenuPage)
  const ANIMATED_CELL_INDICES = [1, 5, 14, 18, 27, 31, 40, 44, 53, 57, 66, 70];
  const [fadingCellIndex, setFadingCellIndex] = useState<number | null>(null);
  const [animationQueue, setAnimationQueue] = useState<number[]>([]);
  const [isAnimationRunning, setIsAnimationRunning] = useState(false);
  const [activeAnimatedCell, setActiveAnimatedCell] = useState<number | null>(null);

  // Get topics from admin storage
  const topics = getMainTopics();

  // Utility function to shuffle array (copied from GameMenuPage)
  const shuffleArray = (array: number[]): number[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  useEffect(() => {
    // Set first topic as default if available
    if (topics.length > 0 && !selectedTopic) {
      setSelectedTopic(topics[0]);
    }
  }, [topics, selectedTopic]);

  useEffect(() => {
    const checkReset = async () => {
      const wasReset = await checkAndResetQuarterly();
      setHasReset(wasReset);
    };
    checkReset();
  }, []);

  useEffect(() => {
    const loadHighScores = async () => {
      if (selectedTopic) {
        setIsLoading(true);
        try {
          const scores = await getHighScoresByTopic(selectedTopic);
          setHighScores(scores);
        } catch (error) {
          console.error('Error loading high scores:', error);
          setHighScores([]);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadHighScores();
  }, [selectedTopic]);

  // Load confetti animation when component mounts
  useEffect(() => {
    // Load sound effects
    const loadSounds = () => {
      try {
        // Hover sound effect
        const hover = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Answer_Hover.wav');
        hover.volume = 0.5;
        setHoverSound(hover);

        // Select sound effect
        const select = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Answer_Select.wav');
        select.volume = 0.6;
        setSelectSound(select);
      } catch (error) {
        console.error('Error loading sound effects:', error);
      }
    };

    loadSounds();

    const loadConfettiAnimation = async () => {
      try {
        const response = await fetch('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/ui-elements/Confetti_high-scores.json');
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

    return () => {
      // Clean up high scores page sounds
      if (hoverSound) {
        hoverSound.pause();
        hoverSound.currentTime = 0;
      }
      if (selectSound) {
        selectSound.pause();
        selectSound.currentTime = 0;
      }
    };
 }, []);

  // Initialize animation queue on component mount (copied from GameMenuPage)
  useEffect(() => {
    setAnimationQueue(shuffleArray(ANIMATED_CELL_INDICES));
  }, []);

  // Manage animation sequence (copied from GameMenuPage)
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

  const handleBackClick = () => {
    if (location.state?.fromGameMenu) {
      navigate('/game-menu');
    } else {
      navigate('/');
    }
  };
  const getTrophyIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500 animate-bounce" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return null;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/20 to-yellow-400/20 border-yellow-400/50 shadow-[0_0_20px_rgba(251,191,36,0.3)] backdrop-blur-sm';
      case 2:
        return 'bg-gradient-to-r from-gray-400/20 to-gray-300/20 border-gray-400/50 shadow-[0_0_15px_rgba(156,163,175,0.3)] backdrop-blur-sm';
      case 3:
        return 'bg-gradient-to-r from-amber-600/20 to-amber-500/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)] backdrop-blur-sm';
      default:
        return 'bg-white/5 border-white/20 hover:bg-white/10 hover:border-cyan-400/30 backdrop-blur-sm';
    }
  };

  if (topics.length === 0) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('No Topics Available')}</h2>
            <p className="text-gray-600 mb-6">{t('Please contact an administrator to set up topics.')}</p>
            <button
              onClick={handleBackClick}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 transform hover:scale-105"
            >
              {t('Back to Home')}
            </button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen relative overflow-hidden" style={{
        background: 'radial-gradient(ellipse at center, #031a3c 0%, #060726 40%, #000000 100%)'
      }}>
        {/* Confetti Animation */}
        {showConfetti && confettiData && (
          <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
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

        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 relative z-10">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackClick}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 transform hover:scale-110"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{t('Mission Control Leaderboard')}</h1>
                <p className="text-gray-600">{t('Top Commanders this quarter')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reset Notification */}
        {hasReset && (
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/50 rounded-lg p-4 animate-slideDown backdrop-blur-sm">
              <p className="text-cyan-100 text-center font-medium">
                🎉 {t('New quarter, fresh start! High scores have been reset for all topics.')}
              </p>
            </div>
          </div>
        )}

        {/* Topic Selection */}
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="bg-gradient-to-r from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-xl border border-cyan-400/30 shadow-[0_0_20px_rgba(34,211,238,0.2)] p-2 inline-flex flex-wrap gap-2">
            {topics.map((topic) => (
              <button
                key={topic}
                onClick={() => {
                  playSelectSound();
                  setSelectedTopic(topic);
                }}
                onMouseEnter={playHoverSound}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 ${
                  selectedTopic === topic
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.4)] border border-cyan-400/50'
                    : 'text-cyan-200 hover:text-white hover:bg-white/10 border border-transparent hover:border-cyan-400/30'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* High Scores List */}
        <div className="max-w-4xl mx-auto px-4 pb-8">
          <div className="bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-b border-cyan-400/30 px-6 py-4">
              <h2 className="text-xl font-bold text-white">
                {selectedTopic} {t('Leaderboard')}
              </h2>
            </div>

            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto mb-4"></div>
                <p className="text-cyan-200">{t('Loading high scores...')}</p>
              </div>
            ) : highScores.length === 0 ? (
              <div className="p-8 text-center">
                <Trophy className="w-12 h-12 text-cyan-400/50 mx-auto mb-4 animate-pulse" />
                <p className="text-cyan-200 text-lg">{t('No scores yet for [Topic]', { Topic: selectedTopic })}</p>
                <p className="text-cyan-300/70 mt-2">{t('Be the first to take a quiz!')}</p>
              </div>
            ) : (
              <div className="divide-y divide-cyan-400/20">
                {highScores.map((entry, index) => (
                  <div
                    key={entry.id}
                    onMouseEnter={playHoverSound}
                    className={`p-6 ${getRankStyle(index + 1)} border-l-4 transition-all duration-200 hover:scale-102 cursor-pointer`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-white">
                            #{index + 1}
                          </span>
                          {getTrophyIcon(index + 1)}
                        </div>
                        
                        <div>
                          <h3 className="font-semibold text-lg text-white">
                            {entry.userName}
                          </h3>
                          <p className="text-cyan-200">
                            {entry.storeName} • {entry.storeLocation}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-bold text-white">
                          {entry.score}/{entry.totalQuestions}
                        </div>
                        <div className="text-sm text-cyan-200">
                          {formatTime(entry.timeTaken)}
                        </div>
                        <div className="text-xs text-cyan-300/70 mt-1">
                          {Math.round((entry.score / entry.totalQuestions) * 100)}% correct
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p className="text-cyan-300/70">Rankings are based on correct answers, then fastest completion time.</p>
            <p className="mt-1 text-cyan-300/70">{t('High scores reset every financial quarter.')}</p>
          </div>
        </div>

        {/* Background Effects (copied from GameMenuPage) */}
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
          
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .animate-slideDown {
            animation: slideDown 0.5s ease-out;
          }
          
          .hover\\:scale-102:hover {
            transform: scale(1.02);
          }
        `}</style>
      </div>
    </PageTransition>
  );
};

export default HighScoresPage;