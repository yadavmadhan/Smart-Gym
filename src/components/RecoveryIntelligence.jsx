import React, { useState } from 'react';
import { 
  Activity, 
  Watch, 
  RefreshCw, 
  Sparkles, 
  Heart, 
  Zap, 
  TrendingUp, 
  Info,
  CheckCircle2
} from 'lucide-react';

function RecoveryIntelligence({
  sleepHours,
  sorenessLevel,
  hrv,
  recoveryScore,
  isSynced,
  setIsSynced,
  setSleepHours,
  setSorenessLevel,
  setHrv
}) {
  const [selectedMuscle, setSelectedMuscle] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Trigger simulated wearble sync sequence
  const handleWearableSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setIsSynced(true);
      // Mock elite readings
      setSleepHours(8.4);
      setSorenessLevel(2);
      setHrv(82);
      setSelectedMuscle(null);
    }, 2000);
  };

  // Determine recovery levels based on soreness slider
  const getMuscleStatus = (muscleName) => {
    // We map different muscles to recover based on soreness level
    if (sorenessLevel >= 7) {
      if (['Quads', 'Hamstrings', 'Glutes'].includes(muscleName)) return { level: 'red', score: 32 };
      if (['Chest', 'Back'].includes(muscleName)) return { level: 'yellow', score: 58 };
      return { level: 'yellow', score: 60 }; // upper body slightly recovered
    } else if (sorenessLevel >= 4) {
      if (['Quads', 'Hamstrings'].includes(muscleName)) return { level: 'yellow', score: 62 };
      if (['Glutes', 'Calves'].includes(muscleName)) return { level: 'green', score: 85 };
      if (['Shoulders', 'Triceps'].includes(muscleName)) return { level: 'yellow', score: 68 };
      return { level: 'green', score: 90 };
    } else {
      return { level: 'green', score: 95 };
    }
  };

  const muscles = {
    front: [
      { id: 'chest', name: 'Chest', path: 'M 35,65 L 65,65 L 65,85 L 35,85 Z' }, // Custom mockup shapes
      { id: 'quads', name: 'Quads', path: 'M 30,150 L 50,150 L 45,230 L 30,230 Z M 52,150 L 72,150 L 72,230 L 57,230 Z' },
      { id: 'shoulders', name: 'Shoulders', path: 'M 22,60 L 33,65 L 30,85 L 20,78 Z M 67,65 L 78,60 L 80,78 L 70,85 Z' },
      { id: 'biceps', name: 'Biceps', path: 'M 18,88 L 28,90 L 25,120 L 16,115 Z M 72,90 L 82,88 L 84,115 L 75,120 Z' },
      { id: 'abs', name: 'Abs', path: 'M 40,90 L 60,90 L 58,140 L 42,140 Z' }
    ],
    back: [
      { id: 'lats', name: 'Back/Lats', path: 'M 32,70 L 68,70 L 60,130 L 40,130 Z' },
      { id: 'glutes', name: 'Glutes', path: 'M 32,145 L 68,145 L 62,185 L 38,185 Z' },
      { id: 'hamstrings', name: 'Hamstrings', path: 'M 30,195 L 48,195 L 45,260 L 32,260 Z M 52,195 L 70,195 L 68,260 L 55,260 Z' },
      { id: 'calves', name: 'Calves', path: 'M 31,270 L 45,270 L 42,320 L 32,320 Z M 55,270 L 69,270 L 68,320 L 58,320 Z' }
    ]
  };

  const handleMuscleClick = (mName) => {
    const status = getMuscleStatus(mName);
    
    let recoveryDesc = '';
    if (status.level === 'red') {
      recoveryDesc = 'Highly fatigued with muscle fiber micro-tears. Last session was high loading. Recommended: active stretching, dynamic foam rolling, or complete rest. Avoid compound movements engaging this group.';
    } else if (status.level === 'yellow') {
      recoveryDesc = 'Moderately recovered. Good for metabolic hypertrophy training, but avoid testing maximal 1RM attempts. Ensure thorough dynamic warm-up.';
    } else {
      recoveryDesc = 'Fully recovered and glycogen stores replenished. Muscle fibers repaired and primed for peak power output. High capacity for heavy compound loading.';
    }

    setSelectedMuscle({
      name: mName,
      score: status.score,
      level: status.level,
      lastTrained: status.level === 'red' ? '24 hours ago' : status.level === 'yellow' ? '48 hours ago' : '72+ hours ago',
      description: recoveryDesc
    });
  };

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">Wearable HRV Sync & Muscle Readiness</span>
          <h1 className="view-title">Recovery Intelligence</h1>
        </div>
      </div>

      <div className="recovery-layout">
        {/* Left Side: Wearable Sync Stats Panel */}
        <div className="wearable-sync-card">
          <div className="sync-status-row">
            <h3 className="section-title" style={{ margin: 0 }}>Smart Sensor Analytics</h3>
            <button 
              className={`sync-btn ${isSyncing ? 'loading' : ''}`}
              onClick={handleWearableSync}
              disabled={isSyncing}
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? 'Syncing sensors...' : 'Sync Wearables'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* HRV metric box */}
            <div className="predicted-metric-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <Heart size={24} color="var(--color-red)" style={{ marginBottom: '8px' }} />
              <span className="predicted-metric-label">Heart Rate Variability</span>
              <span style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{hrv} ms</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {hrv >= 75 ? 'Excellent PNS Activity' : hrv >= 50 ? 'Stable baseline' : 'Sympathetic strain'}
              </span>
            </div>

            {/* Recovery score box */}
            <div className="predicted-metric-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <Activity size={24} color="var(--color-blue)" style={{ marginBottom: '8px' }} />
              <span className="predicted-metric-label">Muscle Readiness</span>
              <span style={{ fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: recoveryScore >= 75 ? 'var(--color-green)' : 'var(--color-blue)' }}>
                {recoveryScore}%
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Based on sleep & biometrics
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Resting Heart Rate (RHR)</span>
              <strong>{isSynced ? '54 bpm' : '62 bpm'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Deep Sleep Cycle</span>
              <strong>{isSynced ? '2h 15m' : '1h 35m'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Respiratory Rate</span>
              <strong>14.2 breaths/min</strong>
            </div>
          </div>

          {/* Muscle Detail drawer */}
          <div className="muscle-detail-panel">
            {selectedMuscle ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
                    {selectedMuscle.name} Recovery
                  </h4>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 700, 
                    color: selectedMuscle.level === 'green' ? 'var(--color-green)' : selectedMuscle.level === 'yellow' ? 'var(--color-yellow)' : 'var(--color-red)',
                    backgroundColor: selectedMuscle.level === 'green' ? 'rgba(16,185,129,0.08)' : selectedMuscle.level === 'yellow' ? 'rgba(234,179,8,0.08)' : 'rgba(239,68,68,0.08)',
                    padding: '3px 8px',
                    borderRadius: '8px'
                  }}>
                    {selectedMuscle.score}% Recovered
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Last training session: <strong>{selectedMuscle.lastTrained}</strong>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '4px 0' }}>
                  {selectedMuscle.description}
                </p>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-secondary)', minHeight: '100px', justifyContent: 'center', textAlign: 'center' }}>
                <Info size={20} color="var(--color-blue)" />
                <span style={{ fontSize: '0.8rem' }}>Click on any highlighted muscle group on the right to examine localized recovery metrics.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Interactive SVG body muscle map */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 className="section-title" style={{ margin: 0, textAlign: 'center' }}>Anatomical Recovery Heatmap</h3>
          
          <div className="muscle-diagram-container">
            {/* Front View */}
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>ANTERIOR (FRONT)</span>
              <div className="muscle-svg-wrapper">
                <svg viewBox="0 0 100 350" style={{ width: '100%', height: '100%' }}>
                  {/* Outline body silhouette */}
                  <path d="M 50,20 C 35,20 30,35 30,45 C 30,55 35,60 30,62 C 20,65 15,80 12,120 C 10,140 18,140 18,125 C 22,95 24,90 28,95 C 28,145 26,190 28,240 C 30,270 28,320 32,340 C 34,342 38,342 38,335 C 40,290 42,260 48,245 C 49,245 49,245 50,245 C 51,245 51,245 52,245 C 58,260 60,290 62,335 C 62,342 66,342 68,340 C 72,320 70,270 72,240 C 74,190 72,145 72,95 C 76,90 78,95 82,125 C 82,140 90,140 88,120 C 85,80 80,65 70,62 C 65,60 70,55 70,45 C 70,35 65,20 50,20 Z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  
                  {/* Chest */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Chest').level}`}
                    d={muscles.front[0].path}
                    onClick={() => handleMuscleClick('Chest')}
                  />
                  {/* Abs */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Abs').level}`}
                    d={muscles.front[4].path}
                    onClick={() => handleMuscleClick('Abs')}
                  />
                  {/* Shoulders */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Shoulders').level}`}
                    d={muscles.front[2].path}
                    onClick={() => handleMuscleClick('Shoulders')}
                  />
                  {/* Biceps */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Biceps').level}`}
                    d={muscles.front[3].path}
                    onClick={() => handleMuscleClick('Biceps')}
                  />
                  {/* Quads */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Quads').level}`}
                    d={muscles.front[1].path}
                    onClick={() => handleMuscleClick('Quads')}
                  />

                  {/* Anatomical head circle for drawing */}
                  <circle cx="50" cy="35" r="10" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            {/* Back View */}
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>POSTERIOR (BACK)</span>
              <div className="muscle-svg-wrapper">
                <svg viewBox="0 0 100 350" style={{ width: '100%', height: '100%' }}>
                  <path d="M 50,20 C 35,20 30,35 30,45 C 30,55 35,60 30,62 C 20,65 15,80 12,120 C 10,140 18,140 18,125 C 22,95 24,90 28,95 C 28,145 26,190 28,240 C 30,270 28,320 32,340 C 34,342 38,342 38,335 C 40,290 42,260 48,245 C 49,245 49,245 50,245 C 51,245 51,245 52,245 C 58,260 60,290 62,335 C 62,342 66,342 68,340 C 72,320 70,270 72,240 C 74,190 72,145 72,95 C 76,90 78,95 82,125 C 82,140 90,140 88,120 C 85,80 80,65 70,62 C 65,60 70,55 70,45 C 70,35 65,20 50,20 Z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  
                  {/* Lats / Back */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Back').level}`}
                    d={muscles.back[0].path}
                    onClick={() => handleMuscleClick('Back')}
                  />
                  {/* Glutes */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Glutes').level}`}
                    d={muscles.back[1].path}
                    onClick={() => handleMuscleClick('Glutes')}
                  />
                  {/* Hamstrings */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Hamstrings').level}`}
                    d={muscles.back[2].path}
                    onClick={() => handleMuscleClick('Hamstrings')}
                  />
                  {/* Calves */}
                  <path 
                    className={`muscle-path recovery-${getMuscleStatus('Calves').level}`}
                    d={muscles.back[3].path}
                    onClick={() => handleMuscleClick('Calves')}
                  />

                  <circle cx="50" cy="35" r="10" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default RecoveryIntelligence;
