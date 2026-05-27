import React from 'react';
import { 
  Flame, 
  Sparkles, 
  Camera, 
  Calendar, 
  TrendingUp, 
  Users, 
  Activity, 
  Award,
  ArrowRight,
  TrendingDown,
  Trophy
} from 'lucide-react';

function Dashboard({ 
  onNavigate, 
  workoutsCount, 
  totalVolume, 
  streak, 
  bench1RM, 
  lifts,
  recoveryScore
}) {
  return (
    <>
      {/* Dashboard View Header */}
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">Week 14 • Strength program</span>
          <h1 className="view-title">Madhan's Dashboard</h1>
        </div>
        <div className="header-actions">
          <div className="badge-status">
            <Sparkles size={13} style={{ marginRight: '6px' }} />
            AI coach active
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('adaptive-program')}>
          <div className="metric-header">
            <span>Workouts</span>
            <Calendar size={16} className="text-secondary" />
          </div>
          <div className="metric-value">{workoutsCount}</div>
          <span className="metric-change positive">+3 this week</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Total volume</span>
            <TrendingUp size={16} className="text-secondary" />
          </div>
          <div className="metric-value">{totalVolume}t</div>
          <span className="metric-change" style={{ color: 'var(--text-secondary)' }}>lifetime lifted</span>
        </div>

        <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('recovery')}>
          <div className="metric-header">
            <span>Streak</span>
            <Flame size={16} color="var(--color-orange)" />
          </div>
          <div className="metric-value" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={28} color="var(--color-orange)" style={{ filter: 'drop-shadow(0 0 6px var(--color-orange))' }} />
            {streak}
          </div>
          <span className="metric-change positive">{recoveryScore}% recovered today</span>
        </div>

        <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('1rm-predictor')}>
          <div className="metric-header">
            <span>1RM bench</span>
            <Trophy size={16} color="var(--color-yellow)" />
          </div>
          <div className="metric-value">{bench1RM}kg</div>
          <span className="metric-change positive">↑ 8kg since start</span>
        </div>
      </div>

      {/* Progress This Week */}
      <div>
        <h2 className="section-title">Progress This Week</h2>
        <div className="progress-list-card">
          {lifts.map((lift) => (
            <div key={lift.id} className="progress-item">
              <span className="progress-label">{lift.name}</span>
              <div className="progress-bar-container">
                <div 
                  className={`progress-bar-fill ${lift.name.toLowerCase().replace(' ', '')}`}
                  style={{ width: `${lift.progressPct}%` }}
                ></div>
              </div>
              <span className="progress-value">{lift.currentWeight}kg</span>
            </div>
          ))}
        </div>
      </div>

      {/* Innovative Features Navigator */}
      <div>
        <h2 className="section-title">Innovative Features</h2>
        <div className="features-grid">
          {/* Form Coach */}
          <div className="feature-navigator-card" onClick={() => onNavigate('form-coach')}>
            <div className="feature-icon-wrapper">
              <Camera size={22} />
            </div>
            <h3 className="feature-title">AI form coach</h3>
            <p className="feature-desc">
              Upload your workout video — AI analyzes your form and flags issues like knee cave or bar path drift in real time.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech">Computer vision</span>
              <span className="feature-tag spec">Pose detection</span>
            </div>
          </div>

          {/* Adaptive Program */}
          <div className="feature-navigator-card" onClick={() => onNavigate('adaptive-program')}>
            <div className="feature-icon-wrapper" style={{ color: 'var(--color-green)' }}>
              <Calendar size={22} />
            </div>
            <h3 className="feature-title">Adaptive program</h3>
            <p className="feature-desc">
              Workout plan auto-adjusts based on your fatigue score, sleep, and recent performance — no rigid weekly splits.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech" style={{ color: 'var(--color-green)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>Smart scheduling</span>
              <span className="feature-tag spec" style={{ color: 'var(--color-blue)', backgroundColor: 'rgba(59, 130, 246, 0.08)' }}>AI planning</span>
            </div>
          </div>

          {/* 1RM Predictor */}
          <div className="feature-navigator-card" onClick={() => onNavigate('1rm-predictor')}>
            <div className="feature-icon-wrapper" style={{ color: 'var(--color-orange)' }}>
              <TrendingUp size={22} />
            </div>
            <h3 className="feature-title">1RM predictor</h3>
            <p className="feature-desc">
              Tracks every set and rep to continuously predict your 1-rep max and project future strength milestones.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech" style={{ color: 'var(--color-green)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>Epley formula</span>
              <span className="feature-tag spec" style={{ color: 'var(--color-blue)', backgroundColor: 'rgba(59, 130, 246, 0.08)' }}>Forecasting</span>
            </div>
          </div>

          {/* Gym Buddy Match */}
          <div className="feature-navigator-card" onClick={() => onNavigate('buddy-match')}>
            <div className="feature-icon-wrapper" style={{ color: 'var(--color-purple)' }}>
              <Users size={22} />
            </div>
            <h3 className="feature-title">Gym buddy match</h3>
            <p className="feature-desc">
              Match with nearby gym-goers at your level and schedule. Adds accountability with shared workout goals.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech" style={{ color: 'var(--color-purple)', backgroundColor: 'rgba(139, 92, 246, 0.08)' }}>Social</span>
              <span className="feature-tag spec" style={{ color: 'var(--color-green)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>Geolocation</span>
            </div>
          </div>

          {/* Recovery Intelligence */}
          <div className="feature-navigator-card" onClick={() => onNavigate('recovery')}>
            <div className="feature-icon-wrapper" style={{ color: 'var(--color-blue)' }}>
              <Activity size={22} />
            </div>
            <h3 className="feature-title">Recovery intelligence</h3>
            <p className="feature-desc">
              Syncs with wearables to score your recovery daily and tells you exactly which muscle groups are ready to train.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech" style={{ color: 'var(--color-blue)', backgroundColor: 'rgba(59, 130, 246, 0.08)' }}>Wearable sync</span>
              <span className="feature-tag spec" style={{ color: 'var(--color-purple)', backgroundColor: 'rgba(139, 92, 246, 0.08)' }}>HRV analysis</span>
            </div>
          </div>

          {/* AI Coach Chat */}
          <div className="feature-navigator-card" onClick={() => onNavigate('ai-chat')}>
            <div className="feature-icon-wrapper" style={{ color: 'var(--color-yellow)' }}>
              <Award size={22} />
            </div>
            <h3 className="feature-title">Milestone celebrations & AI Coach</h3>
            <p className="feature-desc">
              Get detailed form critiques, custom routine updates, animated PR sharing cards, and AI-written recaps.
            </p>
            <div className="feature-tags">
              <span className="feature-tag tech" style={{ color: 'var(--color-green)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>Gamification</span>
              <span className="feature-tag spec" style={{ color: 'var(--color-orange)', backgroundColor: 'rgba(249, 115, 22, 0.08)' }}>Social sharing</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
