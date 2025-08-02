import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Settings, Lightbulb, Plus, X, Trash2, RotateCcw, BarChart3, FileText, Edit, ChevronDown } from 'lucide-react';
import { Topic, QuizGenerationMode, QuizQuestion } from '../types';
import { 
  getCustomPrompt, 
  saveCustomPrompt, 
  getMainTopics, 
  saveMainTopics, 
  getSubTopicsConfig, 
  saveSubTopicsConfig,
  getQuizGenerationModes,
  saveQuizGenerationModes,
  getCustomQuestions,
  saveCustomQuestions
} from '../utils/adminStorage';
import { resetHighScoresForTopic, getHighScoresByTopic } from '../utils/storage';
import PageTransition from './PageTransition';
import AnalyticsDashboard from './AnalyticsDashboard';

const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'analytics' | 'prompts' | 'topics' | 'highscores' | 'quiz-management'>('analytics');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Topic management state
  const [mainTopics, setMainTopics] = useState<string[]>([]);
  const [newMainTopic, setNewMainTopic] = useState('');
  const [subTopicsConfig, setSubTopicsConfig] = useState<{[key: string]: string[]}>({});
  const [newSubTopic, setNewSubTopic] = useState('');
  const [selectedTopicForSubTopics, setSelectedTopicForSubTopics] = useState('');

  // High scores state
  const [resetConfirm, setResetConfirm] = useState<string | null>(null);
  const [topicScoreCounts, setTopicScoreCounts] = useState<{[key: string]: number}>({});

  // Quiz management state
  const [quizGenerationModes, setQuizGenerationModes] = useState<{[key: string]: QuizGenerationMode}>({});
  const [customQuestions, setCustomQuestions] = useState<{[topic: string]: {[subTopic: string]: QuizQuestion[]}}>({});
  const [selectedQuizTopic, setSelectedQuizTopic] = useState('');
  const [selectedSubTopicForQuestions, setSelectedSubTopicForQuestions] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionTypeMultiSelect, setNewQuestionTypeMultiSelect] = useState(false);
  const [newQuestionOptions, setNewQuestionOptions] = useState([
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false }
  ]);
  const [isEditingQuestion, setIsEditingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const questionsPerPage = 10;

  useEffect(() => {
    // Load data
    const topics = getMainTopics();
    setMainTopics(topics);
    setSubTopicsConfig(getSubTopicsConfig());
    setQuizGenerationModes(getQuizGenerationModes());
    setCustomQuestions(getCustomQuestions());
    
    if (topics.length > 0 && !selectedTopic) {
      setSelectedTopic(topics[0]);
      setSelectedTopicForSubTopics(topics[0]);
      setSelectedQuizTopic(topics[0]);
    }
  }, []);

  useEffect(() => {
    // Load existing custom prompt for selected topic
    if (selectedTopic) {
      const existingPrompt = getCustomPrompt(selectedTopic as Topic);
      setCustomPrompt(existingPrompt);
    }
  }, [selectedTopic]);

  useEffect(() => {
    // Set default sub-topic when quiz topic changes
    if (selectedQuizTopic) {
      const subTopics = subTopicsConfig[selectedQuizTopic] || [];
      if (subTopics.length > 0 && !selectedSubTopicForQuestions) {
        setSelectedSubTopicForQuestions(subTopics[0]);
      }
    }
  }, [selectedQuizTopic, subTopicsConfig]);

  useEffect(() => {
    // Load score counts for all topics
    const loadScoreCounts = async () => {
      const counts: {[key: string]: number} = {};
      for (const topic of mainTopics) {
        try {
          const scores = await getHighScoresByTopic(topic);
          counts[topic] = scores.length;
        } catch (error) {
          console.error(`Error loading scores for ${topic}:`, error);
          counts[topic] = 0;
        }
      }
      setTopicScoreCounts(counts);
    };

    if (activeTab === 'highscores' && mainTopics.length > 0) {
      loadScoreCounts();
    }
  }, [activeTab, mainTopics]);

  const handleSavePrompt = async () => {
    if (!selectedTopic) return;
    
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    saveCustomPrompt(selectedTopic as Topic, customPrompt);
    setIsSaving(false);
    setSaveSuccess(true);
    
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddMainTopic = () => {
    if (newMainTopic.trim() && !mainTopics.includes(newMainTopic.trim())) {
      const updatedTopics = [...mainTopics, newMainTopic.trim()];
      setMainTopics(updatedTopics);
      saveMainTopics(updatedTopics);
      setNewMainTopic('');
    }
  };

  const handleRemoveMainTopic = () => {
    const topicToRemove = selectedTopic;
    const updatedTopics = mainTopics.filter(topic => topic !== topicToRemove);
    setMainTopics(updatedTopics);
    saveMainTopics(updatedTopics);
    
    // Remove from sub-topics config as well
    const updatedSubTopics = { ...subTopicsConfig };
    delete updatedSubTopics[topicToRemove];
    setSubTopicsConfig(updatedSubTopics);
    saveSubTopicsConfig(updatedSubTopics);
    
    // Update selected topics if needed
    if (selectedTopic === topicToRemove) {
      setSelectedTopic(updatedTopics[0] || '');
    }
    if (selectedTopicForSubTopics === topicToRemove) {
      setSelectedTopicForSubTopics(updatedTopics[0] || '');
    }
  };

  const handleAddSubTopic = () => {
    if (newSubTopic.trim() && selectedTopicForSubTopics) {
      const currentSubTopics = subTopicsConfig[selectedTopicForSubTopics] || [];
      if (!currentSubTopics.includes(newSubTopic.trim())) {
        const updatedConfig = {
          ...subTopicsConfig,
          [selectedTopicForSubTopics]: [...currentSubTopics, newSubTopic.trim()]
        };
        setSubTopicsConfig(updatedConfig);
        saveSubTopicsConfig(updatedConfig);
        setNewSubTopic('');
      }
    }
  };

  const handleRemoveSubTopic = (topicKey: string, subTopicToRemove: string) => {
    const updatedConfig = {
      ...subTopicsConfig,
      [topicKey]: (subTopicsConfig[topicKey] || []).filter(st => st !== subTopicToRemove)
    };
    setSubTopicsConfig(updatedConfig);
    saveSubTopicsConfig(updatedConfig);
  };

  const handleResetHighScores = async (topic: string) => {
    await resetHighScoresForTopic(topic);
    setResetConfirm(null);
    // Refresh score counts
    const scores = await getHighScoresByTopic(topic);
    setTopicScoreCounts(prev => ({ ...prev, [topic]: scores.length }));
  };

  const handleToggleQuizMode = (topic: string, mode: QuizGenerationMode) => {
    const updatedModes = { ...quizGenerationModes, [topic]: mode };
    setQuizGenerationModes(updatedModes);
    saveQuizGenerationModes(updatedModes);
  };

  const resetQuestionForm = () => {
    setNewQuestionText('');
    setNewQuestionTypeMultiSelect(false);
    setNewQuestionOptions([
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ]);
    setIsEditingQuestion(false);
    setEditingQuestionId(null);
  };

  const handleAddOrUpdateQuestion = () => {
    // Validation
    if (!newQuestionText.trim()) {
      alert('Please enter a question text.');
      return;
    }

    if (newQuestionOptions.some(option => !option.text.trim())) {
      alert('Please fill in all answer options.');
      return;
    }

    const correctAnswers = newQuestionOptions.filter(option => option.isCorrect);
    if (correctAnswers.length === 0) {
      alert('Please mark at least one correct answer.');
      return;
    }

    if (!newQuestionTypeMultiSelect && correctAnswers.length > 1) {
      alert('Single choice questions can only have one correct answer.');
      return;
    }

    // Create question object
    const questionId = isEditingQuestion ? editingQuestionId : crypto.randomUUID();
    const labels = ['a', 'b', 'c', 'd'];
    
    const newQuestion: QuizQuestion = {
      id: questionId!,
      topic: selectedQuizTopic,
      question_text: newQuestionText.trim(),
      question_type: newQuestionTypeMultiSelect ? 'multi_select' : 'single_select',
      options: newQuestionOptions.map((option, index) => ({
        label: labels[index],
        text: option.text.trim(),
        is_correct: option.isCorrect
      })),
      correct_answers_labels: newQuestionOptions
        .map((option, index) => option.isCorrect ? labels[index] : null)
        .filter(label => label !== null) as string[]
    };

    // Update custom questions
    const updatedQuestions = { ...customQuestions };
    if (!updatedQuestions[selectedQuizTopic]) {
      updatedQuestions[selectedQuizTopic] = {};
    }
    if (!updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions]) {
      updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions] = [];
    }

    if (isEditingQuestion) {
      // Update existing question
      const questionIndex = updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions]
        .findIndex(q => q.id === editingQuestionId);
      if (questionIndex !== -1) {
        updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions][questionIndex] = newQuestion;
      }
    } else {
      // Add new question
      updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions].push(newQuestion);
    }

    setCustomQuestions(updatedQuestions);
    saveCustomQuestions(updatedQuestions);
    resetQuestionForm();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleEditQuestion = (question: QuizQuestion) => {
    setNewQuestionText(question.question_text);
    setNewQuestionTypeMultiSelect(question.question_type === 'multi_select');
    setNewQuestionOptions(question.options.map(option => ({
      text: option.text,
      isCorrect: option.is_correct
    })));
    setIsEditingQuestion(true);
    setEditingQuestionId(question.id!);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      const updatedQuestions = { ...customQuestions };
      if (updatedQuestions[selectedQuizTopic] && updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions]) {
        updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions] = 
          updatedQuestions[selectedQuizTopic][selectedSubTopicForQuestions].filter(q => q.id !== questionId);
      }
      setCustomQuestions(updatedQuestions);
      saveCustomQuestions(updatedQuestions);
    }
  };

  const getCurrentQuestions = () => {
    if (!customQuestions[selectedQuizTopic] || !customQuestions[selectedQuizTopic][selectedSubTopicForQuestions]) {
      return [];
    }
    return customQuestions[selectedQuizTopic][selectedSubTopicForQuestions];
  };

  const getPaginatedQuestions = () => {
    const questions = getCurrentQuestions();
    const startIndex = (currentPage - 1) * questionsPerPage;
    return questions.slice(startIndex, startIndex + questionsPerPage);
  };

  const getTotalPages = () => {
    const questions = getCurrentQuestions();
    return Math.ceil(questions.length / questionsPerPage);
  };

  const getTopicColor = (topic: string) => {
    switch (topic) {
      case 'Chromebook': return 'from-blue-500 to-blue-600';
      case 'Made by Google': return 'from-red-500 to-pink-600';
      case 'Android': return 'from-green-500 to-emerald-600';
      default: return 'from-purple-500 to-indigo-600';
    }
  };

  const getTopicIcon = (topic: string) => {
    switch (topic) {
      case 'Chromebook': return '💻';
      case 'Made by Google': return '📱';
      case 'Android': return '🤖';
      default: return '📚';
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all duration-200 transform hover:scale-110"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                  <p className="text-gray-600">Manage quiz settings and content</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Success Message */}
          {saveSuccess && (
            <div className="mb-6 bg-green-100 border border-green-200 rounded-lg p-4 animate-slideDown">
              <p className="text-green-800 text-center font-medium">
                ✅ Changes saved successfully!
              </p>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="bg-white rounded-xl shadow-sm mb-6">
            <div className="flex border-b border-gray-200 overflow-x-auto">
              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex-shrink-0 px-6 py-4 text-center font-medium transition-all duration-200 ${
                  activeTab === 'analytics'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <BarChart3 className="w-5 h-5 inline-block mr-2" />
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('quiz-management')}
                className={`flex-shrink-0 px-6 py-4 text-center font-medium transition-all duration-200 ${
                  activeTab === 'quiz-management'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <FileText className="w-5 h-5 inline-block mr-2" />
                Quiz Management
              </button>
              <button
                onClick={() => setActiveTab('prompts')}
                className={`flex-shrink-0 px-6 py-4 text-center font-medium transition-all duration-200 ${
                  activeTab === 'prompts'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Lightbulb className="w-5 h-5 inline-block mr-2" />
                Custom Prompts
              </button>
              <button
                onClick={() => setActiveTab('topics')}
                className={`flex-shrink-0 px-6 py-4 text-center font-medium transition-all duration-200 ${
                  activeTab === 'topics'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Settings className="w-5 h-5 inline-block mr-2" />
                Topic Management
              </button>
              <button
                onClick={() => setActiveTab('highscores')}
                className={`flex-shrink-0 px-6 py-4 text-center font-medium transition-all duration-200 ${
                  activeTab === 'highscores'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <RotateCcw className="w-5 h-5 inline-block mr-2" />
                High Scores
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}

          {activeTab === 'quiz-management' && (
            <div className="space-y-6">
              {/* Topic Selection */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-6">
                  <h2 className="text-xl font-bold text-white">Quiz Management</h2>
                  <p className="text-indigo-100 mt-1">Configure quiz generation and manage custom questions</p>
                </div>

                <div className="p-6">
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Main Topic
                    </label>
                    <div className="relative">
                      <select
                        value={selectedQuizTopic}
                        onChange={(e) => setSelectedQuizTopic(e.target.value)}
                        className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                      >
                        {mainTopics.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Quiz Generation Mode Toggle */}
                  {selectedQuizTopic && (
                    <div className="mb-8">
                      <label className="block text-sm font-medium text-gray-700 mb-4">
                        Quiz Generation Mode
                      </label>
                      <div className="flex items-center bg-gray-100 rounded-lg p-1">
                        <button
                          onClick={() => handleToggleQuizMode(selectedQuizTopic, 'custom')}
                          className={`flex-1 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                            quizGenerationModes[selectedQuizTopic] === 'custom'
                              ? 'bg-white text-gray-900 shadow-sm'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          Custom Questions
                        </button>
                        <button
                          onClick={() => handleToggleQuizMode(selectedQuizTopic, 'ai')}
                          className={`flex-1 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                            quizGenerationModes[selectedQuizTopic] === 'ai'
                              ? 'bg-white text-gray-900 shadow-sm'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          AI Generated (Gemini API)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Questions Management */}
              {selectedQuizTopic && quizGenerationModes[selectedQuizTopic] === 'custom' && (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-6">
                    <h2 className="text-xl font-bold text-white">Custom Questions Management</h2>
                    <p className="text-green-100 mt-1">Create and manage custom questions for {selectedQuizTopic}</p>
                  </div>

                  <div className="p-6">
                    {/* Sub-topic Selection */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Sub-topic
                      </label>
                      <div className="relative">
                        <select
                          value={selectedSubTopicForQuestions}
                          onChange={(e) => setSelectedSubTopicForQuestions(e.target.value)}
                          className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                        >
                          {(subTopicsConfig[selectedQuizTopic] || []).map((subTopic) => (
                            <option key={subTopic} value={subTopic}>
                              {subTopic}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>

                    {/* Question Entry Form */}
                    <div className="bg-gray-50 rounded-lg p-6 mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        {isEditingQuestion ? 'Edit Question' : 'Add New Question'}
                      </h3>

                      {/* Question Text */}
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Question Text *
                        </label>
                        <textarea
                          value={newQuestionText}
                          onChange={(e) => setNewQuestionText(e.target.value)}
                          placeholder="Enter your question here..."
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          rows={3}
                        />
                      </div>

                      {/* Question Type */}
                      <div className="mb-6">
                        <label className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={newQuestionTypeMultiSelect}
                            onChange={(e) => setNewQuestionTypeMultiSelect(e.target.checked)}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700">Multiple Choice (allow multiple correct answers)</span>
                        </label>
                      </div>

                      {/* Answer Options */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Answer Options *
                        </label>
                        <div className="space-y-3">
                          {newQuestionOptions.map((option, index) => (
                            <div key={index} className="flex items-center space-x-3">
                              <input
                                type="checkbox"
                                checked={option.isCorrect}
                                onChange={(e) => {
                                  const updatedOptions = [...newQuestionOptions];
                                  if (!newQuestionTypeMultiSelect && e.target.checked) {
                                    // For single select, uncheck all others
                                    updatedOptions.forEach((opt, i) => {
                                      opt.isCorrect = i === index;
                                    });
                                  } else {
                                    updatedOptions[index].isCorrect = e.target.checked;
                                  }
                                  setNewQuestionOptions(updatedOptions);
                                }}
                                className="text-green-600 focus:ring-green-500"
                              />
                              <span className="text-sm font-medium text-gray-600 w-6">
                                {String.fromCharCode(97 + index)}.
                              </span>
                              <input
                                type="text"
                                value={option.text}
                                onChange={(e) => {
                                  const updatedOptions = [...newQuestionOptions];
                                  updatedOptions[index].text = e.target.value;
                                  setNewQuestionOptions(updatedOptions);
                                }}
                                placeholder={`Answer option ${String.fromCharCode(97 + index)}`}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Check the box next to correct answer(s). For single choice questions, only one answer can be correct.
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-3">
                        <button
                          onClick={handleAddOrUpdateQuestion}
                          className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all duration-200 transform hover:scale-105"
                        >
                          {isEditingQuestion ? 'Save Changes' : 'Add Question'}
                        </button>
                        {isEditingQuestion && (
                          <button
                            onClick={resetQuestionForm}
                            className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-all duration-200 transform hover:scale-105"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Questions List */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Questions for {selectedSubTopicForQuestions}
                      </h3>
                      
                      {getCurrentQuestions().length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <p>No questions added yet for this sub-topic</p>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-4 mb-6">
                            {getPaginatedQuestions().map((question, index) => (
                              <div key={question.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-all duration-200">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 mb-2">
                                      {((currentPage - 1) * questionsPerPage) + index + 1}. {question.question_text}
                                    </h4>
                                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                      question.question_type === 'multi_select' 
                                        ? 'bg-purple-100 text-purple-800' 
                                        : 'bg-blue-100 text-blue-800'
                                    }`}>
                                      {question.question_type === 'multi_select' ? 'Multiple Choice' : 'Single Choice'}
                                    </span>
                                  </div>
                                  <div className="flex space-x-2 ml-4">
                                    <button
                                      onClick={() => handleEditQuestion(question)}
                                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteQuestion(question.id!)}
                                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {question.options.map((option) => (
                                    <div key={option.label} className={`p-2 rounded text-sm ${
                                      option.is_correct 
                                        ? 'bg-green-100 text-green-800 font-medium' 
                                        : 'bg-gray-100 text-gray-700'
                                    }`}>
                                      <span className="font-medium">{option.label}.</span> {option.text}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Pagination */}
                          {getTotalPages() > 1 && (
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-gray-600">
                                Showing {((currentPage - 1) * questionsPerPage) + 1} to {Math.min(currentPage * questionsPerPage, getCurrentQuestions().length)} of {getCurrentQuestions().length} questions
                              </p>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                  disabled={currentPage === 1}
                                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Previous
                                </button>
                                <span className="px-3 py-2 text-sm text-gray-600">
                                  Page {currentPage} of {getTotalPages()}
                                </span>
                                <button
                                  onClick={() => setCurrentPage(Math.min(getTotalPages(), currentPage + 1))}
                                  disabled={currentPage === getTotalPages()}
                                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Next
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* AI Generation Mode Message */}
              {selectedQuizTopic && quizGenerationModes[selectedQuizTopic] === 'ai' && (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden">
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-6">
      <h2 className="text-xl font-bold text-white">AI Generation Active</h2>
      <p className="text-blue-100 mt-1">
        Questions for {selectedQuizTopic} will be generated using Gemini API
      </p>
    </div>
    <div className="p-6">
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
          <img
            src="https://qhpizaweasixfwvjzcxp.supabase.co/storage/v1/object/public/icons//gemini_icon-logo.png"
            alt="Gemini Icon"
            className="w-8 h-8"
          />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Quiz Generation</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Quiz questions for this topic will be automatically generated using Google's Gemini AI, 
          ensuring fresh and relevant content for each quiz session.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-8">
                <div className="flex items-center space-x-3 mb-4">
                  <Lightbulb className="w-8 h-8 text-yellow-300" />
                  <h2 className="text-2xl font-bold text-white">Customize Quiz Focus</h2>
                </div>
                <p className="text-purple-100 text-lg">
                  What USPs would you like to focus on?
                </p>
              </div>

              <div className="p-6">
                {/* Topic Selection */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Select Main Topic
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {mainTopics.map((topic) => (
                      <button
                        key={topic}
                        onClick={() => setSelectedTopic(topic)}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-105 ${
                          selectedTopic === topic
                            ? 'border-blue-500 bg-blue-50 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getTopicColor(topic)} flex items-center justify-center text-2xl`}>
                            {getTopicIcon(topic)}
                          </div>
                          <div className="text-left">
                            <h3 className="font-semibold text-gray-900">{topic}</h3>
                            <p className="text-sm text-gray-600">Customize prompts</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedTopic && (
                  <>
                    {/* Custom Prompt Input */}
                    <div className="mb-8">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Additional Focus Areas & USPs for {selectedTopic}
                      </label>
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder={`Enter specific USPs and features to focus on for ${selectedTopic}...`}
                        className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
                      />
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                      <button
                        onClick={handleSavePrompt}
                        disabled={isSaving}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100"
                      >
                        {isSaving ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Saving...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-5 h-5" />
                            <span>Save Custom Prompt</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'topics' && (
            <div className="space-y-6">
              {/* Main Topics Management */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-6">
                  <h2 className="text-xl font-bold text-white">Main Topics Management</h2>
                  <p className="text-blue-100 mt-1">Add or remove main topic categories</p>
                </div>

                <div className="p-6">
                  {/* Add New Main Topic */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Add New Main Topic
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMainTopic}
                        onChange={(e) => setNewMainTopic(e.target.value)}
                        placeholder="Enter new main topic name"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddMainTopic()}
                      />
                      <button
                        onClick={handleAddMainTopic}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-200 flex items-center space-x-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {/* Current Main Topics */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Main Topics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mainTopics.map((topic) => (
                        <div
                          key={topic}
                          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-all duration-200"
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getTopicColor(topic)} flex items-center justify-center text-lg`}>
                              {getTopicIcon(topic)}
                            </div>
                            <span className="font-medium text-gray-900">{topic}</span>
                          </div>
                          <button
                            onClick={handleRemoveMainTopic}
                            className="text-red-600 hover:text-red-700 p-1 rounded transition-all duration-200 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sub-topics Management */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-6">
                  <h2 className="text-xl font-bold text-white">Sub-topics Management</h2>
                  <p className="text-green-100 mt-1">Manage focus areas for each main topic</p>
                </div>

                <div className="p-6">
                  {/* Topic Selection for Sub-topics */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Topic to Manage Sub-topics
                    </label>
                    <select
                      value={selectedTopicForSubTopics}
                      onChange={(e) => setSelectedTopicForSubTopics(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a topic...</option>
                      {mainTopics.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedTopicForSubTopics && (
                    <>
                      {/* Add New Sub-topic */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Add New Sub-topic for {selectedTopicForSubTopics}
                        </label>
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={newSubTopic}
                            onChange={(e) => setNewSubTopic(e.target.value)}
                            placeholder="Enter new sub-topic name"
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddSubTopic()}
                          />
                          <button
                            onClick={handleAddSubTopic}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all duration-200 flex items-center space-x-2"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>

                      {/* Current Sub-topics */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                          Sub-topics for {selectedTopicForSubTopics}
                        </h3>
                        <div className="space-y-2">
                          {(subTopicsConfig[selectedTopicForSubTopics] || []).map((subTopic) => (
                            <div
                              key={subTopic}
                              className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-all duration-200"
                            >
                              <span className="text-gray-900">{subTopic}</span>
                              <button
                                onClick={() => handleRemoveSubTopic(selectedTopicForSubTopics, subTopic)}
                                className="text-red-600 hover:text-red-700 p-1 rounded transition-all duration-200 hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          {(!subTopicsConfig[selectedTopicForSubTopics] || subTopicsConfig[selectedTopicForSubTopics].length === 0) && (
                            <p className="text-gray-500 text-center py-4">No sub-topics defined for this topic</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'highscores' && (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-pink-600 px-6 py-6">
                <h2 className="text-xl font-bold text-white">High Scores Management</h2>
                <p className="text-red-100 mt-1">Reset high scores for individual topics</p>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  {mainTopics.map((topic) => {
                    const scoreCount = topicScoreCounts[topic] || 0;
                    return (
                      <div
                        key={topic}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-all duration-200"
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getTopicColor(topic)} flex items-center justify-center text-xl`}>
                            {getTopicIcon(topic)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{topic}</h3>
                            <p className="text-sm text-gray-600">
                              {scoreCount} high score{scoreCount !== 1 ? 's' : ''} recorded
                            </p>
                          </div>
                        </div>
                        
                        {resetConfirm === topic ? (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-red-600 font-medium">Are you sure?</span>
                            <button
                              onClick={() => handleResetHighScores(topic)}
                              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-all duration-200"
                            >
                              Yes, Reset
                            </button>
                            <button
                              onClick={() => setResetConfirm(null)}
                              className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400 transition-all duration-200"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setResetConfirm(topic)}
                            disabled={scoreCount === 0}
                            className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Reset Scores</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                  
                  {mainTopics.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No topics available to manage high scores</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .animate-slideDown {
            animation: slideDown 0.5s ease-out;
          }
        `}</style>
      </div>
    </PageTransition>
  );
};

export default AdminPage;