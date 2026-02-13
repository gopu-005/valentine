import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

function App() {
  const [yesScale, setYesScale] = useState(1);
  const [noScale, setNoScale] = useState(1);
  const [showResult, setShowResult] = useState(false);
  const [noPosition, setNoPosition] = useState({ left: '62%', top: '50%' });
  const [hearts, setHearts] = useState([]);
  const [showGiftBox, setShowGiftBox] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [showPhotos, setShowPhotos] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});
  const [noClickCount, setNoClickCount] = useState(0);
  
  const confettiCanvasRef = useRef(null);
  const zoneRef = useRef(null);
  const noBtnRef = useRef(null);
  const confettiInstanceRef = useRef(null);
  const heartIntervalRef = useRef(null);
  const countdownRef = useRef(null);

  useEffect(() => {
    const confettiCanvas = confettiCanvasRef.current;
    
    const resizeConfettiCanvas = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      confettiCanvas.width = Math.floor(window.innerWidth * dpr);
      confettiCanvas.height = Math.floor(window.innerHeight * dpr);
      confettiCanvas.style.width = "100vw";
      confettiCanvas.style.height = "100vh";
    };

    resizeConfettiCanvas();
    window.addEventListener("resize", resizeConfettiCanvas);
    window.addEventListener("orientationchange", () => setTimeout(resizeConfettiCanvas, 150));

    confettiInstanceRef.current = confetti.create(confettiCanvas, {
      resize: false,
      useWorker: true
    });

    return () => {
      window.removeEventListener("resize", resizeConfettiCanvas);
      window.removeEventListener("orientationchange", resizeConfettiCanvas);
      if (heartIntervalRef.current) clearInterval(heartIntervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  // Floating hearts effect
  const startFloatingHearts = () => {
    const colors = ['#ff1f68', '#ff6b9d', '#ffb6d1'];
    
    const createHeart = () => {
      const id = Date.now() + Math.random();
      const heart = {
        id,
        left: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 12 + Math.random() * 16,
        duration: 3 + Math.random() * 2
      };
      setHearts(prev => [...prev, heart]);
      
      // Remove heart after animation
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== id));
      }, heart.duration * 1000);
    };

    // Create hearts continuously
    heartIntervalRef.current = setInterval(createHeart, 200);
    
    // Create initial burst
    for (let i = 0; i < 15; i++) {
      setTimeout(createHeart, i * 50);
    }
  };

  const fullScreenConfetti = () => {
    const end = Date.now() + 1600;

    const frame = () => {
      confettiInstanceRef.current({
        particleCount: 12,
        spread: 90,
        startVelocity: 45,
        ticks: 180,
        origin: { x: Math.random(), y: Math.random() * 0.3 }
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();

    setTimeout(() => {
      confettiInstanceRef.current({
        particleCount: 300,
        spread: 140,
        startVelocity: 60,
        ticks: 220,
        origin: { x: 0.5, y: 0.55 }
      });
    }, 300);
  };

  const growYes = () => {
    setYesScale(prev => Math.min(4.0, prev + 0.22));
    setNoScale(prev => Math.max(0.3, prev - 0.08));
  };

  const clamp = (n, min, max) => {
    return Math.max(min, Math.min(max, n));
  };

  const moveNo = (px, py) => {
    const z = zoneRef.current.getBoundingClientRect();
    const b = noBtnRef.current.getBoundingClientRect();

    let dx = (b.left + b.width / 2) - px;
    let dy = (b.top + b.height / 2) - py;
    let mag = Math.hypot(dx, dy) || 1;
    dx /= mag;
    dy /= mag;

    let newLeft = (b.left - z.left) + dx * 150;
    let newTop = (b.top - z.top) + dy * 150;

    newLeft = clamp(newLeft, 0, z.width - b.width);
    newTop = clamp(newTop, 0, z.height - b.height);

    setNoPosition({ left: `${newLeft}px`, top: `${newTop}px` });
    growYes();
  };

  const handleZonePointerMove = (e) => {
    const b = noBtnRef.current.getBoundingClientRect();
    const d = Math.hypot(
      (b.left + b.width / 2) - e.clientX,
      (b.top + b.height / 2) - e.clientY
    );
    if (d < 140) moveNo(e.clientX, e.clientY);
  };

  const handleNoClick = (e) => {
    e.preventDefault();
    // On mobile, clicking No makes Yes grow bigger
    setNoClickCount(prev => prev + 1);
    setYesScale(prev => Math.min(4.0, prev + 0.35));
    setNoScale(prev => Math.max(0.3, prev - 0.15));
    
    // Move No button to random position
    const zone = zoneRef.current;
    if (zone) {
      const zoneRect = zone.getBoundingClientRect();
      const btnRect = noBtnRef.current.getBoundingClientRect();
      const maxLeft = zoneRect.width - btnRect.width;
      const maxTop = zoneRect.height - btnRect.height;
      const newLeft = Math.random() * maxLeft;
      const newTop = Math.random() * maxTop;
      setNoPosition({ left: `${newLeft}px`, top: `${newTop}px` });
    }
  };

  const handleCardFlip = (index) => {
    setFlippedCards(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const startCountdown = () => {
    setShowGiftBox(true);
    setCountdown(10);
    
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          setShowPhotos(true);
          setShowGiftBox(false);
          fullScreenConfetti();
          startFloatingHearts();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleYesClick = () => {
    setShowResult(true);
    startCountdown();
    const resizeConfettiCanvas = () => {
      const confettiCanvas = confettiCanvasRef.current;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      confettiCanvas.width = Math.floor(window.innerWidth * dpr);
      confettiCanvas.height = Math.floor(window.innerHeight * dpr);
      confettiCanvas.style.width = "100vw";
      confettiCanvas.style.height = "100vh";
    };
    resizeConfettiCanvas();
  };

  return (
    <>
      <style>{`
        :root {
          --bg1: #ffd6e7;
          --bg2: #ffeef6;
          --card: #ffffffee;
          --yes: #ff3b7a;
          --yesHover: #ff1f68;
        }

        * { box-sizing: border-box; }

        body {
          margin: 0;
          min-height: 100svh;
          display: grid;
          place-items: center;
          background: radial-gradient(circle at top, var(--bg2), var(--bg1));
          font-family: 'Segoe UI', system-ui, sans-serif;
          overflow-x: hidden;
          overflow-y: auto;
          padding: 16px;
        }

        body::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 20%, rgba(255, 107, 157, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 182, 209, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 40% 70%, rgba(255, 59, 122, 0.1) 0%, transparent 40%);
          pointer-events: none;
          z-index: -1;
        }

        #confettiCanvas {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          pointer-events: none;
          z-index: 9999;
        }

        .card {
          width: min(720px, 92vw);
          padding: 36px 28px;
          background: var(--card);
          backdrop-filter: blur(12px);
          border-radius: 28px;
          text-align: center;
          box-shadow: 
            0 20px 60px rgba(255, 59, 122, 0.15),
            0 8px 24px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(255, 182, 209, 0.4);
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(
            45deg,
            transparent 40%,
            rgba(255, 255, 255, 0.1) 50%,
            transparent 60%
          );
          animation: shimmer 3s infinite;
          pointer-events: none;
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%) rotate(45deg); }
          100% { transform: translateX(100%) rotate(45deg); }
        }

        .decorative-hearts {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .mini-heart {
          position: absolute;
          opacity: 0.15;
          animation: float 6s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(10deg); }
        }

        .art {
          width: min(280px, 80vw);
          margin: 0 auto 16px;
          display: block;
          filter: drop-shadow(0 12px 20px rgba(255, 59, 122, 0.25));
          animation: gentleBounce 2s ease-in-out infinite;
        }

        @keyframes gentleBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        h1 {
          font-size: clamp(28px, 4.5vw, 48px);
          margin: 16px 0 24px;
          background: linear-gradient(135deg, #ff3b7a, #ff6b9d, #ff1f68);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-shadow: none;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .subtitle {
          font-size: 20px;
          color: #ff6b9d;
          margin-bottom: 20px;
          opacity: 0.9;
        }

        .button-zone {
          position: relative;
          width: min(520px, 92%);
          height: 150px;
          margin: 0 auto;
          touch-action: none;
        }

        button {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          padding: 18px 32px;
          font-size: 18px;
          font-weight: 800;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          box-shadow: 
            0 10px 30px rgba(0, 0, 0, 0.15),
            0 4px 12px rgba(255, 59, 122, 0.3);
          user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: transform .15s ease, background .15s ease, box-shadow .15s ease;
          z-index: 10;
        }

        #yesBtn {
          left: 18%;
          background: linear-gradient(135deg, var(--yes), #ff6b9d);
          color: #fff;
          text-shadow: 0 1px 2px rgba(0,0,0,0.2);
        }
        #yesBtn:hover { 
          background: linear-gradient(135deg, var(--yesHover), #ff5588);
          box-shadow: 
            0 14px 40px rgba(255, 59, 122, 0.4),
            0 6px 16px rgba(255, 59, 122, 0.3);
        }

        #noBtn {
          left: 62%;
          background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
          color: #64748b;
          z-index: 5;
        }

        #noBtn:hover {
          background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
        }

        .hint {
          margin-top: 14px;
          font-size: 14px;
          color: #ff6b9d;
          font-style: italic;
        }

        .result {
          display: none;
          margin-top: 24px;
          animation: pop .4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
        }

        .result.show {
          display: block;
        }

        .result h3 {
          font-size: clamp(34px, 5vw, 18px);
          margin: 10px 0;
          background: linear-gradient(135deg, #fd0352, #ef5fff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hearts-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
          overflow: hidden;
        }

        .floating-heart {
          position: absolute;
          bottom: -50px;
          animation: floatUp linear forwards;
          opacity: 0.7;
        }

        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(0deg) scale(1);
            opacity: 0.7;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(-100vh) rotate(360deg) scale(0.5);
            opacity: 0;
          }
        }

        .collage {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-template-rows: repeat(2, 1fr);
          gap: 12px;
          width: min(520px, 90vw);
          margin: 24px auto 0;
          position: relative;
          z-index: 2;
        }

        @keyframes borderFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .collage-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #ffd6e7, #ffb6d1, #ffc8dd);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ff3b7a;
          font-size: 14px;
          font-weight: 600;
        }

        @keyframes pop {
          from { transform: scale(.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        /* Gift Box Styles */
        .gift-box-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          animation: pop 0.5s ease;
        }

        .gift-box {
          width: 150px;
          height: 150px;
          position: relative;
          animation: wobble 0.5s ease-in-out infinite;
        }

        @keyframes wobble {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }

        .gift-box-body {
          width: 100%;
          height: 80%;
          background: linear-gradient(135deg, #ff3b7a, #ff6b9d);
          border-radius: 8px;
          position: absolute;
          bottom: 0;
          box-shadow: 0 10px 30px rgba(255, 59, 122, 0.4);
        }

        .gift-box-lid {
          width: 110%;
          height: 30%;
          background: linear-gradient(135deg, #ff1f68, #ff4d7d);
          border-radius: 8px;
          position: absolute;
          top: 0;
          left: -5%;
          animation: lidShake 0.3s ease-in-out infinite;
        }

        @keyframes lidShake {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        .gift-ribbon-v {
          width: 20px;
          height: 100%;
          background: linear-gradient(180deg, #ffd700, #ffec8b);
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }

        .gift-ribbon-h {
          width: 100%;
          height: 20px;
          background: linear-gradient(90deg, #ffd700, #ffec8b);
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
        }

        .gift-bow {
          width: 50px;
          height: 30px;
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
        }

        .gift-bow::before,
        .gift-bow::after {
          content: '';
          width: 25px;
          height: 25px;
          background: linear-gradient(135deg, #ffd700, #ffec8b);
          border-radius: 50% 50% 50% 0;
          position: absolute;
          top: 0;
        }

        .gift-bow::before {
          left: 0;
          transform: rotate(-45deg);
        }

        .gift-bow::after {
          right: 0;
          transform: rotate(45deg) scaleX(-1);
        }

        .countdown-timer {
          margin-top: 30px;
          font-weight: 800;
          color: #ff3b7a;
          text-shadow: 0 2px 10px rgba(255, 59, 122, 0.3);
          animation: pulse 1s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .countdown-text {
          font-size: 16px;
          color: #ff6b9d;
          margin-bottom: 10px;
        }

        /* Flip Card Styles */
        .collage-item {
          aspect-ratio: 1;
          overflow: visible;
          border-radius: 16px;
          position: relative;
          perspective: 1000px;
          cursor: pointer;
        }

        .collage-item::before {
          display: none;
        }

        .flip-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
          border-radius: 16px;
        }

        .collage-item.flipped .flip-card-inner {
          transform: rotateY(180deg);
        }

        .flip-card-front,
        .flip-card-back {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          border-radius: 16px;
          overflow: hidden;
        }

        .flip-card-front {
          background: linear-gradient(135deg, #ff6b9d, #ff3b7a);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          color: white;
          font-weight: 700;
          box-shadow: 0 8px 25px rgba(255, 59, 122, 0.35);
          border: 3px solid rgba(255, 255, 255, 0.3);
        }

        .flip-card-front::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 16px;
          padding: 3px;
          background: linear-gradient(135deg, #ff6b9d, #ff1f68, #ff6b9d, #ff1f68);
          background-size: 300% 300%;
          animation: borderFlow 3s ease infinite;
          -webkit-mask: 
            linear-gradient(#fff 0 0) content-box, 
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }

        .tap-icon {
          font-size: 32px;
          margin-bottom: 8px;
          animation: tapBounce 1.5s ease-in-out infinite;
        }

        @keyframes tapBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        .tap-text {
          font-size: 12px;
          opacity: 0.9;
        }

        .flip-card-back {
          transform: rotateY(180deg);
          box-shadow: 0 8px 25px rgba(255, 59, 122, 0.35);
        }

        .flip-card-back::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 16px;
          padding: 3px;
          background: linear-gradient(135deg, #ff6b9d, #ff1f68, #ff6b9d, #ff1f68);
          background-size: 300% 300%;
          animation: borderFlow 3s ease infinite;
          -webkit-mask: 
            linear-gradient(#fff 0 0) content-box, 
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }

        .flip-card-back img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .collage.burst-in .collage-item {
          animation: burstIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          opacity: 0;
        }

        .collage.burst-in .collage-item:nth-child(1) { animation-delay: 0s; }
        .collage.burst-in .collage-item:nth-child(2) { animation-delay: 0.1s; }
        .collage.burst-in .collage-item:nth-child(3) { animation-delay: 0.2s; }
        .collage.burst-in .collage-item:nth-child(4) { animation-delay: 0.3s; }
        .collage.burst-in .collage-item:nth-child(5) { animation-delay: 0.4s; }
        .collage.burst-in .collage-item:nth-child(6) { animation-delay: 0.5s; }

        @keyframes burstIn {
          0% {
            opacity: 0;
            transform: scale(0) rotate(-20deg) translateY(100px);
          }
          60% {
            transform: scale(1.1) rotate(5deg) translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0deg) translateY(0);
          }
        }

        .collage-item:hover {
          z-index: 10;
        }

        .collage-item:nth-child(1) {
          grid-column: span 2;
          grid-row: span 2;
        }

        .collage-item:nth-child(1) .tap-icon {
          font-size: 48px;
        }

        .collage-item:nth-child(1) .tap-text {
          font-size: 14px;
        }

        /* Kissing Couple Art */
        .kissing-art {
          width: min(320px, 85vw);
          margin: 0 auto 20px;
          display: block;
          filter: drop-shadow(0 10px 20px rgba(255, 59, 122, 0.25));
        }

        .art-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        /* Mobile Responsive Styles */
        @media (max-width: 600px) {
          .card {
            padding: 24px 16px;
            width: 95vw;
            border-radius: 20px;
          }

          h1 {
            font-size: clamp(22px, 5vw, 32px);
            margin: 12px 0 16px;
          }

          .subtitle {
            font-size: 16px;
          }

          .art {
            width: min(200px, 70vw);
          }

          .kissing-art {
            width: min(240px, 75vw);
          }

          .button-zone {
            height: 120px;
            width: 100%;
          }

          button {
            padding: 14px 24px;
            font-size: 16px;
          }

          #yesBtn {
            left: 10%;
          }

          #noBtn {
            left: 55%;
          }

          .collage {
            grid-template-columns: repeat(2, 1fr);
            grid-template-rows: auto;
            gap: 10px;
            width: 100%;
            max-width: 100%;
            padding: 0 8px;
          }

          .collage-item {
            aspect-ratio: 1;
          }

          .collage-item:nth-child(1) {
            grid-column: span 2;
            grid-row: span 1;
            aspect-ratio: 4/3;
            min-height: 200px;
          }

          .collage-item:nth-child(6) {
            display: none;
          }

          .collage-item:nth-child(1) .tap-icon {
            font-size: 36px;
          }

          .tap-icon {
            font-size: 24px;
          }

          .tap-text {
            font-size: 10px;
          }

          .gift-box {
            width: 120px;
            height: 120px;
          }

          .gift-box-container {
            padding: 20px;
          }

          .countdown-timer {
            margin-top: 20px;
          }

          .result h3 {
            font-size: clamp(16px, 4vw, 22px);
          }
        }

        @media (max-width: 400px) {
          .collage {
            gap: 8px;
            padding: 0 4px;
          }

          .collage-item:nth-child(1) {
            aspect-ratio: 1;
            min-height: 180px;
          }

          .collage-item:nth-child(6) {
            display: none;
          }

          button {
            padding: 12px 20px;
            font-size: 14px;
          }
        }
      `}</style>

      {/* Floating hearts background */}
      <div className="hearts-container">
        {hearts.map(heart => (
          <div
            key={heart.id}
            className="floating-heart"
            style={{
              left: `${heart.left}%`,
              color: heart.color,
              fontSize: `${heart.size}px`,
              animationDuration: `${heart.duration}s`
            }}
          >
            ❤
          </div>
        ))}
      </div>

      <canvas ref={confettiCanvasRef} id="confettiCanvas"></canvas>

      <main className="card">
        {/* Decorative mini hearts */}
        <div className="decorative-hearts">
          <svg className="mini-heart" style={{ top: '10%', left: '5%', width: '20px' }} viewBox="0 0 24 24" fill="#ff6b9d">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <svg className="mini-heart" style={{ top: '15%', right: '8%', width: '16px', animationDelay: '1s' }} viewBox="0 0 24 24" fill="#ffb6d1">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <svg className="mini-heart" style={{ bottom: '20%', left: '10%', width: '14px', animationDelay: '2s' }} viewBox="0 0 24 24" fill="#ff3b7a">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <svg className="mini-heart" style={{ bottom: '15%', right: '12%', width: '18px', animationDelay: '0.5s' }} viewBox="0 0 24 24" fill="#ff6b9d">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>

        {/* KISSING COUPLE ART */}
        <div className="art-container">
          <svg className="kissing-art" viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="skin1" x1="0" x2="1">
                <stop offset="0" stopColor="#fdbcb4" />
                <stop offset="1" stopColor="#f7a99c" />
              </linearGradient>
              <linearGradient id="skin2" x1="0" x2="1">
                <stop offset="0" stopColor="#f5cba7" />
                <stop offset="1" stopColor="#e8b894" />
              </linearGradient>
              <linearGradient id="hair1" x1="0" x2="1">
                <stop offset="0" stopColor="#4a3728" />
                <stop offset="1" stopColor="#2d1f14" />
              </linearGradient>
              <linearGradient id="hair2" x1="0" x2="1">
                <stop offset="0" stopColor="#1a1a2e" />
                <stop offset="1" stopColor="#0f0f1a" />
              </linearGradient>
              <linearGradient id="kissHeart" x1="0" x2="1">
                <stop offset="0" stopColor="#ff4d7d" />
                <stop offset="1" stopColor="#ff1f68" />
              </linearGradient>
            </defs>

            {/* Hearts floating above */}
            <g className="floating-hearts-art">
              <path d="M200 25 C200 18 207 14 212 20 C217 14 224 18 224 25 C224 35 212 42 212 48 C212 42 200 35 200 25Z" fill="#ff6b9d" opacity="0.8">
                <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="0,0;0,-5;0,0" dur="2s" repeatCount="indefinite" />
              </path>
              <path d="M175 35 C175 30 180 27 183 31 C186 27 191 30 191 35 C191 42 183 47 183 51 C183 47 175 42 175 35Z" fill="#ffb6d1" opacity="0.6">
                <animate attributeName="opacity" values="0.6;0.9;0.6" dur="2.5s" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="0,0;-3,-4;0,0" dur="2.5s" repeatCount="indefinite" />
              </path>
              <path d="M225 40 C225 35 230 32 233 36 C236 32 241 35 241 40 C241 47 233 52 233 56 C233 52 225 47 225 40Z" fill="#ff3b7a" opacity="0.7">
                <animate attributeName="opacity" values="0.7;1;0.7" dur="1.8s" repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values="0,0;3,-3;0,0" dur="1.8s" repeatCount="indefinite" />
              </path>
            </g>

            {/* Person 1 (left) - Girl */}
            <g transform="translate(120, 60)">
              {/* Hair */}
              <ellipse cx="45" cy="50" rx="50" ry="55" fill="url(#hair1)" />
              <ellipse cx="30" cy="85" rx="25" ry="40" fill="url(#hair1)" />
              
              {/* Face */}
              <ellipse cx="50" cy="65" rx="35" ry="40" fill="url(#skin1)" />
              
              {/* Blush */}
              <ellipse cx="30" cy="75" rx="10" ry="6" fill="#ffb6c1" opacity="0.5" />
              
              {/* Closed eye */}
              <path d="M30 60 Q40 55 50 60" stroke="#333" strokeWidth="2" fill="none" />
              <path d="M28 58 Q30 52 35 55" stroke="#333" strokeWidth="1.5" fill="none" />
              
              {/* Lips (kissing) */}
              <ellipse cx="70" cy="75" rx="8" ry="5" fill="#ff6b9d" />
            </g>

            {/* Person 2 (right) - Boy */}
            <g transform="translate(200, 60)">
              {/* Hair */}
              <ellipse cx="55" cy="45" rx="40" ry="35" fill="url(#hair2)" />
              
              {/* Face */}
              <ellipse cx="50" cy="65" rx="35" ry="40" fill="url(#skin2)" />
              
              {/* Closed eye */}
              <path d="M50 60 Q60 55 70 60" stroke="#333" strokeWidth="2" fill="none" />
              <path d="M72 58 Q70 52 65 55" stroke="#333" strokeWidth="1.5" fill="none" />
              
              {/* Lips (kissing) */}
              <ellipse cx="30" cy="75" rx="8" ry="5" fill="#e57373" />
            </g>

            {/* Kiss sparkle */}
            <g transform="translate(195, 130)">
              <circle cx="0" cy="0" r="3" fill="#ff6b9d">
                <animate attributeName="r" values="2;4;2" dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.5;1" dur="0.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="-8" cy="-5" r="2" fill="#ffb6d1">
                <animate attributeName="r" values="1;3;1" dur="1s" repeatCount="indefinite" />
              </circle>
              <circle cx="8" cy="-3" r="2" fill="#ff3b7a">
                <animate attributeName="r" values="1.5;2.5;1.5" dur="0.9s" repeatCount="indefinite" />
              </circle>
            </g>

            {/* Big heart between them */}
            <path d="M185 155 C185 140 200 132 212 145 C224 132 239 140 239 155 C239 175 212 190 212 200 C212 190 185 175 185 155Z" fill="url(#kissHeart)">
              <animateTransform attributeName="transform" type="scale" values="1;1.05;1" dur="1s" repeatCount="indefinite" additive="sum" />
              <animate attributeName="opacity" values="0.9;1;0.9" dur="1s" repeatCount="indefinite" />
            </path>
          </svg>
        </div>

        <h1>Paaaa will you be my Valentine...!?</h1>
        <p className="subtitle" style={{ display: showResult ? 'none' : 'block' }}>
          💝 You make my heart skip a beat 💝
        </p>

        <section
          className="button-zone"
          ref={zoneRef}
          onPointerMove={handleZonePointerMove}
          style={{ display: showResult ? 'none' : 'block' }}
        >
          <button
            id="yesBtn"
            onClick={handleYesClick}
            style={{ transform: `translateY(-50%) scale(${yesScale})` }}
          >
            Yes 💕
          </button>
          <button
            id="noBtn"
            ref={noBtnRef}
            onClick={handleNoClick}
            style={{
              left: noPosition.left,
              top: noPosition.top,
              transform: noPosition.left === '62%' ? `translateY(-50%) scale(${noScale})` : `scale(${noScale})`,
              opacity: Math.max(0.4, noScale)
            }}
          >
            No
          </button>
        </section>

        {/* HINT */}
        <div className="hint" style={{ display: showResult ? 'none' : 'block' }}>
          ✨ "No" seems a bit shy... try catching it! 😈
        </div>

        <section className={`result ${showResult ? 'show' : ''}`}>
          <h3> No way u shld my Valentine paa...!</h3>
          
          {/* Gift Box with Countdown */}
          {showGiftBox && (
            <div className="gift-box-container">
              <div className="gift-box">
                <div className="gift-box-lid">
                  <div className="gift-bow"></div>
                </div>
                <div className="gift-box-body">
                  <div className="gift-ribbon-v"></div>
                  <div className="gift-ribbon-h"></div>
                </div>
              </div>
              <div className="countdown-timer" style={{ fontSize: `${Math.max(48, 120 - countdown * 7)}px` }}>
                <p className="countdown-text">Opening in...</p>
                {countdown}
              </div>
            </div>
          )}

          {/* Photo Collage - appears after countdown */}
          {showPhotos && (
            <>
              <p style={{ marginBottom: '16px', color: '#ff6b9d', fontSize: '18px' }}>
                Tap the cards to reveal our memories 💝
              </p>
              
              <div className="collage burst-in">
                <div className={`collage-item ${flippedCards[0] ? 'flipped' : ''}`} onClick={() => handleCardFlip(0)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💝</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_7.jpeg" alt="Memory 1" />
                    </div>
                  </div>
                </div>

                <div className={`collage-item ${flippedCards[1] ? 'flipped' : ''}`} onClick={() => handleCardFlip(1)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💖</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_2.jpeg" alt="Memory 2" />
                    </div>
                  </div>
                </div>

                <div className={`collage-item ${flippedCards[2] ? 'flipped' : ''}`} onClick={() => handleCardFlip(2)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💕</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_3.jpeg" alt="Memory 3" />
                    </div>
                  </div>
                </div>

                <div className={`collage-item ${flippedCards[3] ? 'flipped' : ''}`} onClick={() => handleCardFlip(3)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💗</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_5.jpeg" alt="Memory 4" />
                    </div>
                  </div>
                </div>

                <div className={`collage-item ${flippedCards[4] ? 'flipped' : ''}`} onClick={() => handleCardFlip(4)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💓</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_1.jpeg" alt="Memory 5" />
                    </div>
                  </div>
                </div>

                <div className={`collage-item ${flippedCards[5] ? 'flipped' : ''}`} onClick={() => handleCardFlip(5)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front">
                      <span className="tap-icon">💞</span>
                      <span className="tap-text">Tap me!</span>
                    </div>
                    <div className="flip-card-back">
                      <img src="/Suttumani_6.jpeg" alt="Memory 6" />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
          
        </section>
      </main>
    </>
  );
}

export default App
