import React, { useState } from 'react';
import { 
  TrendingUp, 
  Plus, 
  Trash2, 
  HelpCircle, 
  Zap, 
  Trophy,
  Award
} from 'lucide-react';

function OneRMPredictor({ bench1RM, setBench1RM, lifts, setLifts }) {
  const [selectedLift, setSelectedLift] = useState('bench'); // 'bench', 'deadlift', 'squat'
  const [weightInput, setWeightInput] = useState(80);
  const [repsInput, setRepsInput] = useState(6);
  
  // Historical data logs for each lift to draw in the chart
  const [historyData, setHistoryData] = useState({
    bench: [
      { id: 1, date: 'Apr 12', weight: 70, reps: 8, oneRM: 89 },
      { id: 2, date: 'Apr 26', weight: 75, reps: 6, oneRM: 90 },
      { id: 3, date: 'May 10', weight: 77.5, reps: 6, oneRM: 93 },
      { id: 4, date: 'May 24', weight: 80, reps: 6, oneRM: 96 } // Calculated Epley: 80 * (1 + 6/30) = 96. Epley is w*(1 + r/30). Let's keep it clean
    ],
    deadlift: [
      { id: 1, date: 'Apr 12', weight: 100, reps: 8, oneRM: 127 },
      { id: 2, date: 'Apr 26', weight: 110, reps: 6, oneRM: 132 },
      { id: 3, date: 'May 10', weight: 115, reps: 6, oneRM: 138 },
      { id: 4, date: 'May 24', weight: 120, reps: 5, oneRM: 140 }
    ],
    squat: [
      { id: 1, date: 'Apr 12', weight: 85, reps: 8, oneRM: 108 },
      { id: 2, date: 'Apr 26', weight: 90, reps: 6, oneRM: 108 },
      { id: 3, date: 'May 10', weight: 95, reps: 6, oneRM: 114 },
      { id: 4, date: 'May 24', weight: 100, reps: 5, oneRM: 117 }
    ]
  });

  const [activeHoverPoint, setActiveHoverPoint] = useState(null);

  // Epley formula
  const calcEpley = (w, r) => Math.round(w * (1 + r / 30));
  // Brzycki formula
  const calcBrzycki = (w, r) => Math.round(w / (1.0278 - 0.0278 * r));
  // Lander formula
  const calcLander = (w, r) => Math.round((100 * w) / (101.3 - 2.67123 * r));

  const currentEpley = calcEpley(weightInput, repsInput);
  const currentBrzycki = calcBrzycki(weightInput, repsInput);
  const currentLander = calcLander(weightInput, repsInput);

  // Average of formulas
  const avgOneRM = Math.round((currentEpley + currentBrzycki + currentLander) / 3);

  const handleAddLog = () => {
    if (!weightInput || !repsInput || weightInput <= 0 || repsInput <= 0) {
      alert("Please enter valid weight and repetitions");
      return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const newLog = {
      id: Date.now(),
      date: formattedDate,
      weight: parseFloat(weightInput),
      reps: parseInt(repsInput),
      oneRM: avgOneRM
    };

    setHistoryData(prev => ({
      ...prev,
      [selectedLift]: [...prev[selectedLift], newLog]
    }));

    // Update global app state for dashboard if Bench press is logged
    if (selectedLift === 'bench') {
      setBench1RM(avgOneRM);
    }

    // Update main progress percentage bar values in lifts state
    setLifts(prevLifts => 
      prevLifts.map(l => {
        if (
          (selectedLift === 'bench' && l.name.toLowerCase().includes('bench')) ||
          (selectedLift === 'deadlift' && l.name.toLowerCase().includes('deadlift')) ||
          (selectedLift === 'squat' && l.name.toLowerCase().includes('squat'))
        ) {
          const newWeight = parseFloat(weightInput);
          const newProgress = Math.min(100, Math.round((newWeight / l.limit) * 100));
          return { ...l, currentWeight: newWeight, progressPct: newProgress };
        }
        return l;
      })
    );

    alert(`Successfully added ${newLog.weight}kg x ${newLog.reps} rep(s) to ${selectedLift.toUpperCase()} logs! Predicted 1RM: ${newLog.oneRM}kg`);
  };

  const handleDeleteLog = (liftKey, logId) => {
    setHistoryData(prev => ({
      ...prev,
      [liftKey]: prev[liftKey].filter(log => log.id !== logId)
    }));
  };

  // SVG Chart Computations
  const renderChart = () => {
    const dataPoints = historyData[selectedLift] || [];
    if (dataPoints.length === 0) return <text x="150" y="100" fill="var(--text-secondary)">No data recorded yet.</text>;

    // Width & height of the chart box
    const width = 580;
    const height = 200;
    
    // Find min and max of 1RM to fit the chart y-axis
    const vals = dataPoints.map(d => d.oneRM);
    const maxVal = Math.max(...vals, 100) + 10;
    const minVal = Math.max(0, Math.min(...vals) - 15);
    const range = maxVal - minVal;

    // Build SVG coordinates
    // We space points evenly across X axis
    const pointsCount = dataPoints.length;
    // We add 1 virtual projection point at the end
    const totalSlots = pointsCount; // including projection space
    const xInterval = width / totalSlots;

    const coords = dataPoints.map((d, index) => {
      const x = (index * xInterval) + 40;
      // y-coordinate runs top-to-bottom, so invert it
      const y = height - ((d.oneRM - minVal) / range) * (height - 40) - 20;
      return { ...d, x, y };
    });

    // Generate path command for the historical polyline
    let pathD = '';
    coords.forEach((c, idx) => {
      if (idx === 0) pathD += `M ${c.x} ${c.y}`;
      else pathD += ` L ${c.x} ${c.y}`;
    });

    // Future milestone projection coords
    const lastPoint = coords[coords.length - 1];
    const projectX = lastPoint ? lastPoint.x + xInterval : width - 40;
    // Projection shoots up by e.g. 5% strength gains representing 4 weeks out
    const projectOneRM = lastPoint ? Math.round(lastPoint.oneRM * 1.05) : 100;
    const projectY = lastPoint 
      ? height - ((projectOneRM - minVal) / range) * (height - 40) - 20
      : height / 2;

    return (
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`}>
        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const gridY = height - (ratio * (height - 40)) - 20;
          const valLabel = Math.round(minVal + (ratio * range));
          return (
            <g key={idx}>
              <line 
                x1="40" 
                y1={gridY} 
                x2={width - 20} 
                y2={gridY} 
                stroke="rgba(255,255,255,0.04)" 
                strokeWidth="1" 
              />
              <text 
                x="10" 
                y={gridY + 4} 
                fill="var(--text-muted)" 
                fontSize="10" 
                fontFamily="Outfit"
              >
                {valLabel}kg
              </text>
            </g>
          );
        })}

        {/* The historical lines path */}
        <path 
          d={pathD} 
          fill="none" 
          stroke="var(--color-blue)" 
          strokeWidth="3" 
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.3))' }}
        />

        {/* Projection line (Dotted) */}
        {lastPoint && (
          <line 
            x1={lastPoint.x} 
            y1={lastPoint.y} 
            x2={projectX} 
            y2={projectY} 
            stroke="var(--color-purple)" 
            strokeWidth="3" 
            strokeDasharray="4,4" 
          />
        )}

        {/* Historical Coordinate circles */}
        {coords.map((c, idx) => (
          <g key={c.id}>
            <circle 
              cx={c.x} 
              cy={c.y} 
              r="6" 
              fill={activeHoverPoint === c.id ? '#ffffff' : 'var(--color-blue)'}
              stroke={activeHoverPoint === c.id ? 'var(--color-blue)' : '#ffffff'}
              strokeWidth="2.5"
              style={{ cursor: 'pointer', transition: 'all 0.1s ease' }}
              onMouseEnter={() => setActiveHoverPoint(c)}
              onMouseLeave={() => setActiveHoverPoint(null)}
            />
            {/* Date label underneath */}
            <text 
              x={c.x} 
              y={height - 2} 
              fill="var(--text-secondary)" 
              fontSize="10" 
              textAnchor="middle"
              fontFamily="Inter"
            >
              {c.date}
            </text>
          </g>
        ))}

        {/* Projected point circle */}
        {lastPoint && (
          <g>
            <circle 
              cx={projectX} 
              cy={projectY} 
              r="6" 
              fill="var(--color-purple)" 
              stroke="#ffffff"
              strokeWidth="2"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setActiveHoverPoint({
                id: 'projected',
                date: 'Projected (4 wks)',
                oneRM: projectOneRM,
                x: projectX,
                y: projectY,
                isProjected: true
              })}
              onMouseLeave={() => setActiveHoverPoint(null)}
            />
            <text 
              x={projectX} 
              y={height - 2} 
              fill="var(--color-purple)" 
              fontSize="10" 
              textAnchor="middle"
              fontFamily="Outfit"
              fontWeight="600"
            >
              Projections
            </text>
          </g>
        )}
      </svg>
    );
  };

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">Strength Growth Modeler</span>
          <h1 className="view-title">1RM Predictor</h1>
        </div>
      </div>

      <div className="predictor-layout">
        {/* Left Side: Calculator Panel */}
        <div className="input-calculator-card">
          <h3 className="section-title" style={{ marginBottom: '8px' }}>Log Latest Set</h3>
          
          <div className="input-group">
            <label htmlFor="lift-select">Target Lift</label>
            <select 
              id="lift-select" 
              className="styled-select"
              value={selectedLift}
              onChange={(e) => setSelectedLift(e.target.value)}
            >
              <option value="bench">Bench Press</option>
              <option value="deadlift">Deadlift</option>
              <option value="squat">Squat</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="weight-input">Weight Lifted (kg)</label>
            <input 
              id="weight-input"
              type="number" 
              className="styled-input" 
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="e.g. 80"
            />
          </div>

          <div className="input-group">
            <label htmlFor="reps-input">Reps Completed</label>
            <input 
              id="reps-input"
              type="number" 
              className="styled-input" 
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              placeholder="e.g. 6"
            />
          </div>

          <button 
            className="sync-btn" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
            onClick={handleAddLog}
          >
            <Plus size={16} /> Save to Lift Log
          </button>

          <div style={{ 
            marginTop: 'auto', 
            padding: '16px', 
            backgroundColor: 'rgba(255, 255, 255, 0.01)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={12} color="var(--color-blue)" /> Formula Projections
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Epley formula:</span>
                <strong>{currentEpley} kg</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Brzycki formula:</span>
                <strong>{currentBrzycki} kg</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Lander formula:</span>
                <strong>{currentLander} kg</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Projections Charts & Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="panel-card chart-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="section-title" style={{ margin: 0 }}>Predicted 1-Rep Max Over Time</h3>
              <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-blue)', borderRadius: '50%' }}></span>
                  Historical Log
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', border: '1.5px dashed var(--color-purple)', borderRadius: '50%' }}></span>
                  4-Wk Projection
                </span>
              </div>
            </div>

            {/* Projected values box row */}
            <div className="predicted-metrics">
              <div className="predicted-metric-box">
                <span className="predicted-metric-label">Estimated 1RM</span>
                <div className="predicted-metric-val">{avgOneRM}kg</div>
              </div>
              <div className="predicted-metric-box" style={{ borderColor: 'rgba(139, 92, 246, 0.2)' }}>
                <span className="predicted-metric-label" style={{ color: 'var(--color-purple)' }}>4-Wk Milestone</span>
                <div className="predicted-metric-val" style={{ color: 'var(--color-purple)' }}>
                  {Math.round(avgOneRM * 1.05)}kg
                </div>
              </div>
              <div className="predicted-metric-box">
                <span className="predicted-metric-label">Relative Strength</span>
                <div className="predicted-metric-val" style={{ color: 'var(--color-green)' }}>
                  {(avgOneRM / 82).toFixed(2)}x BW
                </div>
              </div>
            </div>

            {/* SVG Chart Wrapper */}
            <div className="predictor-chart-wrapper">
              {renderChart()}

              {/* Dynamic tooltip on hover */}
              {activeHoverPoint && (
                <div 
                  className="chart-tooltip" 
                  style={{ 
                    left: `${(activeHoverPoint.x / 580) * 100}%`, 
                    top: `${(activeHoverPoint.y / 200) * 100}%`,
                    borderColor: activeHoverPoint.isProjected ? 'var(--color-purple)' : 'var(--color-blue)'
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '0.85rem' }}>
                    {activeHoverPoint.oneRM} kg 1RM
                  </strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {activeHoverPoint.isProjected ? 'Goal Projection' : `${activeHoverPoint.weight}kg x ${activeHoverPoint.reps}`}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* History log rows */}
          <div className="panel-card" style={{ padding: '24px' }}>
            <h3 className="section-title">Lift History & Formula Inputs</h3>
            <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {historyData[selectedLift]?.slice().reverse().map((log) => (
                <div 
                  key={log.id} 
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.01)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{ display: 'flex', gap: '24px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', width: '60px' }}>{log.date}</span>
                    <strong style={{ fontSize: '0.9rem' }}>{log.weight}kg x {log.reps} reps</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-blue)', fontWeight: 'bold' }}>
                      {log.oneRM}kg 1RM
                    </span>
                    <button 
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      onClick={() => handleDeleteLog(selectedLift, log.id)}
                    >
                      <Trash2 size={14} className="hover:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default OneRMPredictor;
