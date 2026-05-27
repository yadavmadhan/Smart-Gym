import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Play, 
  Pause, 
  Video, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle,
  VideoOff,
  Sparkles
} from 'lucide-react';

function AIFormCoach() {
  const [mode, setMode] = useState('demo'); // 'demo' or 'live'
  const [selectedLift, setSelectedLift] = useState('squat'); // 'squat' or 'bench'
  const [isPlaying, setIsPlaying] = useState(true);
  const [frameIndex, setFrameIndex] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  const [calibrationStep, setCalibrationStep] = useState('idle'); // 'idle', 'calibrating', 'ready'
  const [tempoSpeed, setTempoSpeed] = useState(1); // 1 = normal, 3 = fast
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const liveCanvasRef = useRef(null);
  const animationRef = useRef(null);
  const liveAnimationRef = useRef(null);

  // Demo Animation Configs
  // Frame count: 120 frames (loops back and forth to simulate reps)
  const totalFrames = 120;

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (liveAnimationRef.current) cancelAnimationFrame(liveAnimationRef.current);
      stopCamera();
    };
  }, []);

  // Control demo playback
  useEffect(() => {
    if (isPlaying && mode === 'demo') {
      const render = () => {
        setFrameIndex((prev) => (prev + tempoSpeed) % totalFrames);
        animationRef.current = requestAnimationFrame(render);
      };
      animationRef.current = requestAnimationFrame(render);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, mode, selectedLift, tempoSpeed]);

  // Handle Demo Canvas Drawing
  useEffect(() => {
    if (mode !== 'demo' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background grid lines (representing video frame grids)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Phase: 0 to 60 is descent, 60 to 120 is ascent
    // normalized progress: 0 at top, 1 at bottom
    const t = frameIndex <= 60 
      ? frameIndex / 60 
      : (120 - frameIndex) / 60;
      
    // Smooth ease in-out for realism
    const ease = t * t * (3 - 2 * t);

    if (selectedLift === 'squat') {
      // SQUAT SIMULATION
      const baseHipX = width / 2 - 20;
      const baseHipY = height / 2 - 20;
      const shoulderX = baseHipX - 10;
      const shoulderY = baseHipY - 80 + (ease * 15); // shoulder drops as hips descend
      
      const hipX = baseHipX - (ease * 20); // Hips push backward
      const hipY = baseHipY + (ease * 85); // Hips go down
      
      const kneeX = width / 2 + 35 + (ease * 12); // Knee pushes forward slightly
      const kneeY = height / 2 + 90; // Knee joint remains relatively stable in vertical plane
      
      const ankleX = width / 2 + 30;
      const ankleY = height / 2 + 150;

      // Bar position
      const barX = shoulderX + 2;
      const barY = shoulderY - 8;

      // Squat Depth calculation
      // Angle between Hip-Knee and Knee-Ankle
      // Hip to Knee vector
      const hk = { x: hipX - kneeX, y: hipY - kneeY };
      // Ankle to Knee vector
      const ak = { x: ankleX - kneeX, y: ankleY - kneeY };
      const dot = hk.x * ak.x + hk.y * ak.y;
      const magHk = Math.sqrt(hk.x * hk.x + hk.y * hk.y);
      const magAk = Math.sqrt(ak.x * ak.x + ak.y * ak.y);
      const kneeAngleRad = Math.acos(dot / (magHk * magAk));
      const kneeAngleDeg = Math.round(kneeAngleRad * (180 / Math.PI));

      // Bar Path tracking
      // Draw bar path vertical corridor
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseHipX - 10 + 2, baseHipY - 80 - 8);
      ctx.lineTo(baseHipX - 10 + 2, baseHipY - 80 - 8 + 100);
      ctx.stroke();

      // Draw real bar path line (drift simulation)
      ctx.beginPath();
      ctx.strokeStyle = ease > 0.4 ? 'rgba(239, 68, 68, 0.7)' : 'rgba(16, 185, 129, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      // Bar drift curves forward during bottom half
      const driftOffset = ease > 0.4 ? (ease - 0.4) * 22 : 0; 
      
      ctx.moveTo(baseHipX - 10 + 2, baseHipY - 80 - 8);
      ctx.quadraticCurveTo(
        baseHipX - 10 + 2 - 12, 
        baseHipY - 80 - 8 + 50, 
        baseHipX - 10 + 2 - driftOffset, 
        barY
      );
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // Draw skeleton joints and lines
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Spine & Torso (Shoulder to Hip)
      ctx.strokeStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(hipX, hipY);
      ctx.stroke();

      // Thigh (Hip to Knee)
      ctx.strokeStyle = kneeAngleDeg <= 85 ? 'var(--color-green)' : '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.stroke();

      // Calf (Knee to Ankle)
      ctx.strokeStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      // Foot (Ankle to toes)
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(ankleX, ankleY);
      ctx.lineTo(ankleX + 25, ankleY);
      ctx.stroke();

      // Head
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(shoulderX + 5, shoulderY - 22, 16, 0, Math.PI * 2);
      ctx.fill();

      // Draw barbell plates (circle representation)
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(barX, barY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(barX, barY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(barX, barY, 6, 0, Math.PI * 2);
      ctx.fill();

      // Draw Joint Nodes (dots)
      const joints = [
        { x: shoulderX, y: shoulderY, color: '#60a5fa' },
        { x: hipX, y: hipY, color: '#3b82f6' },
        { x: kneeX, y: kneeY, color: kneeAngleDeg <= 85 ? 'var(--color-green)' : '#3b82f6' },
        { x: ankleX, y: ankleY, color: '#60a5fa' },
        { x: barX, y: barY, color: 'var(--color-orange)' }
      ];

      joints.forEach(j => {
        ctx.fillStyle = j.color;
        ctx.beginPath();
        ctx.arc(j.x, j.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Draw Angles/Metrics text overlays
      // Knee angle display arc
      ctx.beginPath();
      ctx.strokeStyle = kneeAngleDeg <= 85 ? 'rgba(16, 185, 129, 0.5)' : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 3;
      ctx.arc(kneeX, kneeY, 26, Math.PI * 1.1, Math.PI * 1.8);
      ctx.stroke();

      // Text box for Knee Angle
      ctx.fillStyle = 'rgba(10, 10, 12, 0.8)';
      ctx.fillRect(kneeX + 35, kneeY - 15, 80, 24);
      ctx.strokeStyle = kneeAngleDeg <= 85 ? 'var(--color-green)' : 'var(--border-color)';
      ctx.lineWidth = 1;
      ctx.strokeRect(kneeX + 35, kneeY - 15, 80, 24);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Outfit';
      ctx.fillText(`Knee: ${kneeAngleDeg}°`, kneeX + 42, kneeY + 1);

      // Text box for Squat Depth Status
      ctx.fillStyle = kneeAngleDeg <= 85 ? 'rgba(16, 185, 129, 0.9)' : 'rgba(30, 30, 36, 0.9)';
      ctx.fillRect(width / 2 - 70, 30, 140, 30);
      ctx.strokeStyle = kneeAngleDeg <= 85 ? 'var(--color-green)' : 'rgba(255,255,255,0.1)';
      ctx.strokeRect(width / 2 - 70, 30, 140, 30);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText(
        kneeAngleDeg <= 85 ? 'DEPTH ACHIEVED (≤85°)' : 'DESCENDING...', 
        width / 2, 
        49
      );
      ctx.textAlign = 'start'; // Reset

    } else if (selectedLift === 'bench') {
      // BENCH PRESS SIMULATION
      const benchY = height / 2 + 60;
      
      // Bench profile representation
      ctx.fillStyle = '#27272a';
      ctx.fillRect(width / 2 - 140, benchY, 280, 12);
      ctx.fillRect(width / 2 - 80, benchY + 12, 160, 48);

      const torsoX = width / 2;
      const torsoY = benchY - 18;

      const shoulderX = width / 2 - 40;
      const shoulderY = benchY - 24;

      const elbowX = width / 2 - 70 - (ease * 14); // elbows flare outward/downward
      const elbowY = benchY - 10 + (ease * 45);

      const wristX = shoulderX - 10;
      const wristY = shoulderY - 85 + (ease * 85); // moves down to chest

      // Barbell position (aligned with wrist)
      const barX = wristX;
      const barY = wristY - 5;

      // Elbow Flare calculation
      // Angle between Shoulder-Elbow and Elbow-Torso (vertical line)
      // Shoulder to elbow vector
      const se = { x: elbowX - shoulderX, y: elbowY - shoulderY };
      // Vertical downwards vector from shoulder
      const vert = { x: 0, y: 100 };
      const dot = se.x * vert.x + se.y * vert.y;
      const magSe = Math.sqrt(se.x * se.x + se.y * se.y);
      const magVert = 100;
      const flareAngleRad = Math.acos(dot / (magSe * magVert));
      const flareAngleDeg = Math.round(flareAngleRad * (180 / Math.PI));

      // Draw skeleton joints and lines
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Chest/Torso line
      ctx.strokeStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(torsoX, torsoY);
      ctx.lineTo(shoulderX, shoulderY);
      ctx.stroke();

      // Shoulder to Elbow (Upper Arm)
      // High flare angle = red warning
      const isOverFlared = flareAngleDeg > 72;
      ctx.strokeStyle = isOverFlared && ease > 0.5 ? 'var(--color-red)' : '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(elbowX, elbowY);
      ctx.stroke();

      // Elbow to Wrist (Forearm)
      ctx.strokeStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(elbowX, elbowY);
      ctx.lineTo(wristX, wristY);
      ctx.stroke();

      // Head resting on bench
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(width / 2 + 30, shoulderY - 8, 14, 0, Math.PI * 2);
      ctx.fill();

      // Draw barbell bar line extending across chest
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(barX - 110, barY);
      ctx.lineTo(barX + 170, barY);
      ctx.stroke();

      // Draw plates on left and right
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(barX - 110, barY, 22, 0, Math.PI * 2);
      ctx.arc(barX + 170, barY, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(barX - 110, barY, 5, 0, Math.PI * 2);
      ctx.arc(barX + 170, barY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Draw Joint Nodes
      const joints = [
        { x: shoulderX, y: shoulderY, color: '#60a5fa' },
        { x: elbowX, y: elbowY, color: isOverFlared && ease > 0.5 ? 'var(--color-red)' : '#3b82f6' },
        { x: wristX, y: wristY, color: '#60a5fa' }
      ];

      joints.forEach(j => {
        ctx.fillStyle = j.color;
        ctx.beginPath();
        ctx.arc(j.x, j.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Text box for Elbow Flare Angle
      ctx.fillStyle = 'rgba(10, 10, 12, 0.8)';
      ctx.fillRect(elbowX - 90, elbowY - 10, 80, 24);
      ctx.strokeStyle = isOverFlared && ease > 0.5 ? 'var(--color-red)' : 'var(--border-color)';
      ctx.lineWidth = 1;
      ctx.strokeRect(elbowX - 90, elbowY - 10, 80, 24);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Outfit';
      ctx.fillText(`Flare: ${flareAngleDeg}°`, elbowX - 82, elbowY + 6);

      // Text box for status
      const warningVisible = isOverFlared && ease > 0.5;
      ctx.fillStyle = warningVisible ? 'rgba(239, 68, 68, 0.9)' : 'rgba(16, 185, 129, 0.9)';
      ctx.fillRect(width / 2 - 80, 30, 160, 30);
      ctx.strokeStyle = warningVisible ? 'var(--color-red)' : 'var(--color-green)';
      ctx.strokeRect(width / 2 - 80, 30, 160, 30);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText(
        warningVisible ? 'WARNING: ELBOW FLARE' : 'FORM EXCELLENT', 
        width / 2, 
        49
      );
      ctx.textAlign = 'start'; // Reset
    }
  }, [frameIndex, mode, selectedLift]);

  // Start Live Camera Function
  const startCamera = async () => {
    try {
      setMode('live');
      setCalibrationStep('calibrating');
      setCameraActive(true);
      
      // Delay so video element is rendered
      setTimeout(async () => {
        if (!videoRef.current) return;
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 360 } 
        });
        videoRef.current.srcObject = stream;
        
        // Start simulation drawing on live canvas
        startLiveOverlayDrawing();

        // Simulate calibration sequence
        setTimeout(() => {
          setCalibrationStep('ready');
        }, 3000);

      }, 100);

    } catch (err) {
      console.warn("Camera access failed or blocked: ", err);
      alert("Could not access camera. Please make sure camera permissions are enabled, or continue testing using the High-Fidelity Demo simulation.");
      setMode('demo');
      setCameraActive(false);
      setCalibrationStep('idle');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (liveAnimationRef.current) {
      cancelAnimationFrame(liveAnimationRef.current);
    }
    setCameraActive(false);
    setCalibrationStep('idle');
  };

  // Draws a beautiful calibration matrix overlay for Live Camera Mode
  const startLiveOverlayDrawing = () => {
    if (!liveCanvasRef.current) return;
    const canvas = liveCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    let pulse = 0;
    const render = () => {
      pulse = (pulse + 0.05) % (Math.PI * 2);
      const alpha = 0.5 + Math.sin(pulse) * 0.25;

      ctx.clearRect(0, 0, width, height);

      // Draw bounding box scanner
      ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(width / 4, height / 8, width / 2, height * 0.75);

      // Calibration markers corners
      const borderLen = 20;
      const box = { x: width / 4, y: height / 8, w: width / 2, h: height * 0.75 };
      ctx.strokeStyle = 'var(--color-green)';
      ctx.lineWidth = 4;
      
      // Top Left Corner
      ctx.beginPath();
      ctx.moveTo(box.x, box.y + borderLen);
      ctx.lineTo(box.x, box.y);
      ctx.lineTo(box.x + borderLen, box.y);
      ctx.stroke();

      // Top Right Corner
      ctx.beginPath();
      ctx.moveTo(box.x + box.w - borderLen, box.y);
      ctx.lineTo(box.x + box.w, box.y);
      ctx.lineTo(box.x + box.w, box.y + borderLen);
      ctx.stroke();

      // Bottom Left Corner
      ctx.beginPath();
      ctx.moveTo(box.x, box.y + box.h - borderLen);
      ctx.lineTo(box.x, box.y + box.h);
      ctx.lineTo(box.x + borderLen, box.y + box.h);
      ctx.stroke();

      // Bottom Right Corner
      ctx.beginPath();
      ctx.moveTo(box.x + box.w - borderLen, box.y + box.h);
      ctx.lineTo(box.x + box.w, box.y + box.h);
      ctx.lineTo(box.x + box.w, box.y + box.h - borderLen);
      ctx.stroke();

      // Simulated pose skeleton dots (face, shoulders, hands, knees)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.8)';
      const mockPoseJoints = [
        { x: width / 2, y: height / 4 }, // Head
        { x: width / 2 - 40, y: height / 3 + 10 }, // L Shoulder
        { x: width / 2 + 40, y: height / 3 + 10 }, // R Shoulder
        { x: width / 2 - 35, y: height / 2 + 20 }, // L Hip
        { x: width / 2 + 35, y: height / 2 + 20 }, // R Hip
        { x: width / 2 - 45, y: height * 0.7 }, // L Knee
        { x: width / 2 + 45, y: height * 0.7 }  // R Knee
      ];

      mockPoseJoints.forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Draw connection lines
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(mockPoseJoints[1].x, mockPoseJoints[1].y);
      ctx.lineTo(mockPoseJoints[2].x, mockPoseJoints[2].y);
      ctx.lineTo(mockPoseJoints[4].x, mockPoseJoints[4].y);
      ctx.lineTo(mockPoseJoints[3].x, mockPoseJoints[3].y);
      ctx.closePath();
      ctx.stroke();

      // Draw leg connection
      ctx.beginPath();
      ctx.moveTo(mockPoseJoints[3].x, mockPoseJoints[3].y);
      ctx.lineTo(mockPoseJoints[5].x, mockPoseJoints[5].y);
      ctx.moveTo(mockPoseJoints[4].x, mockPoseJoints[4].y);
      ctx.lineTo(mockPoseJoints[6].x, mockPoseJoints[6].y);
      ctx.stroke();

      liveAnimationRef.current = requestAnimationFrame(render);
    };

    liveAnimationRef.current = requestAnimationFrame(render);
  };

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">MediaPipe Computer Vision Assist</span>
          <h1 className="view-title">AI Form Coach</h1>
        </div>
        <div className="header-actions">
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className={`milestone-share-btn ${mode === 'demo' ? 'active' : ''}`}
              style={{ 
                backgroundColor: mode === 'demo' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.05)',
                borderColor: mode === 'demo' ? 'var(--color-blue)' : 'var(--border-color)'
              }}
              onClick={() => {
                stopCamera();
                setMode('demo');
              }}
            >
              <Video size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              High-Fi Demo
            </button>
            <button 
              className={`milestone-share-btn ${mode === 'live' ? 'active' : ''}`}
              style={{ 
                backgroundColor: mode === 'live' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.05)',
                borderColor: mode === 'live' ? 'var(--color-blue)' : 'var(--border-color)'
              }}
              onClick={cameraActive ? stopCamera : startCamera}
            >
              <Camera size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              {cameraActive ? 'Stop Live Feed' : 'Test Live Webcam'}
            </button>
          </div>
        </div>
      </div>

      <div className="form-coach-container">
        {/* Left Side: Video Display Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="video-player-wrapper">
            {mode === 'demo' ? (
              <>
                <canvas 
                  ref={canvasRef} 
                  width={640} 
                  height={360} 
                  style={{ width: '100%', height: '100%', display: 'block', backgroundColor: '#101015' }}
                />
                
                <div className="video-controls">
                  <button className="video-btn" onClick={() => setFrameIndex(0)}>
                    <RotateCcw size={16} />
                  </button>
                  <button className="video-btn primary-btn" onClick={() => setIsPlaying(!isPlaying)}>
                    {isPlaying ? <Pause size={20} fill="#fff" /> : <Play size={20} fill="#fff" style={{ marginLeft: '2px' }} />}
                  </button>
                  <button 
                    className="video-btn" 
                    style={{ fontSize: '0.75rem', fontWeight: 'bold', width: '38px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
                    onClick={() => setTempoSpeed(prev => prev === 1 ? 3 : 1)}
                    title="Toggle Playback Tempo"
                  >
                    {tempoSpeed === 1 ? '1x' : '3x'}
                  </button>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', width: '60px', textAlign: 'center' }}>
                    Frame {frameIndex}/120
                  </span>
                </div>
              </>
            ) : (
              <>
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="camera-feed"
                  style={{ transform: 'scaleX(-1)' }} // Mirror mode
                />
                <canvas 
                  ref={liveCanvasRef} 
                  width={640} 
                  height={360} 
                  className="canvas-overlay"
                />
                
                {calibrationStep === 'calibrating' && (
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'rgba(234, 179, 8, 0.95)',
                    color: '#000',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    boxShadow: 'var(--shadow-md)',
                    animation: 'pulse 1.5s infinite',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <Sparkles size={16} />
                    CALIBRATING STANCE... STAND 6-8 FT AWAY
                  </div>
                )}

                {calibrationStep === 'ready' && (
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'rgba(16, 185, 129, 0.95)',
                    color: '#fff',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <CheckCircle size={16} />
                    POSE LANDMARKS TRACKING STABLE (100% MATCH)
                  </div>
                )}
                
                <div style={{
                  position: 'absolute',
                  bottom: '20px',
                  backgroundColor: 'rgba(18, 18, 22, 0.85)',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}>
                  Live Camera Feed Active • Mirror mode
                </div>
              </>
            )}
          </div>

          {/* Toggle lift selectors for Demo Mode */}
          {mode === 'demo' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="milestone-share-btn"
                style={{ 
                  flex: 1, 
                  backgroundColor: selectedLift === 'squat' ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                  borderColor: selectedLift === 'squat' ? 'var(--color-blue)' : 'var(--border-color)',
                  color: selectedLift === 'squat' ? '#fff' : 'var(--text-secondary)',
                  fontWeight: 600,
                  padding: '12px'
                }}
                onClick={() => {
                  setSelectedLift('squat');
                  setFrameIndex(0);
                }}
              >
                Analyze Squat Depth & Bar Path
              </button>
              <button 
                className="milestone-share-btn"
                style={{ 
                  flex: 1, 
                  backgroundColor: selectedLift === 'bench' ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                  borderColor: selectedLift === 'bench' ? 'var(--color-blue)' : 'var(--border-color)',
                  color: selectedLift === 'bench' ? '#fff' : 'var(--text-secondary)',
                  fontWeight: 600,
                  padding: '12px'
                }}
                onClick={() => {
                  setSelectedLift('bench');
                  setFrameIndex(0);
                }}
              >
                Analyze Bench Press Elbow Flare
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Analytics Feedback Panel */}
        <div className="analytics-panel">
          <h2 className="section-title">Live Form Metrics</h2>

          {selectedLift === 'squat' || mode === 'live' ? (
            <>
              {/* Metric 1 */}
              <div className="form-metric-item">
                <div className="form-metric-header">
                  <span className="form-metric-name">Knee Joint Flexion</span>
                  <span className={`form-metric-value ${frameIndex > 45 && frameIndex < 75 ? 'good' : ''}`}>
                    {mode === 'demo' ? (frameIndex <= 60 ? Math.round(175 - (frameIndex / 60) * 97) : Math.round(78 + ((frameIndex - 60) / 60) * 97)) : '82'}°
                  </span>
                </div>
                <div className="progress-bar-container" style={{ height: '4px' }}>
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: mode === 'demo' ? `${(frameIndex <= 60 ? (frameIndex / 60) : (120 - frameIndex) / 60) * 100}%` : '85%',
                      backgroundColor: 'var(--color-blue)' 
                    }}
                  ></div>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Target: &lt; 90° for full parallel depth.
                </span>
              </div>

              {/* Metric 2 */}
              <div className="form-metric-item">
                <div className="form-metric-header">
                  <span className="form-metric-name">Bar Path Deviation</span>
                  <span className={`form-metric-value ${frameIndex > 40 && frameIndex < 80 ? 'warning' : 'good'}`}>
                    {mode === 'demo' ? (frameIndex > 40 && frameIndex < 80 ? '3.4 cm' : '0.8 cm') : '1.2 cm'}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Drift outside center of gravity shifts load off mid-foot.
                </span>
              </div>

              {/* Metric 3 */}
              <div className="form-metric-item">
                <div className="form-metric-header">
                  <span className="form-metric-name">Bar Speed (Velocity)</span>
                  <span className={`form-metric-value ${tempoSpeed === 1 ? 'good' : 'warning'}`}>
                    {mode === 'demo' ? (tempoSpeed === 1 ? '0.35 m/s' : '1.05 m/s') : '0.42 m/s'}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {tempoSpeed === 1 ? 'Optimal controlled eccentric descent.' : 'Descent too rapid! Slow down negative for muscular hypertrophy.'}
                </span>
              </div>

              {/* Form Feedback Alert Box */}
              {mode === 'demo' && frameIndex > 45 && frameIndex < 75 ? (
                <div className="alert-message success">
                  <CheckCircle size={28} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Depth Achieved!</strong> Hip crease went below the top of the knee. Glute and quad loading optimized.
                  </div>
                </div>
              ) : null}

              {mode === 'demo' && frameIndex > 30 && frameIndex < 90 ? (
                <div className="alert-message warning">
                  <AlertTriangle size={28} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Slight Bar Drift Forward:</strong> Hips rising faster than chest causes the bar path to drift forward. Keep chest upright.
                  </div>
                </div>
              ) : (
                <div className="alert-message success" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--color-blue)' }}>
                  <Sparkles size={28} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Pose Coach active:</strong> Stand sideways to camera for optimal barbell path tracking.
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Bench metrics */}
              <div className="form-metric-item">
                <div className="form-metric-header">
                  <span className="form-metric-name">Elbow Angle to Torso</span>
                  <span className={`form-metric-value ${frameIndex > 35 && frameIndex < 85 ? 'bad' : 'good'}`}>
                    {frameIndex <= 60 ? Math.round(45 + (frameIndex / 60) * 32) : Math.round(77 - ((frameIndex - 60) / 60) * 32)}°
                  </span>
                </div>
                <div className="progress-bar-container" style={{ height: '4px' }}>
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: `${(frameIndex <= 60 ? (frameIndex / 60) : (120 - frameIndex) / 60) * 100}%`,
                      backgroundColor: frameIndex > 35 && frameIndex < 85 ? 'var(--color-red)' : 'var(--color-green)'
                    }}
                  ></div>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Optimal flare is 45° to 60°. Flaring &gt; 75° puts shoulders at risk.
                </span>
              </div>

              <div className="form-metric-item">
                <div className="form-metric-header">
                  <span className="form-metric-name">Bar Velocity (Eccentric)</span>
                  <span className={`form-metric-value ${tempoSpeed === 1 ? 'good' : 'warning'}`}>
                    {tempoSpeed === 1 ? '0.28 m/s' : '0.84 m/s'}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {tempoSpeed === 1 ? 'Slow, controlled negative (0.2 - 0.4 m/s) maximizes muscle tension.' : 'Negative descent too fast! Reduce speed to protect shoulder rotator cuffs.'}
                </span>
              </div>

              {frameIndex > 35 && frameIndex < 85 ? (
                <div className="alert-message warning" style={{ backgroundColor: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.15)', color: 'var(--color-red)' }}>
                  <AlertTriangle size={28} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Warning: Excessive Flare!</strong> Your elbows are flaring out to 77°. Keep elbows tucked to protect your rotator cuffs.
                  </div>
                </div>
              ) : (
                <div className="alert-message success">
                  <CheckCircle size={28} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Good bar control:</strong> Eccentric descend path is highly stable.
                  </div>
                </div>
              )}
            </>
          )}

          <div style={{ 
            marginTop: 'auto', 
            padding: '12px', 
            backgroundColor: 'rgba(255, 255, 255, 0.02)', 
            borderRadius: '10px', 
            border: '1px dashed var(--border-color)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)'
          }}>
            <HelpCircle size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-blue)' }} />
            <span>
              Pose analyzer computes angles relative to your spinal vector and ankle coordinates. Accuracy is optimized when phone camera is level at hip height.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default AIFormCoach;
