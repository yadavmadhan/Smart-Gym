import React, { useState } from 'react';
import { 
  Sparkles, 
  Moon, 
  Activity, 
  Dumbbell, 
  RotateCcw,
  CheckCircle2,
  Watch,
  Flame,
  AlertCircle
} from 'lucide-react';

function AdaptiveProgram({
  sleepHours,
  setSleepHours,
  sorenessLevel,
  setSorenessLevel,
  hrv,
  setHrv,
  recoveryScore,
  isSynced,
  setIsSynced
}) {
  // Local state to keep track of checked/completed sets
  // Structure: { 'exercise-id-set-index': true/false }
  const [completedSets, setCompletedSets] = useState({});

  const toggleSet = (exerciseId, setIdx) => {
    const key = `${exerciseId}-${setIdx}`;
    setCompletedSets(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Get workout template based on recovery score
  const getWorkoutTemplate = (score) => {
    if (score >= 75) {
      return {
        type: 'elite',
        title: 'APEX STRENGTH (Heavy Compound / Overreach)',
        description: 'Your recovery metrics are elite! Central nervous system is primed for high loading. Perfect day to push limits and test 1RM projections.',
        duration: '75 mins',
        focus: 'CNS Strength & Power',
        exercises: [
          { id: 'ex1', name: 'Barbell Bench Press', sets: 4, reps: '4', weight: '80kg', target: 'Chest / Anterior Delts' },
          { id: 'ex2', name: 'Weighted Pull-ups', sets: 3, reps: '5', weight: '+10kg', target: 'Lats / Biceps' },
          { id: 'ex3', name: 'Barbell Overhead Press', sets: 3, reps: '6', weight: '50kg', target: 'Shoulders / Triceps' },
          { id: 'ex4', name: 'Heavy Barbell Rows', sets: 3, reps: '6', weight: '70kg', target: 'Upper Back / Grip' }
        ]
      };
    } else if (score >= 45) {
      return {
        type: 'moderate',
        title: 'VOLUME HYPERTROPHY (Moderate Load Split)',
        description: 'Recovery is stable. Today is optimized for volume hypertrophy (muscle building) with controlled tempos and moderate loading.',
        duration: '60 mins',
        focus: 'Hypertrophy & Muscular Endurance',
        exercises: [
          { id: 'ex1', name: 'Dumbbell Flat Bench Press', sets: 4, reps: '10', weight: '28kg', target: 'Chest / Triceps' },
          { id: 'ex2', name: 'Wide Grip Lat Pulldown', sets: 3, reps: '10', weight: '60kg', target: 'Upper Back / Lats' },
          { id: 'ex3', name: 'Incline Dumbbell Flyes', sets: 3, reps: '12', weight: '16kg', target: 'Pectorals' },
          { id: 'ex4', name: 'Seated Cable Row', sets: 3, reps: '10', weight: '55kg', target: 'Mid-Back / Rhomboids' }
        ]
      };
    } else {
      return {
        type: 'low',
        title: 'ACTIVE RECOVERY & MOBILITY (Joint Decompression)',
        description: 'Soreness is high or HRV is low. High intensity is contraindicated. Focus on joint decompression, mobility, core alignment, and aerobic flushing.',
        duration: '45 mins',
        focus: 'Bloodflow & Joint Mobility',
        exercises: [
          { id: 'ex1', name: 'Foam Rolling & Joint Flow', sets: 1, reps: '15 mins', weight: 'Bodyweight', target: 'Myofascial Release' },
          { id: 'ex2', name: 'Light Kettlebell Goblet Squat', sets: 3, reps: '12', weight: '16kg', target: 'Hip Mobility / Blood flow' },
          { id: 'ex3', name: 'TRX Inverted Rows', sets: 3, reps: '10', weight: 'Bodyweight', target: 'Mid-Back Control' },
          { id: 'ex4', name: 'Hanging Knee Raises & Core', sets: 3, reps: '15', weight: 'Bodyweight', target: 'Core Stabilization' }
        ]
      };
    }
  };

  const workout = getWorkoutTemplate(recoveryScore);

  // Quick reset to average values
  const handleResetSliders = () => {
    setSleepHours(7.5);
    setSorenessLevel(4);
    setHrv(64);
    setIsSynced(false);
  };

  // Mock auto wearable sync
  const handleWearableSync = () => {
    // Generate realistic athletic readings
    setSleepHours(8.2);
    setSorenessLevel(2);
    setHrv(78);
    setIsSynced(true);
  };

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">CNS & HRV Recovery Adjustments</span>
          <h1 className="view-title">Adaptive Program Engine</h1>
        </div>
        <div className="header-actions">
          <button 
            className="milestone-share-btn"
            style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', borderColor: 'rgba(59, 130, 246, 0.2)' }}
            onClick={isSynced ? handleResetSliders : handleWearableSync}
          >
            <Watch size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            {isSynced ? 'Disconnect Watch' : 'Sync Fitbit / Apple Health'}
          </button>
        </div>
      </div>

      <div className="adaptive-engine-layout">
        {/* Left Side: Recovery Metrics Adjuster */}
        <div className="sliders-panel">
          <h3 className="section-title" style={{ marginBottom: '8px' }}>Recovery Inputs</h3>

          {/* Sync Status Badge */}
          {isSynced ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.15)',
              padding: '10px 14px',
              borderRadius: '10px',
              fontSize: '0.8rem',
              color: 'var(--color-green)'
            }}>
              <CheckCircle2 size={16} />
              <span>HRV & Sleep Auto-Synced via Apple Health</span>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(234, 179, 8, 0.08)',
              border: '1px solid rgba(234, 179, 8, 0.15)',
              padding: '10px 14px',
              borderRadius: '10px',
              fontSize: '0.8rem',
              color: 'var(--color-yellow)'
            }}>
              <AlertCircle size={16} />
              <span>Manual input override active</span>
            </div>
          )}

          {/* Slider 1: Sleep */}
          <div className="slider-group">
            <div className="slider-header">
              <span>Sleep Hours</span>
              <span className="slider-value">{sleepHours} hrs</span>
            </div>
            <input 
              type="range" 
              min="4" 
              max="10" 
              step="0.1" 
              value={sleepHours}
              onChange={(e) => {
                setSleepHours(parseFloat(e.target.value));
                setIsSynced(false);
              }}
              className="range-input"
            />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Moon size={10} /> Target: 8.0 - 8.5 hours for muscle synthesis
            </span>
          </div>

          {/* Slider 2: Soreness */}
          <div className="slider-group">
            <div className="slider-header">
              <span>Muscle Soreness</span>
              <span className="slider-value" style={{ color: sorenessLevel > 6 ? 'var(--color-red)' : 'var(--color-blue)' }}>
                {sorenessLevel}/10
              </span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              step="1" 
              value={sorenessLevel}
              onChange={(e) => {
                setSorenessLevel(parseInt(e.target.value));
                setIsSynced(false);
              }}
              className="range-input"
            />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              1 = Fully fresh, 10 = Severe fatigue / DOMS
            </span>
          </div>

          {/* Slider 3: HRV */}
          <div className="slider-group">
            <div className="slider-header">
              <span>Heart Rate Variability (HRV)</span>
              <span className="slider-value">{hrv} ms</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="110" 
              step="1" 
              value={hrv}
              onChange={(e) => {
                setHrv(parseInt(e.target.value));
                setIsSynced(false);
              }}
              className="range-input"
            />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Activity size={10} /> Parasympathetic nervous system indicator
            </span>
          </div>

          {/* Recovery Score Circle Display */}
          <div className="recovery-score-display">
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              CNS READINESS SCORE
            </span>
            <div className={`score-circle ${recoveryScore >= 75 ? 'green' : recoveryScore >= 45 ? 'yellow' : 'red'}`}>
              {recoveryScore}%
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 500, color: recoveryScore >= 75 ? 'var(--color-green)' : recoveryScore >= 45 ? 'var(--color-yellow)' : 'var(--color-red)' }}>
              {recoveryScore >= 75 ? 'Optimal (Load heavy)' : recoveryScore >= 45 ? 'Fair (Volume lift)' : 'Fatigued (Active recovery)'}
            </span>
          </div>

          {/* Reset button */}
          {!isSynced && (
            <button 
              className="milestone-share-btn"
              style={{ width: '100%', border: 'none', background: 'rgba(255,255,255,0.03)' }}
              onClick={handleResetSliders}
            >
              <RotateCcw size={12} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Reset manual inputs
            </button>
          )}
        </div>

        {/* Right Side: Adaptive Workout Program Output */}
        <div className="program-output-panel">
          <div className="workout-plan-header">
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--color-blue)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={12} /> Regenerated Workout Plan
              </span>
              <h2 className="feature-title" style={{ fontSize: '1.25rem', marginTop: '4px' }}>{workout.title}</h2>
            </div>
            <span className="regenerate-badge">Auto-Adapted</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            {workout.description}
          </p>

          <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <div><span style={{ color: 'var(--text-secondary)' }}>Focus:</span> <strong style={{ color: 'var(--color-blue)' }}>{workout.focus}</strong></div>
            <div><span style={{ color: 'var(--text-secondary)' }}>Est. Duration:</span> <strong>{workout.duration}</strong></div>
            <div><span style={{ color: 'var(--text-secondary)' }}>Split Type:</span> <strong style={{ color: workout.type === 'elite' ? 'var(--color-green)' : workout.type === 'moderate' ? 'var(--color-blue)' : 'var(--color-orange)' }}>{workout.type.toUpperCase()}</strong></div>
          </div>

          <h3 className="section-title" style={{ fontSize: '0.8rem', marginBottom: '0' }}>Today's Exercises</h3>

          <div className="exercise-list">
            {workout.exercises.map((ex) => (
              <div key={ex.id} className="exercise-card">
                <div className="exercise-info">
                  <span className="exercise-name">{ex.name}</span>
                  <span className="exercise-target">{ex.target} • {ex.weight}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="exercise-sets">
                    {Array.from({ length: ex.sets }).map((_, index) => {
                      const isCompleted = completedSets[`${ex.id}-${index}`];
                      return (
                        <div 
                          key={index} 
                          className={`set-bubble ${isCompleted ? 'completed' : ''}`}
                          onClick={() => toggleSet(ex.id, index)}
                        >
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{ex.reps}</span>
                          <span className="set-bubble-label">set {index+1}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button 
              className="sync-btn"
              onClick={() => {
                alert('Workout logged! Streaks incremented and recovery demands updated.');
              }}
            >
              <Dumbbell size={16} /> Log Workout
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdaptiveProgram;
