import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, Volume2, Satellite, Target, ArrowLeft } from 'lucide-react';
import Lottie from 'lottie-react';
import '../styles/borderAnimation.css';
import { QuizQuestion, QuizSettings, UserDetails, QuizState } from '../types';
import { generateQuiz, calculateScore, formatTime, getTopicTheme } from '../utils/quiz';
import { saveHighScore, generateQuizId, getHighScoresByTopic } from '../utils/storage';
import { addPoints, getUserLevel } from '../utils/levelSystem';
import { textToSpeech } from '../services/elevenLabs';
import { useLanguage } from '../contexts/LanguageContext';
import QuizLoadingAnimation from './QuizLoadingAnimation';
import PageTransition from './PageTransition';
import HighScorePopup from './HighScorePopup';
import LevelUpPopup from './LevelUpPopup';
import HamburgerMenu from './HamburgerMenu';
import AdminLoginModal from './AdminLoginModal';

const QuizPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, currentLanguage } = useLanguage();
  const { settings, userDetails } = location.state as { 
    settings: QuizSettings; 
    userDetails: UserDetails;
  };

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    userAnswers: {},
    startTime: Date.now(),
    score: 0,
    isComplete: false
  });
  const [timeLeft, setTimeLeft] = useState(settings.timeLimit);
  const [currentAnswers, setCurrentAnswers] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [showHighScorePopup, setShowHighScorePopup] = useState(false);
  const [showLevelUpPopup, setShowLevelUpPopup] = useState(false);
  const [levelUpData, setLevelUpData] = useState({ previousLevel: 1, newLevel: 1 });
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [animationData, setAnimationData] = useState(null);
  const [backgroundMusic, setBackgroundMusic] = useState<HTMLAudioElement | null>(null);
  const [hoverSound, setHoverSound] = useState<HTMLAudioElement | null>(null);
  const [selectSound, setSelectSound] = useState<HTMLAudioElement | null>(null);
  const [transmitSound, setTransmitSound] = useState<HTMLAudioElement | null>(null);
  const [endQuizSound, setEndQuizSound] = useState<HTMLAudioElement | null>(null);

  const theme = getTopicTheme(settings.topic);
  const currentQuestion = questions[quizState.currentQuestionIndex];
  const isLastQuestion = quizState.currentQuestionIndex === questions.length - 1;

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setIsLoadingQuiz(true);
        setLoadingError(null);
        
        // Add a minimum loading time for better UX
        const [generatedQuestions] = await Promise.all([
          generateQuiz(settings.topic, settings.numberOfQuestions, settings.subTopics, true, currentLanguage),
          new Promise(resolve => setTimeout(resolve, 2000)) // Minimum 2 second loading
        ]);
        
        if (generatedQuestions.length === 0) {
          throw new Error(t('Failed to generate quiz questions. Please try again.'));
        }
        
        setQuestions(generatedQuestions);
      } catch (error) {
        console.error('Error loading quiz:', error);
        setLoadingError(error instanceof Error ? error.message : t('Sorry, we couldn\'t create a quiz right now. Please try again later.'));
      } finally {
        setIsLoadingQuiz(false);
      }
    };
    
    loadQuiz();
  }, [settings]);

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

        // Transmit sound effect
        const transmit = new Audio('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//Transmit_Answer.mp3');
        transmit.volume = 0.7;
        setTransmitSound(transmit);

        // End of quiz sound
const end = new Audio("https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/sfx//End%20of%20quiz%20vo.mp3");
end.volume = 0.8; // adjust to taste
setEndQuizSound(end);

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

  // ✅ Separate effect — plays VO when quiz is complete
