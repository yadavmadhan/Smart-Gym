import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  X, 
  Check, 
  MapPin, 
  Calendar, 
  Dumbbell, 
  Send,
  MessageSquare,
  Sparkles
} from 'lucide-react';

function GymBuddyMatch() {
  const [buddies, setBuddies] = useState([
    {
      id: 1,
      name: 'Sarah',
      age: 27,
      distance: '0.8 miles',
      level: 'Intermediate',
      goals: 'Powerlifting / Squat focus',
      gym: 'Powerhouse Gym',
      time: '6:00 AM - 7:30 AM',
      avatar: 'S',
      avatarColor: 'var(--color-purple)'
    },
    {
      id: 2,
      name: 'Marcus',
      age: 31,
      distance: '1.2 miles',
      level: 'Advanced',
      goals: '5/3/1 Strength Split',
      gym: 'Gold\'s Gym',
      time: '5:30 PM - 7:00 PM',
      avatar: 'M',
      avatarColor: 'var(--color-blue)'
    },
    {
      id: 3,
      name: 'Emily',
      age: 24,
      distance: '2.4 miles',
      level: 'Beginner',
      goals: 'Form refinement & conditioning',
      gym: 'Anytime Fitness',
      time: '7:00 PM - 8:30 PM',
      avatar: 'E',
      avatarColor: 'var(--color-green)'
    }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeState, setSwipeState] = useState(''); // 'swipe-left', 'swipe-right'
  const [matches, setMatches] = useState([
    {
      id: 99,
      name: 'Coach Rick',
      avatar: 'R',
      avatarColor: 'var(--color-orange)',
      chat: [
        { sender: 'buddy', text: 'Hey Madhan! Saw your 1RM bench projection updated. Solid form. Let me know when you want to run that heavy spot!' }
      ]
    }
  ]);
  const [activeMatchId, setActiveMatchId] = useState(99);
  const [chatInput, setChatInput] = useState('');
  const [showMatchOverlay, setShowMatchOverlay] = useState(false);
  const [lastMatchedName, setLastMatchedName] = useState('');

  // Handle swipes
  const handleSwipe = (direction) => {
    if (currentIndex >= buddies.length) return;
    
    setSwipeState(direction === 'right' ? 'swipe-right' : 'swipe-left');
    
    // Check if it's a match (simulate 70% match rate on right swipe)
    const isMatch = direction === 'right' && Math.random() > 0.15; 
    const swipedBuddy = buddies[currentIndex];

    setTimeout(() => {
      if (isMatch) {
        setLastMatchedName(swipedBuddy.name);
        setShowMatchOverlay(true);
        
        // Add to matches state
        const newMatch = {
          id: swipedBuddy.id,
          name: swipedBuddy.name,
          avatar: swipedBuddy.avatar,
          avatarColor: swipedBuddy.avatarColor,
          chat: [
            { sender: 'buddy', text: `It's a Match! Hey Madhan, I usually train at ${swipedBuddy.gym} around ${swipedBuddy.time.split(' - ')[0]}. Down to link up?` }
          ]
        };
        setMatches(prev => [...prev, newMatch]);
        setActiveMatchId(swipedBuddy.id);
      }
      
      setCurrentIndex(prev => prev + 1);
      setSwipeState('');
    }, 100);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    // 1. Add user message
    setMatches(prev => 
      prev.map(m => {
        if (m.id === activeMatchId) {
          return {
            ...m,
            chat: [...m.chat, { sender: 'user', text: chatInput }]
          };
        }
        return m;
      })
    );
    
    const sentMsgText = chatInput;
    setChatInput('');

    // 2. Simulate buddy response after 1.5 seconds
    setTimeout(() => {
      let buddyResponseText = "Nice! Let's do it.";
      const currentMatch = matches.find(m => m.id === activeMatchId);
      const matchName = currentMatch ? currentMatch.name : 'Buddy';
      
      if (sentMsgText.toLowerCase().includes('chest') || sentMsgText.toLowerCase().includes('bench')) {
        buddyResponseText = `Awesome! I was actually planning to bench tomorrow. Let's meet near the free weight racks. What time works?`;
      } else if (sentMsgText.toLowerCase().includes('squat') || sentMsgText.toLowerCase().includes('leg')) {
        buddyResponseText = `Leg day! Count me in. I need a spotter for my heavy squat working sets anyway.`;
      } else {
        buddyResponseText = `Sounds good to me! Let's get a solid lift in. See you then!`;
      }

      setMatches(prev => 
        prev.map(m => {
          if (m.id === activeMatchId) {
            return {
              ...m,
              chat: [...m.chat, { sender: 'buddy', text: buddyResponseText }]
            };
          }
          return m;
        })
      );
    }, 300);
  };

  const activeMatch = matches.find(m => m.id === activeMatchId);
  const currentCard = buddies[currentIndex];

  return (
    <>
      <div className="view-header">
        <div className="view-title-container">
          <span className="view-subtitle">Accountability & Partner Finder</span>
          <h1 className="view-title">Gym Buddy Matching</h1>
        </div>
      </div>

      <div className="gym-buddy-layout">
        {/* Left Side: Swipe Deck */}
        <div className="buddy-swiper-container">
          {currentIndex < buddies.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <div className={`buddy-card ${swipeState}`}>
                <div className="buddy-img-placeholder">
                  <div className="buddy-avatar-lg" style={{ backgroundColor: currentCard.avatarColor }}>
                    {currentCard.avatar}
                  </div>
                  <span className="buddy-match-indicator">92% MATCH</span>
                </div>
                
                <div className="buddy-card-info">
                  <div className="buddy-name-age">
                    {currentCard.name} <span className="buddy-age">{currentCard.age}</span>
                  </div>
                  
                  <div className="buddy-meta-row">
                    <MapPin size={12} color="var(--color-blue)" />
                    <span>{currentCard.distance} away • {currentCard.gym}</span>
                  </div>

                  <div className="buddy-meta-row">
                    <Dumbbell size={12} color="var(--color-green)" />
                    <span>Level: <strong>{currentCard.level}</strong></span>
                  </div>

                  <div className="buddy-meta-row">
                    <Calendar size={12} color="var(--color-purple)" />
                    <span>Prefers: <strong>{currentCard.time}</strong></span>
                  </div>

                  <div className="buddy-tags" style={{ marginTop: '4px' }}>
                    <span className="buddy-tag">{currentCard.goals}</span>
                    <span className="buddy-tag">Spotter needed</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="buddy-swipe-actions">
                <button 
                  className="swipe-action-btn dislike" 
                  onClick={() => handleSwipe('left')}
                  style={{ color: 'var(--color-red)' }}
                >
                  <X size={22} />
                </button>
                <button 
                  className="swipe-action-btn like" 
                  onClick={() => handleSwipe('right')}
                  style={{ color: 'var(--color-green)' }}
                >
                  <Check size={22} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div className="logo-icon" style={{ margin: '0 auto', width: '48px', height: '48px' }}>
                <UserCheck size={24} color="#fff" />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>No More Profiles Nearby</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '280px' }}>
                You have reviewed all active lifting partners in your geofenced area. Check back later or expand your radius!
              </p>
              <button 
                className="milestone-share-btn"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--color-blue)' }}
                onClick={() => setCurrentIndex(0)}
              >
                Reset Search Radius
              </button>
            </div>
          )}

          {/* Match overlay celebration portal */}
          {showMatchOverlay && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 1000, // covers parent constraints
              height: '100%',
              backgroundColor: 'rgba(10, 10, 12, 0.95)',
              zIndex: 50,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '24px',
              padding: '20px',
              animation: 'slideDown 0.3s ease-out'
            }}>
              <div style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-green)'
              }}>
                <Sparkles size={32} />
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800 }}>It's a Match!</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '6px' }}>
                  You and <strong>{lastMatchedName}</strong> have compatible fitness schedules.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  className="sync-btn"
                  onClick={() => setShowMatchOverlay(false)}
                >
                  Message {lastMatchedName}
                </button>
                <button 
                  className="milestone-share-btn"
                  onClick={() => setShowMatchOverlay(false)}
                >
                  Keep Swiping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Chat & Matches Board */}
        <div className="buddies-chat-sidebar">
          <div className="chat-sidebar-header">
            <span>Direct Messages</span>
          </div>

          {/* Matches row list */}
          <div className="matches-list">
            {matches.map((m) => (
              <div 
                key={m.id} 
                className="match-avatar-ring"
                onClick={() => setActiveMatchId(m.id)}
              >
                <div 
                  className="match-avatar" 
                  style={{ 
                    backgroundColor: m.avatarColor,
                    borderColor: activeMatchId === m.id ? 'var(--color-blue)' : 'transparent' 
                  }}
                >
                  {m.avatar}
                </div>
                <div className="match-active-dot"></div>
              </div>
            ))}
          </div>

          {/* Active Chat Conversation */}
          {activeMatch ? (
            <div className="chat-conversation-wrapper">
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Chatting with <strong>{activeMatch.name}</strong>
              </div>
              
              <div className="chat-message-list">
                {activeMatch.chat.map((msg, index) => (
                  <div key={index} className={`chat-msg ${msg.sender}`}>
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="chat-input-bar">
                <input 
                  type="text" 
                  className="chat-input"
                  placeholder={`Send message to ${activeMatch.name}...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                />
                <button className="chat-send-btn" onClick={handleSendMessage}>
                  <Send size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--text-muted)' }}>
              <MessageSquare size={24} />
              <span style={{ fontSize: '0.75rem' }}>Select a match to start planning</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default GymBuddyMatch;
