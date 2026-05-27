import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Info, 
  Activity, 
  Trophy, 
  Clock, 
  Flame,
  BrainCircuit
} from 'lucide-react';

function AICoachChat({ recoveryScore, sleepHours, sorenessLevel, hrv, bench1RM }) {
  const [messages, setMessages] = useState([
    {
      sender: 'coach',
      text: `Hello Madhan! I am your APEX AI Training Partner. I've analyzed your wearable sync logs for today:
• Recovery Score: ${recoveryScore}%
• Sleep Cycle: ${sleepHours} hrs
• HRV Baseline: ${hrv} ms

${recoveryScore >= 75 
  ? 'Your CNS is fully primed! Today is optimal for high intensity strength testing. Shall we update your Bench Press target?' 
  : recoveryScore >= 45 
  ? 'Your recovery is moderate. We should target hypertrophy volume today. Let me know if you want a custom routine for Chest/Back.' 
  : 'Your fatigue index is high. I recommend an active recovery mobility session to flush lactic acid. What feels most sore?'}`,
      timestamp: 'Just now'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg = {
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const promptText = chatInput;
    setChatInput('');
    setIsTyping(true);

    // Simulate AI Coach analyzing biometrics + query
    setTimeout(() => {
      setIsTyping(false);
      let coachResponseText = "";
      
      const query = promptText.toLowerCase();

      if (query.includes('depth') || query.includes('squat')) {
        coachResponseText = `Here are my visual coach corrections for your Squat depth:
1. **Ankle Mobility**: Lack of ankle dorsiflexion is the #1 cause of knee cave. Focus on dynamic calf stretches before lifting.
2. **Stance Width**: Widen your heels to shoulder-width and flare your toes outward 20-30° to open up hip sockets.
3. **Bar Alignment**: Keep the bar path over mid-foot. Looking at your camera analysis, you drift forward at the bottom. Keep your chest upright!`;
      } else if (query.includes('safe') || query.includes('train') || query.includes('workout')) {
        if (recoveryScore < 45) {
          coachResponseText = `Given your recovery score is low (${recoveryScore}%) and soreness level is high (${sorenessLevel}/10), I strongly advise against heavy compound loading today. 
          
Doing so increases injury risk by 42% due to compromised stabilizer motor control. Try an **Active Recovery Session** (foam roll, light sled pulls, hip mobility drills) instead to promote local blood flow.`;
        } else {
          coachResponseText = `Absolutely! Your recovery score is solid at ${recoveryScore}%. Your CNS and HRV indicators are healthy. 
          
Today's adaptive recommendation is: **${recoveryScore >= 75 ? 'APEX STRENGTH (Heavy Compound Push)' : 'VOLUME HYPERTROPHY (Upper-Body Hypertrophy split)'}**. You are cleared for high loading.`;
        }
      } else if (query.includes('bench') || query.includes('elbow')) {
        coachResponseText = `Reviewing your Bench Press telemetry:
1. **Elbow Flare**: You flare to 77° at the bottom. Tucking elbows closer to a 45-60° angle shifts stress from the rotator cuff to the sternal pectorals.
2. **Arch & Leg Drive**: Maintain a tight upper back arch. Press your heels hard into the floor at the start of the concentric phase.`;
      } else {
        coachResponseText = `I hear you. As your coach, my recommendation is to align training today with your recovery score of ${recoveryScore}%. 
        
If you want to modify exercises in your schedule, or would like a custom warmup routine for your current soreness level of ${sorenessLevel}/10, just tell me which joints feel tight!`;
      }

      const aiMsg = {
        sender: 'coach',
        text: coachResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    }, 300);
  };

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">AI Gym Partner & Biometrics Analyst</span>
          <h1 className="view-title">AI Coach Chat</h1>
        </div>
      </div>

      <div className="gym-buddy-layout" style={{ height: '540px' }}>
        {/* Left Side: Active Chat Client */}
        <div className="ai-chat-container" style={{ height: '100%' }}>
          <div className="ai-chat-header">
            <div className="ai-coach-info">
              <div className="ai-coach-avatar">
                <BrainCircuit size={22} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Apex Coach (Claude V3)</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--color-green)', borderRadius: '50%' }}></span>
                  Biometrics Hooked
                </span>
              </div>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="chat-message-list" style={{ padding: '24px' }}>
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`chat-msg ${msg.sender === 'coach' ? 'buddy' : 'user'}`}
                style={{ 
                  whiteSpace: 'pre-line',
                  maxWidth: '75%',
                  lineHeight: '1.5',
                  padding: '14px 18px',
                  borderRadius: '16px',
                  borderBottomLeftRadius: msg.sender === 'coach' ? '4px' : '16px',
                  borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px'
                }}
              >
                {msg.text}
                <span style={{ 
                  display: 'block', 
                  fontSize: '0.65rem', 
                  color: 'var(--text-muted)', 
                  marginTop: '8px',
                  textAlign: 'right' 
                }}>
                  {msg.timestamp}
                </span>
              </div>
            ))}
            
            {isTyping && (
              <div className="chat-msg buddy" style={{ width: '80px', display: 'flex', gap: '4px', padding: '14px 18px', justifyContent: 'center' }}>
                <span className="animate-bounce" style={{ width: '6px', height: '6px', backgroundColor: 'var(--text-secondary)', borderRadius: '50%' }}></span>
                <span className="animate-bounce" style={{ width: '6px', height: '6px', backgroundColor: 'var(--text-secondary)', borderRadius: '50%', animationDelay: '0.2s' }}></span>
                <span className="animate-bounce" style={{ width: '6px', height: '6px', backgroundColor: 'var(--text-secondary)', borderRadius: '50%', animationDelay: '0.4s' }}></span>
              </div>
            )}
            
            <div ref={chatEndRef}></div>
          </div>

          {/* Typing Bar */}
          <div className="chat-input-bar" style={{ padding: '16px 24px' }}>
            <input 
              type="text" 
              className="chat-input"
              style={{ padding: '12px 20px', fontSize: '0.9rem' }}
              placeholder="Ask coach: 'Is it safe to train?', 'How to improve squat depth?'..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
            />
            <button 
              className="chat-send-btn" 
              style={{ width: '42px', height: '42px' }}
              onClick={handleSendMessage}
            >
              <Send size={16} />
            </button>
          </div>
        </div>

        {/* Right Side: Biometric Context panel */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', margin: 0 }}>
            <Sparkles size={14} color="var(--color-blue)" /> Coach Context Board
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Context Item 1 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.1)', padding: '10px 14px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Readiness Score</span>
              <strong style={{ 
                color: recoveryScore >= 75 ? 'var(--color-green)' : recoveryScore >= 45 ? 'var(--color-yellow)' : 'var(--color-red)'
              }}>{recoveryScore}%</strong>
            </div>

            {/* Context Item 2 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.1)', padding: '10px 14px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Soreness Quotient</span>
              <strong>{sorenessLevel}/10</strong>
            </div>

            {/* Context Item 3 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.1)', padding: '10px 14px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Resting HRV</span>
              <strong>{hrv} ms</strong>
            </div>

            {/* Context Item 4 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.1)', padding: '10px 14px', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Bench 1RM</span>
              <strong>{bench1RM} kg</strong>
            </div>
          </div>

          <div style={{ 
            marginTop: 'auto', 
            padding: '12px', 
            backgroundColor: 'rgba(59, 130, 246, 0.04)', 
            borderRadius: '10px', 
            border: '1px solid rgba(59, 130, 246, 0.1)',
            display: 'flex',
            gap: '8px',
            fontSize: '0.75rem',
            lineHeight: '1.4',
            color: 'var(--text-secondary)'
          }}>
            <Info size={16} style={{ flexShrink: 0, color: 'var(--color-blue)' }} />
            <span>
              The AI Coach reads your dynamic sensor telemetry in real time to customize its cues, preventing DOMS and optimizing strength adaptation.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default AICoachChat;
