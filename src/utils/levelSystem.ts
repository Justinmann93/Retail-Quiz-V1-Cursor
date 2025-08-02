export interface UserLevel {
  level: number;
  totalPoints: number;
  pointsInCurrentLevel: number;
  pointsNeededForNextLevel: number;
  progressPercentage: number;
}

const LEVEL_STORAGE_KEY = 'retailTraining_userLevel';

// Calculate points needed for next level based on doubling threshold
const getPointsNeededForLevel = (level: number): number => {
  if (level === 1) return 25;
  if (level === 2) return 50;
  if (level === 3) return 100;
  // For levels 4+, double the previous requirement
  return 100 * Math.pow(2, level - 3);
};

// Calculate total points needed to reach a specific level
const getTotalPointsForLevel = (level: number): number => {
  if (level === 1) return 0;
  if (level === 2) return 25;
  if (level === 3) return 75; // 25 + 50
  if (level === 4) return 175; // 25 + 50 + 100
  
  // For levels 5+, calculate cumulative points
  let totalPoints = 175; // Points needed for level 4
  for (let i = 4; i < level; i++) {
    totalPoints += getPointsNeededForLevel(i);
  }
  return totalPoints;
};

// Get user's current level data
export const getUserLevel = (): UserLevel => {
  try {
    const stored = localStorage.getItem(LEVEL_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading user level from localStorage:', error);
  }
  
  // Default level 1 with 0 points
  return {
    level: 1,
    totalPoints: 0,
    pointsInCurrentLevel: 0,
    pointsNeededForNextLevel: 25,
    progressPercentage: 0
  };
};

// Save user's level data
export const saveUserLevel = (userLevel: UserLevel): void => {
  try {
    localStorage.setItem(LEVEL_STORAGE_KEY, JSON.stringify(userLevel));
  } catch (error) {
    console.error('Error saving user level to localStorage:', error);
  }
};

// Add points and calculate new level
export const addPoints = (pointsToAdd: number): UserLevel => {
  const currentLevel = getUserLevel();
  const newTotalPoints = currentLevel.totalPoints + pointsToAdd;
  
  // Find the new level based on total points
  let newLevel = 1;
  let pointsNeededForNext = 25;
  
  while (newTotalPoints >= getTotalPointsForLevel(newLevel + 1)) {
    newLevel++;
    pointsNeededForNext = getPointsNeededForLevel(newLevel);
  }
  
  // Calculate points in current level
  const totalPointsForCurrentLevel = getTotalPointsForLevel(newLevel);
  const pointsInCurrentLevel = newTotalPoints - totalPointsForCurrentLevel;
  
  // Calculate progress percentage
  const progressPercentage = Math.round((pointsInCurrentLevel / pointsNeededForNext) * 100);
  
  const newUserLevel: UserLevel = {
    level: newLevel,
    totalPoints: newTotalPoints,
    pointsInCurrentLevel,
    pointsNeededForNextLevel: pointsNeededForNext,
    progressPercentage
  };
  
  saveUserLevel(newUserLevel);
  return newUserLevel;
};

// Reset user level (for testing or admin purposes)
export const resetUserLevel = (): void => {
  localStorage.removeItem(LEVEL_STORAGE_KEY);
};

// Get level information for display
export const getLevelInfo = (level: number) => {
  const pointsNeeded = getPointsNeededForLevel(level);
  const totalPointsForLevel = getTotalPointsForLevel(level);
  
  return {
    level,
    pointsNeeded,
    totalPointsForLevel,
    isMaxLevel: false // You can add logic here if you want to cap levels
  };
};

// Calculate how many points a user needs to reach the next level
export const getPointsToNextLevel = (userLevel: UserLevel): number => {
  return userLevel.pointsNeededForNextLevel - userLevel.pointsInCurrentLevel;
};

// Test function to verify level system logic
export const testLevelSystem = (): void => {
  console.log('=== Level System Test ===');
  
  // Test level thresholds
  console.log('Level 1 → 2: 25 points');
  console.log('Level 2 → 3: 50 points (total: 75)');
  console.log('Level 3 → 4: 100 points (total: 175)');
  console.log('Level 4 → 5: 200 points (total: 375)');
  console.log('Level 5 → 6: 400 points (total: 775)');
  
  // Test with sample points
  const testPoints = [0, 10, 25, 50, 75, 100, 175, 200, 375, 400];
  
  testPoints.forEach(points => {
    const level = getUserLevel();
    level.totalPoints = points;
    
    // Find level based on total points
    let newLevel = 1;
    while (points >= getTotalPointsForLevel(newLevel + 1)) {
      newLevel++;
    }
    
    const totalPointsForCurrentLevel = getTotalPointsForLevel(newLevel);
    const pointsInCurrentLevel = points - totalPointsForCurrentLevel;
    const pointsNeededForNext = getPointsNeededForLevel(newLevel);
    const progressPercentage = Math.round((pointsInCurrentLevel / pointsNeededForNext) * 100);
    
    console.log(`${points} points → Level ${newLevel} (${pointsInCurrentLevel}/${pointsNeededForNext} = ${progressPercentage}%)`);
  });
}; 