useEffect(() => {
  if (quizState.isComplete && endQuizSound) {
    endQuizSound.currentTime = 0;
    endQuizSound.play().catch(err => {
      console.warn("End of quiz sound blocked until user interacts:", err);
    });
  }
}, [quizState.isComplete, endQuizSound]);
  
  // Load topic-specific animation
  useEffect(() => {
    const loadAnimation = async () => {
      try {
        // Choose animation based on topic
        let animationUrl;
        if (settings.topic === 'Made by Google') {
          animationUrl = 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//MBG_Small_Quiz.json';
        } else if (settings.topic === 'Chromebook') {
          animationUrl = 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Chromebook_Small_Quiz.json';
        } else {
          animationUrl = 'https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Droid_Small_Quiz.json';
        }
        
        const response = await fetch(animationUrl);
        if (response.ok) {
          const data = await response.json();
          setAnimationData(data);
        }
      } catch (error) {
        console.error('Error loading animation:', error);
      }
    };

    loadAnimation();
  }, [settings.topic]);

  useEffect(() => {
    if (settings.timeLimit === 0 || quizState.isComplete) return;

    setTimeLeft(settings.timeLimit);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizState.currentQuestionIndex, quizState.isComplete]);

  // Clean up audio player on component unmount
  useEffect(() => {
    return () => {
      // Clean up TTS audio
      if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        setAudioPlayer(null);
      }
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
      if (transmitSound) {
        transmitSound.pause();
        transmitSound.currentTime = 0;
      }
    };
  }, [audioPlayer, backgroundMusic, hoverSound, selectSound, transmitSound]);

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

  const playTransmitSound = () => {
    if (transmitSound) {
      transmitSound.currentTime = 0;
      transmitSound.play().catch(error => {
        console.log('Transmit sound play failed:', error);
      });
    }
  };

  const handleListen = async (text: string) => {
    if (isSpeaking) {
      // If already speaking, stop the current audio
      if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
      }
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
    }

    try {
      const audioBlob = await textToSpeech(text);
      const audioUrl = URL.createObjectURL(audioBlob);
      const newAudio = new Audio(audioUrl);

      newAudio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl); // Clean up the object URL
      };
      newAudio.onerror = (e) => {
        console.error('Audio playback error:', e);
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
        alert(t('Failed to play audio.'));
      };

      setAudioPlayer(newAudio);
      await newAudio.play();
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsSpeaking(false);
      alert(t('Could not generate speech for this question.'));
    }
  };

  const handleTimeOut = () => {
    // Auto-submit with current answers when time runs out
    handleSubmitAnswer();
  };

  const handleAnswerChange = (optionLabel: string) => {
    if (!currentQuestion) return;

    // Play select sound when answer is selected
    playSelectSound();

    if (currentQuestion.question_type === 'single_select') {
      setCurrentAnswers([optionLabel]);
    } else {
      setCurrentAnswers((prev) => 
        prev.includes(optionLabel)
          ? prev.filter(answer => answer !== optionLabel)
          : [...prev, optionLabel]
      );
    }
  };

  const handleSubmitAnswer = async () => {
    // Play transmit sound when answer is submitted
    playTransmitSound();

    const newAnswers = {
      ...quizState.userAnswers,
      [quizState.currentQuestionIndex]: currentAnswers
    };

    if (isLastQuestion) {
      // End quiz - only save score when quiz is completed normally
      const endTime = Date.now();
      const score = calculateScore(questions, newAnswers);
      const totalTime = Math.floor((endTime - quizState.startTime) / 1000);

      // Award points for correct answers (1 point per correct answer)
      if (score > 0) {
        const previousLevel = getUserLevel().level;
        const newUserLevel = addPoints(score);
        
        // Check if user leveled up
        if (newUserLevel.level > previousLevel) {
          setLevelUpData({
            previousLevel,
            newLevel: newUserLevel.level
          });
          setShowLevelUpPopup(true);
        }
      }

      // Save high score only when quiz is completed
      const highScoreEntry = {
        id: generateQuizId(),
        topic: settings.topic,
        userName: userDetails.name,
        storeName: userDetails.storeName,
        storeLocation: userDetails.storeLocation,
        score,
        totalQuestions: questions.length,
        timeTaken: totalTime,
        timestamp: Date.now()
      };
      await saveHighScore(highScoreEntry);

      // Check if this is a high score (top 10)
      try {
        const currentHighScores = await getHighScoresByTopic(settings.topic);
        const isHighScore = currentHighScores.length < 10 || 
          currentHighScores.some(entry => entry.id === highScoreEntry.id);
        
        if (isHighScore) {
          setShowHighScorePopup(true);
        }
      } catch (error) {
        console.error('Error checking high scores:', error);
      }

      setQuizState({
        ...quizState,
        userAnswers: newAnswers,
        endTime,
        score,
        isComplete: true
      });
    } else {
      // Next question
      setQuizState({
        ...quizState,
        currentQuestionIndex: quizState.currentQuestionIndex + 1,
        userAnswers: newAnswers
      });
      setCurrentAnswers([]);
    }
  };

  const handleReturnHome = () => {
    playSelectSound();
    navigate('/game-menu');
  };

  const handleRetryQuiz = () => {
    playSelectSound();
    navigate('/game-menu');
  };

  const handleBackToGameMenu = () => {
    playSelectSound();
    navigate('/game-menu');
  };
  const handleAdminLogin = () => {
    setShowAdminModal(false);
    navigate('/admin');
  };

  const getObjectiveText = () => {
    switch (settings.topic) {
      case 'Chromebook':
        return t('Objective: Assess [Topic] Systems', { Topic: 'Chromebook' });
      case 'Android':
        return t('Objective: Assess [Topic] Systems', { Topic: 'Android' });
      case 'Made by Google':
        return t('Objective: Assess [Topic] Systems', { Topic: 'Made by Google' });
      default:
        return t('Objective: Assess [Topic] Systems', { Topic: settings.topic });
    }
  };

  const getProgressPercentage = () => {
    return Math.round(((quizState.currentQuestionIndex + 1) / questions.length) * 100);
  };

  if (isLoadingQuiz) {
    return <QuizLoadingAnimation topic={settings.topic} />;
  }

  if (loadingError) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center p-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('Quiz Generation Failed')}</h2>
            <p className="text-gray-600 mb-6">{loadingError}</p>
            <div className="space-y-3">
              <button
                onClick={handleRetryQuiz}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 transform hover:scale-105"
              >
                {t('Try Again')}
              </button>
              <button
                onClick={handleReturnHome}
                className="w-full bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-all duration-200 transform hover:scale-105"
              >
                {t('Back to Game Menu')}
              </button>
            </div>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('Loading quiz...')}</p>
        </div>
      </div>
    );
  }

  if (quizState.isComplete) {
    return (
      <PageTransition>
        <div 
          className="min-h-screen bg-cover bg-center bg-no-repeat relative"
          style={{
            backgroundImage: "url('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Space_Background_4K_50.jpg')"
          }}
        >
          {/* Background Fade Overlay */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-blue-950 to-transparent z-0 pointer-events-none" />
          
          {/* Header */}
          <div className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 relative z-10">
            <div className="max-w-6xl mx-auto px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="text-center flex-1">
                  <h1 className="text-2xl font-bold text-gray-900">
                    Mission Control
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Help Google's astronauts get home — one quiz at a time
                  </p>
                </div>
                
                {/* Hamburger Menu */}
                <div className="absolute right-4">
                  <HamburgerMenu onAdminLogin={() => setShowAdminModal(true)} />
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              <CheckCircle className="w-16 h-16 text-cyan-400 mx-auto mb-4 animate-bounce" />
              <h1 className="text-3xl font-bold text-white mb-2">{t('Mission Complete!')}</h1>
              <p className="text-xl text-cyan-200">
                {t('You scored [score] out of [totalQuestions] questions correct', { 
                  score: quizState.score, 
                  totalQuestions: questions.length 
                })}
              </p>
              <p className="text-lg text-cyan-300 mt-2">
                {t('Total time:')} {formatTime(Math.floor((quizState.endTime! - quizState.startTime) / 1000))}
              </p>
            </div>

            {/* Results Review */}
            <div className="bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur-md rounded-2xl border-2 border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.3)] p-6 mb-8">
              <h2 className="text-xl font-semibold text-white mb-6">{t('Review Your Answers')}</h2>
              <div className="space-y-6">
                {questions.map((question, index) => {
                  const userAnswer = quizState.userAnswers[index] || [];
                  const isCorrect = userAnswer.length === question.correct_answers_labels.length && 
                                   userAnswer.every(answer => question.correct_answers_labels.includes(answer));

                  return (
                    <div 
                      key={index} 
                      onMouseEnter={playHoverSound}
                      className={`border rounded-xl p-4 transition-all duration-200 hover:scale-[1.02] cursor-pointer ${
                        isCorrect 
                          ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]' 
                          : 'border-red-400/50 bg-gradient-to-r from-red-500/20 to-pink-500/20 hover:border-red-400 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-medium text-white flex-1">
                          {index + 1}. {question.question_text}
                        </h3>
                        <div className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                          isCorrect 
                            ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50' 
                            : 'bg-red-500/30 text-red-100 border border-red-400/50'
                        }`}>
                          {isCorrect ? t('Correct') : t('Incorrect')}
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <p className="text-cyan-200">
                          <span className="font-medium text-white">{t('Your answer:')}</span> {
                            userAnswer.length > 0 
                              ? userAnswer.map(label => {
                                  const option = question.options.find(opt => opt.label === label);
                                  return option ? `${label}. ${option.text}` : label;
                                }).join(', ')
                              : t('No answer')
                          }
                        </p>
                        <p className="text-cyan-200">
                          <span className="font-medium text-white">{t('Correct answer:')}</span> {
                            question.correct_answers_labels.map(label => {
                              const option = question.options.find(opt => opt.label === label);
                              return option ? `${label}. ${option.text}` : label;
                            }).join(', ')
                          }
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Return Button */}
            <div className="text-center">
              <button
                onClick={handleReturnHome}
                onMouseEnter={playHoverSound}
                className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-12 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.6)]"
              >
                🚀 {t('Take me back!')}
              </button>
            </div>
          </div>

          {/* Admin Login Modal */}
          <AdminLoginModal
            isOpen={showAdminModal}
            onClose={() => setShowAdminModal(false)}
            onLogin={handleAdminLogin}
          />

          {/* High Score Popup */}
          <HighScorePopup
            isOpen={showHighScorePopup}
            onClose={() => setShowHighScorePopup(false)}
          />

          {/* Level Up Popup */}
          <LevelUpPopup
            isOpen={showLevelUpPopup}
            onClose={() => setShowLevelUpPopup(false)}
            newLevel={levelUpData.newLevel}
            previousLevel={levelUpData.previousLevel}
          />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat relative"
        style={{
          backgroundImage: "url('https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/backgrounds//Space_Background_4K_50.jpg')"
        }}
      >
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 relative z-10">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Back Button - Only show when quiz is not complete */}
              {!quizState.isComplete && (
                <button
                  onClick={handleBackToGameMenu}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 transform hover:scale-110"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
              )}

              <div className="text-center flex-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('Mission Control')}
                </h1>
                <p className="text-gray-600 mt-1">
                  {t("Help Google's astronauts get home")} {t('— one quiz at a time')}
                </p>
              </div>
              
              {/* Hamburger Menu */}
              <div className="absolute right-4">
                <HamburgerMenu onAdminLogin={() => setShowAdminModal(true)} />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header Section with Left Alignment */}
          <div className="mb-8 space-y-4">
            {/* Mission Control Header with Timer */}
            <div className="bg-black/30 backdrop-blur-sm border border-cyan-400/40 rounded-xl px-6 py-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Satellite className="w-6 h-6 text-cyan-400" />
                  <h1 className="text-2xl font-bold text-white">
                    {t('Mission Control: Data Stream [current] of [total]', {
                      current: quizState.currentQuestionIndex + 1,
                      total: questions.length
                    })}
                  </h1>
                </div>
                
                {/* Timer - Inline with Mission Control */}
                {settings.timeLimit > 0 && (
                  <div className="bg-black/40 backdrop-blur-sm border border-cyan-400/30 rounded-lg px-4 py-2 flex items-center space-x-2 ml-6">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    <span className={`text-lg font-mono transition-all duration-200 ${
                      timeLeft <= 10 ? 'text-red-400 animate-pulse scale-110' : 'text-white'
                    }`}>
                      {formatTime(timeLeft)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Objective Header */}
            <div className="bg-black/20 backdrop-blur-sm border border-cyan-400/30 rounded-xl px-6 py-3 shadow-[inset_0_0_15px_rgba(34,211,238,0.2)] w-fit">
              <div className="flex items-center space-x-3">
                <Target className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg text-blue-300 font-medium">{getObjectiveText()}</h2>
                                  <button
                    onClick={() => handleListen(currentQuestion.question_text)}
                    className={`p-2 rounded-full transition-all duration-200 ${
                      isSpeaking 
                        ? 'bg-cyan-500 text-white animate-pulse shadow-[0_0_20px_rgba(34,211,238,0.5)]' 
                        : 'bg-white/10 text-cyan-400 hover:bg-white/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                    }`}
                    aria-label={t('Listen to question')}
                    title={isSpeaking ? t('Stop audio') : t('Listen to question')}
                  >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Section */}
          <div className="relative bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl p-6 mb-8 border border-cyan-400/20">
            {/* Glowing Border Animation */}
            <div className="glowing-border-container">
              <div className="glowing-border-bar glowing-border-top"></div>
              <div className="glowing-border-bar glowing-border-right"></div>
              <div className="glowing-border-bar glowing-border-bottom"></div>
              <div className="glowing-border-bar glowing-border-left"></div>
            </div>
            
            {/* Topic Animation - Overlapping top right edge */}
            {animationData && (
              <div className="absolute -top-8 -right-8 z-50 w-[17.5%] max-w-[120px]">
                <Lottie
                  animationData={animationData}
                  loop={true}
                  autoplay={true}
                  style={{
                    width: '100%',
                    height: 'auto',
                  }}
                />
              </div>
            )}
            
            <div className="flex items-start justify-between mb-6">
              <h3 className="text-xl font-semibold text-white leading-relaxed flex-1" style={{ wordBreak: 'break-word', hyphens: 'auto' }}>
                {currentQuestion.question_text.match(/.{1,28}(\s|$)/g)?.join('\n') || currentQuestion.question_text}
              </h3>
            </div>

            <p className="text-cyan-200 text-sm mb-6">
              {currentQuestion.question_type === 'multi_select' 
                ? t('Select all correct answers:') 
                : t('Select the correct answer:')
              }
            </p>

            {/* Answer Options */}
            <div className="space-y-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = currentAnswers.includes(option.label);
                return (
                  <label
                    key={option.label}
                    onMouseEnter={playHoverSound}
                    className={`block p-4 rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                        : 'bg-white/5 border-white/20 hover:border-cyan-400/50 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    }`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start space-x-4">
                      {currentQuestion.question_type === 'single_select' ? (
                        <input
                          type="radio"
                          name="answer"
                          value={option.label}
                          checked={isSelected}
                          onChange={() => handleAnswerChange(option.label)}
                          className="mt-1 w-5 h-5 text-cyan-500 bg-transparent border-2 border-cyan-400 focus:ring-cyan-500 focus:ring-2"
                        />
                      ) : (
                        <input
                          type="checkbox"
                          value={option.label}
                          checked={isSelected}
                          onChange={() => handleAnswerChange(option.label)}
                          className="mt-1 w-5 h-5 text-cyan-500 bg-transparent border-2 border-cyan-400 rounded focus:ring-cyan-500 focus:ring-2"
                        />
                      )}
                      <div className="flex-1">
                        <span className="font-bold text-cyan-300 text-lg mr-3">{option.label}.</span>
                        <span className="text-white text-lg">{option.text}</span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Transmit Answer Button */}
          <div className="text-center mb-6">
            <button
              onClick={handleSubmitAnswer}
              onMouseEnter={playHoverSound}
              className="relative bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-12 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] hover:shadow-[0_0_30px_rgba(249,115,22,0.6)]"
            >
              🔧 {t('Transmit Answer')}
            </button>
          </div>

          {/* Progress Bar (Fuel) */}
          <div className="flex items-center justify-center space-x-4">
            <span className="text-cyan-300 font-medium">{t('Fuel:')}</span>
            <div className="flex-1 max-w-md bg-black/30 rounded-full h-3 border border-cyan-400/30">
              <div 
                className="h-full bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full transition-all duration-500 animate-fuel-glow"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
            <span className="text-cyan-300 font-bold">{getProgressPercentage()}%</span>
          </div>
        </div>

        {/* Admin Login Modal */}
        <AdminLoginModal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          onLogin={handleAdminLogin}
        />

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes fuelGlow {
            0%, 100% { 
              box-shadow: 0 0 10px rgba(251,191,36,0.5);
            }
            50% { 
              box-shadow: 0 0 20px rgba(251,191,36,0.8), 0 0 30px rgba(249,115,22,0.4);
            }
          }
          
          .animate-slideUp {
            animation: slideUp 0.5s ease-out;
          }
          
          .animate-fuel-glow {
            animation: fuelGlow 5s ease-in-out infinite;
          }
        `}</style>
      </div>
    </PageTransition>
  );
};

export default QuizPage;