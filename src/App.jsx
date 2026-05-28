import { useState } from 'react';
import axios from 'axios';

function App() {
  const [level, setLevel] = useState('A2');
  const [targetLang, setTargetLang] = useState('de'); // 'en', 'ru', 'uk', 'de'
  
  const [screen, setScreen] = useState('menu'); 
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState([]); 
  const [score, setScore] = useState(0);

  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  // Stavy pre skutočného Trénera Výslovnosti
  const [pronounceWord, setPronounceWord] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [hasPronounceResult, setHasPronounceResult] = useState(false);
  const [pronounceScore, setPronounceScore] = useState(0);
  const [recognizedText, setRecognizedText] = useState('');
  const [recognitionInstance, setRecognitionInstance] = useState(null);

  // LOKÁLNA DATABÁZA SLOVÍČOK (Záloha, ak by Python backend nebežal)
  const fallbacks = {
    en: {
      A1: [
        { source_language: "učiteľ", target_language: "teacher" },
        { source_language: "študent", target_language: "student" },
        { source_language: "lekár", target_language: "doctor" },
        { source_language: "policajt", target_language: "policeman" },
        { source_language: "predavač", target_language: "salesperson" },
        { source_language: "inžinier", target_language: "engineer" },
        { source_language: "sused", target_language: "neighbour" },
        { source_language: "človek", target_language: "person / man" },
        { source_language: "priateľ", target_language: "friend" },
        { source_language: "kolega", target_language: "colleague" },
        { source_language: "mesto", target_language: "city" },
        { source_language: "ulica", target_language: "street" },
        { source_language: "obchod", target_language: "shop/store" },
        { source_language: "škola", target_language: "school" },
        { source_language: "banka", target_language: "bank" },
        { source_language: "nemocnica", target_language: "hospital" }
      ],
      A2: [
        { source_language: "raňajky", target_language: "breakfast" },
        { source_language: "obed", target_language: "lunch" },
        { source_language: "večera", target_language: "dinner" },
        { source_language: "zelenina", target_language: "vegetable" },
        { source_language: "ovocie", target_language: "fruit" },
        { source_language: "platba", target_language: "payment" },
        { source_language: "hotovosť", target_language: "cash" },
        { source_language: "drahý", target_language: "expensive" },
        { source_language: "lacný", target_language: "cheap" },
        { source_language: "unavený", target_language: "tired" }
      ],
      B1: [
        { source_language: "vzdelanie", target_language: "education" },
        { source_language: "skúška", target_language: "exam" },
        { source_language: "zručnosť", target_language: "skill" },
        { source_language: "skúsenosť", target_language: "experience" },
        { source_language: "plat", target_language: "salary" },
        { source_language: "heslo", target_language: "password" },
        { source_language: "vzťah", target_language: "relationship" }
      ],
      B2: [
        { source_language: "spoločnosť", target_language: "society" },
        { source_language: "vláda", target_language: "government" },
        { source_language: "voľby", target_language: "elections" },
        { source_language: "rozvoj", target_language: "development" },
        { source_language: "fakt", target_language: "fact" },
        { source_language: "priorita", target_language: "priority" },
        { source_language: "inšpirovať", target_language: "to inspire" },
        { source_language: "realizovať", target_language: "to implement / realize" },
        { source_language: "prispieť", target_language: "to contribute" },
        { source_language: "zúčastniť sa", target_language: "to participate" },
        { source_language: "vyhýbať sa", target_language: "to avoid" },
        { source_language: "objasniť", target_language: "to clarify" },
        { source_language: "presahovať", target_language: "to exceed" },
        { source_language: "napriek tomu", target_language: "nevertheless" },
        { source_language: "naopak", target_language: "on the contrary" },
        { source_language: "v súlade s", target_language: "in accordance with" },
        { source_language: "z dlhodobého hľadiska", target_language: "in the long run" },
        { source_language: "z krátkodobého hľadiska", target_language: "in the short run" },
        { source_language: "je to zrejmé, že", target_language: "it is obvious that" },
        { source_language: "som presvedčený, že", target_language: "I am convinced that" },
        { source_language: "na záver", target_language: "in conclusion" },
        { source_language: "podmienka", target_language: "condition" }
      ]
    },
    ru: {
      A1: [
        { source_language: "učiteľ", target_language: "учитель" },
        { source_language: "študent", target_language: "студент" },
        { source_language: "lekár", target_language: "врач" },
        { source_language: "policajt", target_language: "полицейский" },
        { source_language: "predavač", target_language: "продавец" },
        { source_language: "inžinier", target_language: "инженер" },
        { source_language: "sused", target_language: "сосед" },
        { source_language: "človek", target_language: "человек" },
        { source_language: "priateľ", target_language: "друг" },
        { source_language: "kolega", target_language: "колега" },
        { source_language: "mesto", target_language: "город" },
        { source_language: "ulica", target_language: "улица" },
        { source_language: "obchod", target_language: "магазин" },
        { source_language: "škola", target_language: "škola" },
        { source_language: "banka", target_language: "банк" },
        { source_language: "nemocnica", target_language: "больница" }
      ],
      A2: [
        { source_language: "raňajky", target_language: "завтрак" },
        { source_language: "obed", target_language: "обед" },
        { source_language: "večera", target_language: "ужин" },
        { source_language: "zelenina", target_language: "овощи" },
        { source_language: "ovocie", target_language: "фрукты" },
        { source_language: "platba", target_language: "оплата" },
        { source_language: "hotovosť", target_language: "наличные" },
        { source_language: "drahý", target_language: "дорогой" },
        { source_language: "lacný", target_language: "дешевый" },
        { source_language: "unavený", target_language: "усталый" }
      ],
      B1: [
        { source_language: "vzdelanie", target_language: "образование" },
        { source_language: "skúška", target_language: "экзамен" },
        { source_language: "zručnosť", target_language: "навык" },
        { source_language: "skúsenosť", target_language: "опыт" },
        { source_language: "plat", target_language: "зарплата" },
        { source_language: "heslo", target_language: "пароль" },
        { source_language: "vzťah", target_language: "отношения" }
      ],
      B2: [
        { source_language: "spoločnosť", target_language: "общество" },
        { source_language: "vláda", target_language: "правительство" },
        { source_language: "voľby", target_language: "выборы" },
        { source_language: "rozvoj", target_language: "развитие" },
        { source_language: "fakt", target_language: "факт" },
        { source_language: "priorita", target_language: "приоритет" },
        { source_language: "inšpirovať", target_language: "вдохновлять" },
        { source_language: "realizovať", target_language: "реализовать" },
        { source_language: "prispieť", target_language: "внести вклад" },
        { source_language: "zúčastniť sa", target_language: "участвовать" },
        { source_language: "vyhýbať sa", target_language: "избегать" },
        { source_language: "objasniť", target_language: "разъяснить" },
        { source_language: "presahovať", target_language: "превышать" },
        { source_language: "napriek tomu", target_language: "тем не менее" },
        { source_language: "naopak", target_language: "наоборот" },
        { source_language: "v súlade s", target_language: "в соответствии с" },
        { source_language: "z dlhodobého hľadiska", target_language: "в долгосрочной перспективе" },
        { source_language: "z krátkodobého hľadiska", target_language: "в краткосрочной перспективе" },
        { source_language: "je to zrejmé, že", target_language: "очевидно, что" },
        { source_language: "som presvedčený, že", target_language: "я уверен, že" },
        { source_language: "na záver", target_language: "в заключение" },
        { source_language: "podmienka", target_language: "условие" }
      ]
    },
    uk: {
      A1: [
        { source_language: "učiteľ", target_language: "вчитель" },
        { source_language: "študent", target_language: "стуdent" },
        { source_language: "lekár", target_language: "лікар" },
        { source_language: "policajt", target_language: "поліцейський" },
        { source_language: "predavač", target_language: "продавець" },
        { source_language: "inžinier", target_language: "інженер" },
        { source_language: "sused", target_language: "сусід" },
        { source_language: "človek", target_language: "людина" },
        { source_language: "priateľ", target_language: "друг" },
        { source_language: "kolega", target_language: "колега" },
        { source_language: "mesto", target_language: "місто" },
        { source_language: "ulica", target_language: "вулиця" },
        { source_language: "obchod", target_language: "магазин" },
        { source_language: "škola", target_language: "škola" },
        { source_language: "banka", target_language: "bank" },
        { source_language: "nemocnica", target_language: "лікарня" }
      ],
      A2: [
        { source_language: "raňajky", target_language: "сніданок" },
        { source_language: "obed", target_language: "обід" },
        { source_language: "večera", target_language: "вечеря" },
        { source_language: "zelenina", target_language: "овочі" },
        { source_language: "ovocie", target_language: "фрукты" },
        { source_language: "platba", target_language: "оплата" },
        { source_language: "hotovosť", target_language: "готівка" },
        { source_language: "drahý", target_language: "дорогий" },
        { source_language: "lacný", target_language: "дешевий" },
        { source_language: "unavený", target_language: "втомлений" }
      ],
      B1: [
        { source_language: "vzdelanie", target_language: "освіта" },
        { source_language: "skúška", target_language: "іспиit" },
        { source_language: "zručnosť", target_language: "навичка" },
        { source_language: "skúsenosť", target_language: "досвід" },
        { source_language: "plat", target_language: "зарплата" },
        { source_language: "heslo", target_language: "пароль" },
        { source_language: "vzťah", target_language: "відносини" }
      ],
      B2: [
        { source_language: "spoločnosť", target_language: "суспільство" },
        { source_language: "vláda", target_language: "уряд" },
        { source_language: "voľby", target_language: "вибори" },
        { source_language: "rozvoj", target_language: "rozвиток" },
        { source_language: "fakt", target_language: "факt" },
        { source_language: "priorita", target_language: "пріоритет" },
        { source_language: "inšpirovať", target_language: "надихати" },
        { source_language: "realizovať", target_language: "реалізувати" },
        { source_language: "prispieť", target_language: "зробити внесок" },
        { source_language: "zúčastniť sa", target_language: "braти участь" },
        { source_language: "vyhýbať sa", target_language: "уникати" },
        { source_language: "objasniť", target_language: "з'яsuvať" },
        { source_language: "presahovať", target_language: "перевищувати" },
        { source_language: "napriek tomu", target_language: "тим не менш" },
        { source_language: "naopak", target_language: "navpaki" },
        { source_language: "v súlade s", target_language: "відповідно do" },
        { source_language: "z dlhodobého hľadiska", target_language: "u long-term perspective" },
        { source_language: "z krátkodobého hľadiska", target_language: "u short-term perspective" },
        { source_language: "je to zrejmé, že", target_language: "it is obvious that" },
        { source_language: "som presvedčený, že", target_language: "I am convinced that" },
        { source_language: "na záver", target_language: "in conclusion" },
        { source_language: "podmienka", target_language: "condition" }
      ]
    },
    de: {
      A1: [
        { source_language: "učiteľ", target_language: "Lehrer" },
        { source_language: "študent", target_language: "Student" },
        { source_language: "lekár", target_language: "Arzt" },
        { source_language: "policajt", target_language: "Polizist" },
        { source_language: "predavač", target_language: "Verkäufer" },
        { source_language: "inžinier", target_language: "Ingenieur" },
        { source_language: "sused", target_language: "Nachbar" },
        { source_language: "človek", target_language: "Mensch" },
        { source_language: "priateľ", target_language: "Freund" },
        { source_language: "kolega", target_language: "Kollege" },
        { source_language: "mesto", target_language: "Stadt" },
        { source_language: "ulica", target_language: "Straße" },
        { source_language: "obchod", target_language: "Geschäft" },
        { source_language: "škola", stroke_language: "Schule", target_language: "Schule" },
        { source_language: "banka", target_language: "Bank" },
        { source_language: "nemocnica", target_language: "Krankenhaus" }
      ],
      A2: [
        { source_language: "raňajky", target_language: "Frühstück" },
        { source_language: "obed", target_language: "Mittagessen" },
        { source_language: "večera", target_language: "Abendessen" },
        { source_language: "zelenina", target_language: "Gemüse" },
        { source_language: "ovocie", target_language: "Obst" },
        { source_language: "platba", target_language: "Zahlung" },
        { source_language: "hotovosť", target_language: "Bargeld" },
        { source_language: "drahý", target_language: "teuer" },
        { source_language: "lacný", target_language: "billig" },
        { source_language: "unavený", target_language: "müde" }
      ],
      B1: [
        { source_language: "vzdelanie", target_language: "Bildung" },
        { source_language: "skúška", target_language: "Prüfung" },
        { source_language: "zručnosť", target_language: "Fähigkeit" },
        { source_language: "skúsenosť", target_language: "Erfahrung" },
        { source_language: "plat", target_language: "Gehalt" },
        { source_language: "heslo", target_language: "Passwort" },
        { source_language: "vzťah", target_language: "Beziehung" }
      ],
      B2: [
        { source_language: "spoločnosť", target_language: "Gesellschaft" },
        { source_language: "vláda", target_language: "Regierung" },
        { source_language: "voľby", target_language: "Wahlen" },
        { source_language: "rozvoj", target_language: "Entwicklung" },
        { source_language: "fakt", target_language: "Fakt" },
        { source_language: "priorita", target_language: "Priorität" },
        { source_language: "inšpirovať", target_language: "inspirieren" },
        { source_language: "realizovať", target_language: "umsetzen" },
        { source_language: "prispieť", target_language: "beitragen" },
        { source_language: "zúčastniť sa", target_language: "teilnehmen" },
        { source_language: "vyhýbať sa", target_language: "vermeiden" },
        { source_language: "objasniť", target_language: "klarstellen" },
        { source_language: "presahovať", target_language: "übertreffen" },
        { source_language: "napriek tomu", target_language: "trotzdem" },
        { source_language: "naopak", target_language: "im Gegenteil" },
        { source_language: "v súlade s", target_language: "gemäß / entsprechend" },
        { source_language: "z dlhodobého hľadiska", target_language: "langfristig" },
        { source_language: "z krátkodobého hľadiska", target_language: "kurzfristig" },
        { source_language: "es ist offensichtlich, dass", target_language: "es ist offensichtlich, dass" },
        { source_language: "som presvedčený, že", stroke_language: "ich bin überzeugt, dass", target_language: "ich bin überzeugt, dass" },
        { source_language: "na záver", target_language: "abschließend" },
        { source_language: "podmienka", target_language: "Bedingung" }
      ]
    }
  };

  // POMOCNÝ ALGORITMUS na výpočet textovej podobnosti (Levenshteinova vzdialenosť)
  const calculateSimilarity = (str1, str2) => {
    const s1 = str1.trim().toLowerCase().replace(/[^a-zA-Z0-9а-яА-ЯіІїЇєЄґҐäöüß]/g, '');
    const s2 = str2.trim().toLowerCase().replace(/[^a-zA-Z0-9а-яА-ЯіІїЇєЄґҐäöüß]/g, '');
    
    if (s1 === s2) return 100;
    if (!s1 || !s2) return 0;

    const track = Array(s2.length + 1).fill(null).map(() => Array(s1.length + 1).fill(null));
    for (let i = 0; i <= s1.length; i += 1) track[0][i] = i;
    for (let j = 0; j <= s2.length; j += 1) track[j][0] = j;

    for (let j = 1; j <= s2.length; j += 1) {
      for (let i = 1; i <= s1.length; i += 1) {
        const indicator = s1[i - 1] === s2[j - 1] ? 0 : 1;
        track[j][i] = Math.min(
          track[j][i - 1] + 1,
          track[j - 1][i] + 1,
          track[j - 1][i - 1] + indicator
        );
      }
    }
    const distance = track[s2.length][s1.length];
    const maxLength = Math.max(s1.length, s2.length);
    return Math.round(((maxLength - distance) / maxLength) * 100);
  };

  // Generovanie náhodných zlých možností pre kvíz
  const generateCleanOptions = (correctAnswer, allWordsList, currentLang, currentLevel) => {
    const choices = new Set([correctAnswer]);
    const langPool = fallbacks[currentLang]?.[currentLevel] || fallbacks.en.A1;
    const allPossibleTranslations = langPool.map(w => w.target_language);

    while (choices.size < 3 && allPossibleTranslations.length >= 3) {
      const randomDistractor = allPossibleTranslations[Math.floor(Math.random() * allPossibleTranslations.length)];
      if (randomDistractor && randomDistractor.trim().toLowerCase() !== correctAnswer.trim().toLowerCase()) {
        choices.add(randomDistractor);
      }
    }

    if (choices.size < 3) {
      const backupPool = fallbacks[currentLang]?.A1 || fallbacks.en.A1;
      for (let w of backupPool) {
        if (choices.size >= 3) break;
        if (w.target_language.trim().toLowerCase() !== correctAnswer.trim().toLowerCase()) {
          choices.add(w.target_language);
        }
      }
    }
    return Array.from(choices).sort(() => Math.random() - 0.5);
  };

  // 🔌 TU PREBIEHA KOMUNIKÁCIA S PYTHON BACKENDOM!
  const fetchWordsPool = async () => {
    const localPool = fallbacks[targetLang]?.[level] || fallbacks.en.A1;
    try {
      // Posielame POST request na lokálny Python server
      const res = await axios.post("http://localhost:8000/study", {
        level: level,
        source_language: "sk",
        target_language: targetLang
      });
      
      // Ak server úspešne odpovie, použijeme slovíčka z neho
      if (res.data && res.data.length > 0) {
        console.log("Dáta úspešne načítané z Python backendu!");
        return res.data;
      }
    } catch (err) {
      // Ak server nie je zapnutý, hra bezpečne beží z lokálnych slovíčok
      console.log("Python backend neodpovedá. Hra beží bezpečne z lokálnej záložnej databázy.");
    }
    return localPool;
  };

  const startQuiz = async () => {
    const gameWords = await fetchWordsPool();
    setWords(gameWords);
    setCurrentIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setIsChecking(false);
    setOptions(generateCleanOptions(gameWords[0].target_language, gameWords, targetLang, level));
    setScreen('quiz');
  };

  const startPronunciationTrainer = async () => {
    const gameWords = await fetchWordsPool();
    setWords(gameWords);
    const randomItem = gameWords[Math.floor(Math.random() * gameWords.length)];
    setPronounceWord(randomItem);
    setIsRecording(false);
    setHasPronounceResult(false);
    setRecognizedText('');
    setScreen('pronunciation');
  };

  const fetchNextPronounceWord = () => {
    if (words.length === 0) return;
    const randomItem = words[Math.floor(Math.random() * words.length)];
    setPronounceWord(randomItem);
    setIsRecording(false);
    setHasPronounceResult(false);
    setRecognizedText('');
  };

  // 🎙️ OVLÁDANIE MIKROFÓNU (Web Speech API)
  const handleToggleRecord = () => {
    if (isRecording) {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
      setIsRecording(false);
    } else {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Ľutujem, tvoj prehliadač nepodporuje rozpoznávanie reči. Použi prosím Google Chrome alebo Microsoft Edge.");
        return;
      }

      const recognition = new SpeechRecognition();
      if (targetLang === 'en') recognition.lang = 'en-US';
      else if (targetLang === 'ru') recognition.lang = 'ru-RU';
      else if (targetLang === 'uk') recognition.lang = 'uk-UA';
      else if (targetLang === 'de') recognition.lang = 'de-DE';

      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsRecording(true);
        setHasPronounceResult(false);
        setRecognizedText('Počúvam... Hovorte teraz.');
      };

      recognition.onerror = (event) => {
        console.error(event.error);
        setIsRecording(false);
        setRecognizedText('Chyba: Mikrofón nezachytil žiaden hlas alebo bol odmietnutý prístup.');
        setPronounceScore(0);
        setHasPronounceResult(true);
      };

      recognition.onresult = (event) => {
        const speechToText = event.results[0][0].transcript;
        setRecognizedText(speechToText);
        
        const cleanTarget = pronounceWord.target_language.replace(/\s*\/\s*/g, ' ');
        const score = calculateSimilarity(speechToText, cleanTarget);
        
        setPronounceScore(score);
        setHasPronounceResult(true);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      setRecognitionInstance(recognition);
      recognition.start();
    }
  };

  const toggleLanguage = () => {
    if (targetLang === 'en') setTargetLang('ru');
    else if (targetLang === 'ru') setTargetLang('uk');
    else if (targetLang === 'uk') setTargetLang('de');
    else setTargetLang('en');
  };

  const toggleLevel = () => {
    const levels = ['A1', 'A2', 'B1', 'B2'];
    const nextIdx = (levels.indexOf(level) + 1) % levels.length;
    setLevel(levels[nextIdx]);
  };

  const handleSelectAnswer = (selectedOption) => {
    if (isChecking) return;
    setSelectedAnswer(selectedOption);
    setIsChecking(true);
    const isCorrect = selectedOption.trim().toLowerCase() === words[currentIndex].target_language.trim().toLowerCase();
    if (isCorrect) setScore(prev => prev + 1);

    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        setOptions(generateCleanOptions(words[nextIndex].target_language, words, targetLang, level));
        setSelectedAnswer(null);
        setIsChecking(false);
      } else {
        setScreen('results');
      }
    }, 1100);
  };

  const getLangNameInSlovak = (code) => {
    if (code === 'en') return 'ANG';
    if (code === 'ru') return 'RUS';
    if (code === 'uk') return 'UKR';
    if (code === 'de') return 'NEM';
    return code.toUpperCase();
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: 'url("reef.jpg"), url("./reef.jpg"), url("reef.jpg.jpg"), url("./reef.jpg.jpg"), linear-gradient(180deg, #38bdf8 0%, #0284c7 40%, #0369a1 75%, #075985 100%)',
      backgroundColor: '#0284c7',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed', 
      color: '#0f172a',
      fontFamily: '"Nunito", "Comic Sans MS", cursive, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      boxSizing: 'border-box',
      position: 'relative',
      overflow: 'hidden',
      userSelect: 'none'
    }}>

      {/* Import písma Nunito s perfektnou slovenskou lokalizáciou, animácie vlnenia, plávania a herných prvkov */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;900&display=swap');
        
        @keyframes floatBubble {
          0% { transform: translateY(110vh) scale(0.6); opacity: 0; }
          40% { opacity: 0.8; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-10vh) scale(1.3); opacity: 0; }
        }
        @keyframes seaSway {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(0.6deg); }
        }
        @keyframes pulseRecord {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.85; }
        }
        @keyframes jellyfishFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-22px) rotate(3deg); }
        }
        @keyframes swayTentacle {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(6deg); }
        }
        @keyframes swayFlora {
          0%, 100% { transform: rotate(-1.5deg) scaleY(1); }
          50% { transform: rotate(3.5deg) scaleY(1.03); }
        }
        @keyframes fishLeftRight {
          0% { transform: translateX(-10vw) scaleX(1); }
          49% { transform: translateX(110vw) scaleX(1); }
          50% { transform: translateX(110vw) scaleX(-1); }
          100% { transform: translateX(-10vw) scaleX(-1); }
        }
        @keyframes fishRightLeft {
          0% { transform: translateX(110vw) scaleX(-1); }
          49% { transform: translateX(-10vw) scaleX(-1); }
          50% { transform: translateX(-10vw) scaleX(1); }
          100% { transform: translateX(110vw) scaleX(1); }
        }

        .bobbing-element { animation: seaSway 5.5s infinite ease-in-out; }
        .jellyfish { animation: jellyfishFloat 6.5s infinite ease-in-out; }
        .tentacle-sway { animation: swayTentacle 2.2s infinite ease-in-out; }
        .flora-sway { animation: swayFlora 4.5s infinite ease-in-out; transform-origin: bottom center; }
        .fish-swim-1 { animation: fishLeftRight 24s infinite linear; }
        .fish-swim-2 { animation: fishRightLeft 30s infinite linear; }
        
        /* Špecifické cartoon ohraničenie tlačidiel s hrubým tieňom */
        .talkbuddy-btn { 
          transition: transform 0.08s ease, box-shadow 0.08s ease !important; 
          cursor: pointer !important; 
          border: 4px solid #000 !important; 
          border-radius: 20px !important; 
          font-weight: 900 !important;
          font-family: 'Nunito', sans-serif !important;
          box-shadow: 0px 8px 0px #000 !important;
          outline: none;
        }
        .talkbuddy-btn:hover:not(:disabled) { 
          transform: translateY(-2px) !important; 
          box-shadow: 0px 10px 0px #000 !important; 
        }
        .talkbuddy-btn:active:not(:disabled) { 
          transform: translateY(6px) !important; 
          box-shadow: 0px 2px 0px #000 !important; 
        }
        .recording-active { animation: pulseRecord 1.1s infinite ease-in-out; background-color: #f43f5e !important; color: white !important; }
      `}</style>

      {/* Drobná oranžová rybka */}
      <div className="fish-swim-1 absolute top-[18%] left-0 pointer-events-none z-1" style={{ opacity: 0.85 }}>
        <svg width="65" height="42" viewBox="0 0 65 42">
          <path d="M12,21 C27,6 48,6 54,21 C48,36 27,36 12,21 Z" fill="#f97316" stroke="#000" strokeWidth="3" />
          <polygon points="12,21 3,11 6,21 3,31" fill="#f43f5e" stroke="#000" strokeWidth="3" />
          <path d="M32,12 Q38,2 42,12 Z" fill="#facc15" stroke="#000" strokeWidth="2" />
          <circle cx="45" cy="17" r="3.5" fill="#000" />
        </svg>
      </div>

      {/* Malá modrá rybka */}
      <div className="fish-swim-2 absolute top-[55%] left-0 pointer-events-none z-1" style={{ opacity: 0.75 }}>
        <svg width="55" height="38" viewBox="0 0 55 38">
          <path d="M10,19 C22,5 40,5 45,19 C40,33 22,33 10,19 Z" fill="#3b82f6" stroke="#000" strokeWidth="3" />
          <polygon points="10,19 2,10 5,19 2,28" fill="#facc15" stroke="#000" strokeWidth="3" />
          <circle cx="37" cy="15" r="3" fill="#ffffff" stroke="#000" strokeWidth="2" />
          <circle cx="37" cy="15" r="1.2" fill="#000" />
        </svg>
      </div>

      {/* Jemné bublinky pre hĺbkový efekt */}
      {[...Array(8)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute', bottom: '-40px', left: `${12 + i * 12}%`,
          width: `${12 + (i % 3) * 10}px`, height: `${12 + (i % 3) * 10}px`,
          borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.45)',
          border: '2px solid rgba(255, 255, 255, 0.7)',
          animation: `floatBubble ${9 + i * 1.6}s infinite linear`, animationDelay: `${i * 0.45}s`, pointerEvents: 'none',
          zIndex: 2
        }} />
      ))}

      {/* Ružová medúza */}
      <div className="jellyfish" style={{
        position: 'absolute', left: '5%', top: '25%', width: '120px', height: '160px', pointerEvents: 'none', zIndex: 5, opacity: 0.95
      }}>
        <div style={{
          width: '78px', height: '58px', backgroundColor: '#fda4af', border: '4px solid #000', borderRadius: '45px 45px 12px 12px', position: 'relative', boxShadow: 'inset -6px -6px 0px rgba(0,0,0,0.12)'
        }}>
          <div style={{ position: 'absolute', bottom: '20px', left: '18px', width: '8px', height: '8px', backgroundColor: '#000', borderRadius: '50%' }}></div>
          <div style={{ position: 'absolute', bottom: '20px', right: '18px', width: '8px', height: '8px', backgroundColor: '#000', borderRadius: '50%' }}></div>
          <div style={{ position: 'absolute', bottom: '13px', left: '33px', width: '10px', height: '6px', borderBottom: '3.5px solid #000', borderRadius: '0 0 5px 5px' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '64px', marginLeft: '7px', marginTop: '-4px' }}>
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="tentacle-sway" style={{
              width: '6px', height: '65px', backgroundColor: '#fda4af', border: '3px solid #000', borderTop: 'none', borderRadius: '0 0 10px 10px', animationDelay: `${idx * 0.25}s`, transformOrigin: 'top center'
            }} />
          ))}
        </div>
      </div>

      {/* Slimák na dne */}
      <div style={{
        position: 'absolute', right: '4%', bottom: '3%', width: '85px', height: '65px', pointerEvents: 'none', zIndex: 5
      }}>
        <div style={{
          width: '54px', height: '46px', backgroundColor: '#f87171', border: '4px solid #000', borderRadius: '50%', position: 'absolute', right: '0', bottom: '12px', boxShadow: 'inset -5px -5px 0px rgba(0,0,0,0.15)', zIndex: 2
        }}>
          <div style={{
            position: 'absolute', top: '10px', left: '10px', width: '22px', height: '22px', border: '3.5px solid #000', borderRadius: '50%', borderBottomColor: 'transparent', transform: 'rotate(-40deg)'
          }} />
        </div>
        <div style={{
          width: '56px', height: '22px', backgroundColor: '#fde047', border: '4px solid #000', borderRadius: '12px', position: 'absolute', left: '0', bottom: '2px', zIndex: 1
        }}>
          <div style={{ position: 'absolute', top: '-11px', left: '10px', width: '4px', height: '14px', backgroundColor: '#fde047', borderLeft: '3px solid #000', borderRight: '3px solid #000' }} />
          <div style={{ position: 'absolute', top: '-11px', left: '20px', width: '4px', height: '14px', backgroundColor: '#fde047', borderLeft: '3px solid #000', borderRight: '3px solid #000' }} />
        </div>
      </div>

      {/* HLAVNÉ MENU */}
      {screen === 'menu' && (
        <div className="bobbing-element flex flex-col items-center max-w-[440px] w-full gap-[18px]" style={{ zIndex: 10 }}>
          <h1 style={{ 
            fontSize: '56px', fontWeight: '900', color: '#000000', letterSpacing: '2.5px', marginBottom: '10px', 
            textShadow: '0 4px 0 #fff, 4px 4px 0 #fff, -2px -2px 0 #fff, 2px -2px 0 #fff, -2px 2px 0 #fff, 2px 2px 0 #fff, 5px 6px 0px rgba(0,0,0,0.25)',
            fontFamily: '"Nunito", sans-serif'
          }}>
            TALKBUDDY
          </h1>
          
          <button 
            onClick={startQuiz} 
            className="talkbuddy-btn w-full text-center" 
            style={{ padding: '16px 20px', fontSize: '25px', backgroundColor: '#fcef5e', color: '#000000', letterSpacing: '0.5px' }}
          >
            ÍSŤ NA DNO 🫧
          </button>

          <div 
            style={{ 
              width: '100%', padding: '14px 20px', fontSize: '19px', backgroundColor: '#8bf3db', color: '#000000',
              border: '4px solid #000', borderRadius: '20px', fontWeight: '900', textAlign: 'center', textTransform: 'uppercase',
              boxShadow: '0px 8px 0px #000', fontFamily: '"Nunito", sans-serif'
            }}
          >
            ÚROVEŇ: {getLangNameInSlovak(targetLang)} {level}
          </div>

          <div style={{ 
            width: '100%', backgroundColor: '#ffedd5', border: '4px solid #000', borderRadius: '24px', padding: '12px 14px',
            boxShadow: '0px 8px 0px #000', display: 'flex', gap: '12px'
          }}>
            <button 
              onClick={toggleLanguage} 
              className="talkbuddy-btn flex-1" 
              style={{ padding: '11px 8px', fontSize: '15px', backgroundColor: '#ffffff', color: '#000000', borderRadius: '16px', borderWidth: '3px', boxShadow: '0px 4px 0px #000' }}
            >
              Jazyk ({getLangNameInSlovak(targetLang)})
            </button>

            <button 
              onClick={toggleLevel} 
              className="talkbuddy-btn flex-1" 
              style={{ padding: '11px 8px', fontSize: '15px', backgroundColor: '#ffffff', color: '#000000', borderRadius: '16px', borderWidth: '3px', boxShadow: '0px 4px 0px #000' }}
            >
              Obtiažnosť ({level})
            </button>
          </div>

          <button 
            onClick={startPronunciationTrainer} 
            className="talkbuddy-btn w-full" 
            style={{ padding: '12px 15px', fontSize: '16px', backgroundColor: '#fed7aa', color: '#000000', marginTop: '5px' }}
          >
            🤿 TRÉNER VÝSLOVNOSTI
          </button>
        </div>
      )}

      {/* KVÍZ */}
      {screen === 'quiz' && words.length > 0 && (
        <div className="bobbing-element w-full max-w-[460px]" style={{ zIndex: 10 }}>
          <div className="bg-white p-6 rounded-[28px] border-[5px] border-black shadow-[0_12px_0_#000] text-center">
            <div className="flex justify-between font-black text-gray-600 mb-5 text-[14px]">
              <span>🐳 ÚROVEŇ: {level} ({getLangNameInSlovak(targetLang)})</span>
              <span>🐢 {currentIndex + 1} / {words.length}</span>
            </div>

            <div style={{
              backgroundColor: '#8bf3db', padding: '28px 15px', borderRadius: '20px', border: '4px solid #000',
              fontSize: '34px', fontWeight: '900', marginBottom: '25px', color: '#000', boxShadow: 'inset 0px -4px 0px rgba(0,0,0,0.1)'
            }}>
              {words[currentIndex].source_language}
            </div>

            <div className="flex flex-col gap-[14px]">
              {options.map((option, idx) => {
                let btnBg = '#ffffff';
                if (isChecking && option === selectedAnswer) {
                  const isCorrect = option.trim().toLowerCase() === words[currentIndex].target_language.trim().toLowerCase();
                  btnBg = isCorrect ? '#86efac' : '#fca5a5';
                }
                return (
                  <button 
                    key={idx} 
                    onClick={() => handleSelectAnswer(option)} 
                    disabled={isChecking} 
                    className="talkbuddy-btn w-full" 
                    style={{ padding: '14px', fontSize: '18px', backgroundColor: btnBg, color: '#000' }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <button 
              onClick={() => setScreen('menu')} 
              disabled={isChecking}
              className="talkbuddy-btn w-full mt-6" 
              style={{ padding: '10px', fontSize: '14px', backgroundColor: '#f3f4f6', color: '#000' }}
            >
              🏠 SPÄŤ DO MENU
            </button>
          </div>
        </div>
      )}

      {/* TRÉNER VÝSLOVNOSTI */}
      {screen === 'pronunciation' && pronounceWord && (
        <div className="bobbing-element w-full max-w-[460px]" style={{ zIndex: 10 }}>
          <div className="bg-white p-7 rounded-[28px] border-[5px] border-black shadow-[0_12px_0_#000] text-center">
            <span style={{ fontSize: '13px', fontWeight: '900', textTransform: 'uppercase', padding: '6px 16px', backgroundColor: '#8bf3db', border: '3px solid #000', borderRadius: '12px' }}>
              🎙️ Tréner Výslovnosti
            </span>

            <div className="mt-6 mb-3">
              <p className="text-[14px] text-gray-600 font-bold m-0">Prečítaj nahlas ({getLangNameInSlovak(targetLang)}):</p>
              <h2 className="text-[38px] font-black text-blue-600 my-2">
                {pronounceWord.target_language}
              </h2>
              <p className="text-[17px] italic text-gray-600 font-bold m-0">
                (= {pronounceWord.source_language})
              </p>
            </div>

            {recognizedText && (
              <p className="text-[15px] text-black font-black bg-gray-100 p-3 rounded-[15px] border-3 border-black mb-5">
                Zachytené: <span className="text-blue-600">"{recognizedText}"</span>
              </p>
            )}

            {hasPronounceResult && !isRecording && (
              <div className="p-4 rounded-[15px] border-3 border-black bg-[#fcef5e] mb-5">
                <div className="text-[14px] font-black text-black">Skóre výslovnosti:</div>
                <div className="text-[38px] font-black my-1" style={{ color: pronounceScore >= 75 ? '#16a34a' : '#dc2626' }}>
                  {pronounceScore}%
                </div>
                <p className="text-[13px] text-black font-bold m-0">
                  {pronounceScore >= 75 
                    ? '🌟 Fantastická výslovnosť!' 
                    : '💡 Skús ešte raz, morský vlk!'}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button 
                onClick={handleToggleRecord} 
                className={`talkbuddy-btn w-full ${isRecording ? 'recording-active' : ''}`}
                style={{ padding: '15px', fontSize: '18px', backgroundColor: '#f43f5e', color: '#fff' }}
              >
                {isRecording ? '🛑 ZASTAVIŤ POČÚVANIE' : '🎙️ HOVORIŤ DO MIKROFÓNU'}
              </button>

              <div className="flex gap-3 mt-1">
                <button onClick={fetchNextPronounceWord} disabled={isRecording} className="talkbuddy-btn flex-1" style={{ padding: '12px', fontSize: '14px', backgroundColor: '#3b82f6', color: '#fff' }}>
                  🔄 ĎALŠIE SLOVO
                </button>
                <button onClick={() => setScreen('menu')} disabled={isRecording} className="talkbuddy-btn flex-1" style={{ padding: '12px', fontSize: '14px', backgroundColor: '#ffffff', color: '#000' }}>
                  🏠 MENU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VÝSLEDKY KVÍZU */}
      {screen === 'results' && (
        <div className="bobbing-element w-full max-w-[440px]" style={{ zIndex: 10 }}>
          <div className="bg-white p-8 rounded-[28px] border-[5px] border-black shadow-[0_12px_0_#000] text-center">
            <h2 className="text-[38px] font-black text-black mb-3">
              🐙 HRA DOKONČENÁ!
            </h2>
            <p className="text-[18px] font-black text-gray-500 mb-6">
              Úspešne si sa vynoril na hladinu!
            </p>
            
            <div className="text-[48px] font-black text-blue-600 bg-[#8bf3db] border-[4px] border-black p-5 rounded-[20px] mb-8 shadow-[0_6px_0_#000]">
              {score} / {words.length} 🎉
            </div>

            <button onClick={() => setScreen('menu')} className="talkbuddy-btn w-full" style={{ backgroundColor: '#fcef5e', color: '#000', fontSize: '20px', padding: '14px' }}>
              ZNOVA NA MENU
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;