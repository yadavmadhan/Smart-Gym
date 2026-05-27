import React, { useState } from 'react';
import { 
  Dumbbell, 
  Camera, 
  TrendingUp, 
  Activity, 
  Users, 
  MessageSquare, 
  Flame, 
  Trophy, 
  Sparkles,
  Award,
  Share2,
  Calendar,
  Zap,
  Info
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import AIFormCoach from './components/AIFormCoach';
import AdaptiveProgram from './components/AdaptiveProgram';
import OneRMPredictor from './components/OneRMPredictor';
import RecoveryIntelligence from './components/RecoveryIntelligence';
import GymBuddyMatch from './components/GymBuddyMatch';
import AICoachChat from './components/AICoachChat';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Global Shared Recovery States
  const [sleepHours, setSleepHours] = useState(7.5);
  const [sorenessLevel, setSorenessLevel] = useState(4); // 1-10 scale
  const [hrv, setHrv] = useState(64); // in ms
  const [isSynced, setIsSynced] = useState(true);

  // Global Performance States
  const [workoutsCount, setWorkoutsCount] = useState(47);
  const [streak, setStreak] = useState(9);
  const [totalVolume, setTotalVolume] = useState(12.4); // in tons
  const [bench1RM, setBench1RM] = useState(92); // in kg
  
  const [lifts, setLifts] = useState([
    { id: 1, name: 'Bench press', currentWeight: 80, progressPct: 80, limit: 100 },
    { id: 2, name: 'Deadlift', currentWeight: 120, progressPct: 85, limit: 140 },
    { id: 3, name: 'Squat', currentWeight: 100, progressPct: 70, limit: 130 }
  ]);

  // Milestone PR Alert State
  const [showMilestone, setShowMilestone] = useState(true);

  // Calculated Recovery Score (0-100)
  const calculateRecoveryScore = () => {
    // Better sleep = better recovery
    const sleepScore = Math.min(100, (sleepHours / 8.5) * 100);
    // Lower soreness = better recovery
    const sorenessScore = (11 - sorenessLevel) * 10;
    // Higher HRV = better recovery (typical range 30-100 ms for normal active individuals)
    const hrvScore = Math.min(100, (hrv / 85) * 100);
    
    return Math.round((sleepScore * 0.35) + (sorenessScore * 0.35) + (hrvScore * 0.30));
  };

  const recoveryScore = calculateRecoveryScore();

  // Helper to change view and scroll to top
  const handleNavigate = (viewId) => {
    setActiveTab(viewId);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            onNavigate={handleNavigate}
            workoutsCount={workoutsCount}
            totalVolume={totalVolume}
            streak={streak}
            bench1RM={bench1RM}
            lifts={lifts}
            recoveryScore={recoveryScore}
          />
        );
      case 'form-coach':
        return <AIFormCoach />;
      case 'adaptive-program':
        return (
          <AdaptiveProgram 
            sleepHours={sleepHours}
            setSleepHours={setSleepHours}
            sorenessLevel={sorenessLevel}
            setSorenessLevel={setSorenessLevel}
            hrv={hrv}
            setHrv={setHrv}
            recoveryScore={recoveryScore}
            isSynced={isSynced}
            setIsSynced={setIsSynced}
          />
        );
      case '1rm-predictor':
        return (
          <OneRMPredictor 
            bench1RM={bench1RM}
            setBench1RM={setBench1RM}
            lifts={lifts}
            setLifts={setLifts}
          />
        );
      case 'recovery':
        return (
          <RecoveryIntelligence 
            sleepHours={sleepHours}
            sorenessLevel={sorenessLevel}
            hrv={hrv}
            recoveryScore={recoveryScore}
            isSynced={isSynced}
            setIsSynced={setIsSynced}
            setSleepHours={setSleepHours}
            setSorenessLevel={setSorenessLevel}
            setHrv={setHrv}
          />
        );
      case 'buddy-match':
        return <GymBuddyMatch />;
      case 'ai-chat':
        return (
          <AICoachChat 
            recoveryScore={recoveryScore}
            sleepHours={sleepHours}
            sorenessLevel={sorenessLevel}
            hrv={hrv}
            bench1RM={bench1RM}
          />
        );
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">
            <Dumbbell size={22} color="#ffffff" />
          </div>
          <span className="logo-text">APEX ATHLETE</span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <ul className="nav-links">
            <li 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNavigate('dashboard')}
            >
              <Dumbbell size={20} />
              <span>Dashboard</span>
            </li>
            <li 
              className={`nav-item ${activeTab === 'form-coach' ? 'active' : ''}`}
              onClick={() => handleNavigate('form-coach')}
            >
              <Camera size={20} />
              <span>AI Form Coach</span>
            </li>
            <li 
              className={`nav-item ${activeTab === 'adaptive-program' ? 'active' : ''}`}
              onClick={() => handleNavigate('adaptive-program')}
            >
              <Calendar size={20} />
              <span>Adaptive Program</span>
            </li>
            <li 
              className={`nav-item ${activeTab === '1rm-predictor' ? 'active' : ''}`}
              onClick={() => handleNavigate('1rm-predictor')}
            >
              <TrendingUp size={20} />
              <span>1RM Predictor</span>
            </li>
            <li 
              className={`nav-item ${activeTab === 'recovery' ? 'active' : ''}`}
              onClick={() => handleNavigate('recovery')}
            >
              <Activity size={20} />
              <span>Recovery Intelligence</span>
            </li>
            <li 
              className={`nav-item ${activeTab === 'buddy-match' ? 'active' : ''}`}
              onClick={() => handleNavigate('buddy-match')}
            >
              <Users size={20} />
              <span>Buddy Match</span>
            </li>
            <li 
              className={`nav-item ${activeTab === 'ai-chat' ? 'active' : ''}`}
              onClick={() => handleNavigate('ai-chat')}
            >
              <MessageSquare size={20} />
              <span>AI Coach Chat</span>
            </li>
          </ul>

          <div className="user-profile-summary">
            <div className="user-avatar">ML</div>
            <div className="user-info">
              <span className="user-name">Madhan's Dashboard</span>
              <span className="user-tier">
                <Sparkles size={11} /> Active Coach
              </span>
            </div>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Milestone PR Banner */}
        {showMilestone && activeTab === 'dashboard' && (
          <div className="milestone-banner">
            <div className="milestone-info">
              <div className="milestone-trophy">
                <Trophy size={24} />
              </div>
              <div className="milestone-text-group">
                <span className="milestone-headline">New Benchmark Unlocked! 💥</span>
                <span className="milestone-detail">You projected a 92kg 1RM Bench Press based on your latest set of 80kg x 6. Keep pushing!</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="milestone-share-btn" onClick={() => alert('Milestone Shared to Gym Buddies Feed!')}>
                <Share2 size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                Share
              </button>
              <button 
                className="milestone-share-btn" 
                style={{ background: 'transparent', border: 'none' }}
                onClick={() => setShowMilestone(false)}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {renderContent()}
      </main>
    </div>
  );
}

export default App;
