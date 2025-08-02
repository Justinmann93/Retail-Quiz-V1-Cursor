import { HighScoreEntry } from '../types';
import { supabase } from '../lib/supabase';

const LAST_RESET_KEY = 'retailTraining_lastReset';

// Legacy localStorage functions for backward compatibility and quarterly reset tracking
const getStoredHighScores = (): HighScoreEntry[] => {
  try {
    const stored = localStorage.getItem('retailTraining_highScores');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading high scores from localStorage:', error);
    return [];
  }
};

export const saveHighScore = async (entry: HighScoreEntry): Promise<void> => {
  try {
    const { error } = await supabase
      .from('high_scores')
      .insert({
        id: entry.id,
        topic: entry.topic,
        user_name: entry.userName,
        store_name: entry.storeName,
        store_location: entry.storeLocation,
        score: entry.score,
        total_questions: entry.totalQuestions,
        time_taken: entry.timeTaken
      });

    if (error) {
      console.error('Error saving high score to Supabase:', error);
      // Fallback to localStorage if Supabase fails
      const currentScores = getStoredHighScores();
      const updatedScores = [...currentScores, entry].sort((a, b) => {
        if (a.score !== b.score) {
          return b.score - a.score;
        }
        return a.timeTaken - b.timeTaken;
      });
      localStorage.setItem('retailTraining_highScores', JSON.stringify(updatedScores));
    }
  } catch (error) {
    console.error('Error saving high score:', error);
    // Fallback to localStorage
    const currentScores = getStoredHighScores();
    const updatedScores = [...currentScores, entry].sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score;
      }
      return a.timeTaken - b.timeTaken;
    });
    localStorage.setItem('retailTraining_highScores', JSON.stringify(updatedScores));
  }
};

export const getHighScoresByTopic = async (topic: string): Promise<HighScoreEntry[]> => {
  try {
    const { data, error } = await supabase
      .from('high_scores')
      .select('*')
      .eq('topic', topic)
      .order('score', { ascending: false })
      .order('time_taken', { ascending: true })
      .limit(10);

    if (error) {
      console.error('Error fetching high scores from Supabase:', error);
      // Fallback to localStorage
      return getStoredHighScores()
        .filter(entry => entry.topic === topic)
        .slice(0, 10);
    }

    // Convert Supabase data to our HighScoreEntry format
    return data.map(row => ({
      id: row.id,
      topic: row.topic,
      userName: row.user_name,
      storeName: row.store_name,
      storeLocation: row.store_location,
      score: row.score,
      totalQuestions: row.total_questions,
      timeTaken: row.time_taken,
      timestamp: new Date(row.created_at).getTime()
    }));
  } catch (error) {
    console.error('Error fetching high scores:', error);
    // Fallback to localStorage
    return getStoredHighScores()
      .filter(entry => entry.topic === topic)
      .slice(0, 10);
  }
};

export const resetHighScoresForTopic = async (topic: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('high_scores')
      .delete()
      .eq('topic', topic);

    if (error) {
      console.error('Error resetting high scores in Supabase:', error);
      // Fallback to localStorage
      const currentScores = getStoredHighScores();
      const filteredScores = currentScores.filter(entry => entry.topic !== topic);
      localStorage.setItem('retailTraining_highScores', JSON.stringify(filteredScores));
    }
  } catch (error) {
    console.error('Error resetting high scores for topic:', error);
    // Fallback to localStorage
    const currentScores = getStoredHighScores();
    const filteredScores = currentScores.filter(entry => entry.topic !== topic);
    localStorage.setItem('retailTraining_highScores', JSON.stringify(filteredScores));
  }
};

export const checkAndResetQuarterly = async (): Promise<boolean> => {
  const now = new Date();
  const currentQuarter = Math.floor(now.getMonth() / 3);
  const currentYear = now.getFullYear();
  const currentQuarterKey = `${currentYear}-Q${currentQuarter + 1}`;

  const lastReset = localStorage.getItem(LAST_RESET_KEY);
  
  if (lastReset !== currentQuarterKey) {
    try {
      // Reset high scores for new quarter in Supabase
      // Add WHERE clause to satisfy Supabase requirements - delete all records where id is not null
      const { error } = await supabase
        .from('high_scores')
        .delete()
        .not('id', 'is', null);

      if (error) {
        console.error('Error resetting quarterly high scores in Supabase:', error);
        // Fallback to localStorage reset
        localStorage.removeItem('retailTraining_highScores');
      }
    } catch (error) {
      console.error('Error during quarterly reset:', error);
      // Fallback to localStorage reset
      localStorage.removeItem('retailTraining_highScores');
    }
    
    localStorage.setItem(LAST_RESET_KEY, currentQuarterKey);
    return true;
  }
  
  return false;
};

export const generateQuizId = (): string => {
  return crypto.randomUUID();
};