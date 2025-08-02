import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import HomePage from './components/HomePage';
import QuizPage from './components/QuizPage';
import HighScoresPage from './components/HighScoresPage';
import AdminPage from './components/AdminPage';
import GameMenuPage from './components/GameMenuPage';

function App() {
  return (
    <LanguageProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/high-scores" element={<HighScoresPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/game-menu" element={<GameMenuPage />} />
          </Routes>
        </div>
      </Router>
    </LanguageProvider>
  );
}

export default App;