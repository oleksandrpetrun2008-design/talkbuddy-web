import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [level, setLevel] = useState('A1');
  const [targetLang, setTargetLang] = useState('en'); 
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState([]); 
  const [score, setScore] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);

  // Состояние
  const [coins, setCoins] = useState(() => parseInt(localStorage.getItem('tb_coins')) || 0);
  const [ownedChars, setOwnedChars] = useState(() => JSON.parse(localStorage.getItem('tb_chars')) || []);
  const [activeChar, setActiveChar] = useState(() => localStorage.getItem('tb_active_char') || 'crab');
  const [hunger, setHunger] = useState(() => parseInt(localStorage.getItem('tb_hunger')) || 50); 
  const [happiness, setHappiness] = useState(() => parseInt(localStorage.getItem('tb_happiness')) || 50); 
  
  const [screen, setScreen] = useState('loading'); 
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  
  // Новые состояния для анимаций
  const [isJumping, setIsJumping] = useState(false);
  const [thought, setThought] = useState(null);

  useEffect(() => {
    localStorage.setItem('tb_coins', coins);
    localStorage.setItem('tb_chars', JSON.stringify(ownedChars));
    if (activeChar) localStorage.setItem('tb_active_char', activeChar);
    localStorage.setItem('tb_hunger', hunger);
    localStorage.setItem('tb_happiness', happiness);
  }, [coins, ownedChars, activeChar, hunger, happiness]);

  useEffect(() => {
    if (!activeChar) setScreen('starter_select');
    else setScreen('menu');
  }, [activeChar]);

  const handlePetClick = () => {
    if (isJumping) return;
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 600);

    const phrases = ["Привет!", "Учимся?", "Хочу кушать!", "Ты лучший!", "Рыбки — супер!"];
    setThought(phrases[Math.floor(Math.random() * phrases.length)]);
    setTimeout(() => setThought(null), 2000);
  };

  const buyItem = (type, id, price) => {
    if (coins >= price) {
      if (type === 'food' && hunger < 100) {
        setCoins(c => c - price);
        setHunger(h => Math.min(100, h + 30));
        setHappiness(h => Math.min(100, h + 15));
      } else if (type === 'character' && !ownedChars.includes(id)) {
        setCoins(c => c - price);
        setOwnedChars([...ownedChars, id]);
        setActiveChar(id);
      }
    }
  };

  const startQuiz = async () => {
    setHappiness(h => Math.max(0, h - 5));
    // Заглушка слов (поменяй на свой axios если нужно)
    const gameWords = [{ source_language: 'more', target_language: 'sea' }, { source_language: 'ryba', target_language: 'fish' }];
    setWords(gameWords);
    setCurrentIndex(0);
    setScore(0);
    setOptions(generateCleanOptions(gameWords[0].target_language, gameWords, 'en'));
    setScreen('quiz');
  };

  const handleSelectAnswer = (selectedOption) => {
    if (isChecking) return;
    setSelectedAnswer(selectedOption);
    setIsChecking(true);
    if (selectedOption === words[currentIndex].target_language) {
      setScore(s => s + 1);
      setCoins(c => c + 5);
      setHappiness(h => Math.min(100, h + 10));
    }
    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        setCurrentIndex(i => i + 1);
        setOptions(generateCleanOptions(words[currentIndex + 1].target_language, words, 'en'));
        setSelectedAnswer(null);
        setIsChecking(false);
      } else {
        setScreen('results');
      }
    }, 1000);
  };

  const generateCleanOptions = (correct, list, lang) => {
    const choices = new Set([correct]);
    while (choices.size < 3) choices.add(Math.random().toString(36).substring(7));
    return Array.from(choices).sort(() => Math.random() - 0.5);
  };

  const PetAvatar = ({ type, isSad, size = 150 }) => (
    <svg viewBox="0 0 100 100" width={size} height={size}>
      <circle cx="50" cy="50" r="40" fill={isSad ? "#94a3b8" : "#fbbf24"} stroke="black" strokeWidth="3" />
      <circle cx="35" cy="40" r="5" fill="black" />
      <circle cx="65" cy="40" r="5" fill="black" />
      <path d={isSad ? "M40,70 Q50,60 60,70" : "M40,60 Q50,70 60,60"} stroke="black" strokeWidth="3" fill="none" />
    </svg>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#e0f2fe', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
      <style>{`
        @keyframes jump { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-50px); } }
        .jump-animation { animation: jump 0.6s ease; }
        .thought-bubble { position: absolute; top: -60px; background: white; padding: 10px 15px; border-radius: 20px; border: 3px solid black; font-weight: bold; z-index: 10; box-shadow: 4px 4px 0px black; }
      `}</style>

      {screen === 'menu' && (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <div style={{ background: 'white', padding: '15px', borderRadius: '20px', border: '3px solid black', marginBottom: '20px', display: 'flex', gap: '15px', fontWeight: '900' }}>
            <span>🪙 {coins}</span><span>🍖 {hunger}%</span><span>😊 {happiness}%</span>
          </div>

          <div style={{ position: 'relative', cursor: 'pointer', display: 'inline-block' }} onClick={handlePetClick}>
            {thought && <div className="thought-bubble">{thought}</div>}
            <div className={isJumping ? 'jump-animation' : ''}>
              <PetAvatar type={activeChar} isSad={hunger < 30 || happiness < 30} />
            </div>
          </div>

          <h1 style={{ margin: '20px 0', fontSize: '40px' }}>TALKBUDDY</h1>
          <button onClick={startQuiz} style={{ padding: '15px 40px', fontSize: '20px', borderRadius: '15px', border: '3px solid black', cursor: 'pointer' }}>ИГРАТЬ</button>
        </div>
      )}

      {screen === 'quiz' && (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2>{words[currentIndex]?.source_language}</h2>
          {options.map(opt => (
            <button key={opt} onClick={() => handleSelectAnswer(opt)} style={{ display: 'block', margin: '10px auto', padding: '15px 30px', fontSize: '18px' }}>{opt}</button>
          ))}
        </div>
      )}

      {screen === 'results' && (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2>Результат: {score}</h2>
          <button onClick={() => setScreen('menu')} style={{ padding: '15px 30px' }}>В МЕНЮ</button>
        </div>
      )}
    </div>
  );
}

export default App;