import React, { useState, useRef, useEffect } from 'react';
import { db, storage } from './firebase'; 
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import bgVideo from './assets/bg.mp4';
import bgMusic from './assets/destiny.mp3';
import './App.css';

// --- ХАРИЛЦАН ЯРИАНЫ СТРУКТУР ---
const story = {
  1: {
    text: "Алтан навчис хаялаад л тийм л нэг дулаахан намар анх чамтайгаа учирч билээ. Тийм ээ, чи санаж байна уу?",
    choices: [
      { text: "Мэдээж саналгүй яах вэ ❤️", next: 2 }
    ]
  },
  2: {
    text: "Нээрээ миний хайрын ажил нь хэр байна? Ядарч байна уу? Намар болж байгаа болохоор ядарна шүү.",
    choices: [
      { text: "Гайгүй ээ хайр нь 😊", next: 3 },
      { text: "Харин тийм ээ, ядарч байна шүү 🥺", next: 4 }
    ]
  },
  3: {
    text: "Заа гайгүй байсан ч сайн юм идээрэй, бас ус сайн ууна шүү! Хайр нь хоолны мөнгө хийчихлээ 💳✨",
    choices: [
      { text: "Баярлалаа хайраа 🥰", next: 5 }
    ]
  },
  4: {
    text: "Заа тэгвэл миний хайр нэг амраад, гараад гайгүйхэн шиг юм идээрэй. Хайр нь хоолны мөнгө хийлээ шүү 💳✨",
    choices: [
      { text: "Баярлалаа хайраа 🥰", next: 5 }
    ]
  },
  5: {
    text: "Нээрээ миний хайрын хамгийн дуртай дуу юу вэ? 🎶",
    choices: [
      { text: "Харуу", next: 6 },
      { text: "Destiny", next: 6 },
      { text: "Гангаагийн дуунууд", next: 6 }
    ]
  },
  6: {
    text: "Миний хайр Гангаад дуртай юм чинь хоёулаа тоглолтыг нь үзэх үү? 🍂",
    choices: [
      { text: "Тэгье л дээ хайраа! 😍", next: 7 },
      { text: "Мэдээж тэгье, хэзээ вэ? ❤️", next: 7 }
    ]
  },
  7: {
    text: "Би аль хэдийн тасалбараа авчихсан кк 🎫 8 сарын 28-нд 15:00 цагаас очиж авна аа!",
    choices: [
      { text: "Тасалбараа харъя! ✨", next: 'ticket' }
    ]
  }
};

function App() {
  const [isStarted, setIsStarted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showTicket, setShowTicket] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const audioRef = useRef(null);
  const videoRef = useRef(null);

  const [comment, setComment] = useState('');
  const [image, setImage] = useState(null);
  const [memories, setMemories] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (showTicket) fetchMemories();
  }, [showTicket]);

  // ЭХЛЭХ ТОВЧ ДАРАХ ҮЕД ДУУГ 4 ДЭХ СЕКУНДЭЭС ЭХЛҮҮЛЭХ
  const startSurprise = () => {
    setIsStarted(true);
    if (audioRef.current) {
      audioRef.current.currentTime = 4;
      audioRef.current.volume = 0.6;
      audioRef.current.play().catch((e) => console.log("Audio play blocked", e));
    }
    if (videoRef.current) {
      videoRef.current.play().catch((e) => console.log("Video play blocked", e));
    }
  };

  // ТЕКСТ ҮСЭГ ҮСГЭЭР БИЧИГДЭХ БОЛОН ВИДЕО УДИРДАХ ЛОГИК
  useEffect(() => {
    if (isStarted && !showTicket) {
      setIsTyping(true);
      setDisplayedText("");
      let i = 0;
      const fullText = story[currentStep].text;

      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }

      const interval = setInterval(() => {
        setDisplayedText(fullText.slice(0, i + 1));
        i++;
        if (i >= fullText.length) {
          clearInterval(interval);
          setIsTyping(false);
          if (videoRef.current) {
            videoRef.current.pause();
          }
        }
      }, 45);

      return () => clearInterval(interval);
    }
  }, [currentStep, isStarted, showTicket]);

  const handleChoice = (nextStep) => {
    if (nextStep === 'ticket') {
      setShowTicket(true);
      if (videoRef.current) videoRef.current.pause();
    } else {
      setCurrentStep(nextStep);
    }
  };

  const fetchMemories = async () => {
    try {
      const q = query(collection(db, "memories"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedMemories = [];
      querySnapshot.forEach((doc) => { fetchedMemories.push({ id: doc.id, ...doc.data() }); });
      setMemories(fetchedMemories);
    } catch (err) {}
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!image || !comment) return alert("Зураг болон сэтгэгдлээ оруулна уу!");
    setIsUploading(true);
    try {
      const imageRef = ref(storage, `memories/${image.name + Date.now()}`);
      await uploadBytes(imageRef, image);
      const imageUrl = await getDownloadURL(imageRef);
      await addDoc(collection(db, "memories"), { text: comment, imageUrl: imageUrl, createdAt: serverTimestamp() });
      setComment(''); setImage(null); fetchMemories();
    } catch (error) { alert("Алдаа гарлаа."); } 
    finally { setIsUploading(false); }
  };

  return (
    <div className={`app-container ${showTicket ? 'scrollable' : 'fixed-screen'}`}>
      <video 
        ref={videoRef} 
        src={bgVideo} 
        loop 
        muted 
        playsInline 
        className="bg-video-element" 
      />
      <audio ref={audioRef} src={bgMusic} loop />

      <div className="falling-leaves">
        <div className="leaf">🍂</div>
        <div className="leaf">🍁</div>
        <div className="leaf">🍂</div>
      </div>

      {!isStarted ? (
        /* 1. УГТАХ НҮҮР ХЭСЭГ */
        <div className="start-screen fade-in">
          <h2>хайрдаа зориулсан бяцхан сюрприз... 🤫</h2>
          <p>бэлэн бол утасныхаа дууг жаахан чангалаарарй</p>
          <button onClick={startSurprise} className="start-btn">Эхлэх ❤️</button>
        </div>
      ) : !showTicket ? (
        /* 2. ХАРИЛЦАН ЯРИАНЫ ХЭСЭГ */
        <div className="pov-scene fade-in">
          <div className="speech-bubble-container">
            <div className="speech-bubble">
              {displayedText}
              {isTyping && <span className="cursor">|</span>}
            </div>
          </div>

          {!isTyping && (
            <div className="choices-bottom fade-in">
              {story[currentStep].choices.map((choice, index) => (
                <button key={index} className="choice-btn" onClick={() => handleChoice(choice.next)}>
                  {choice.text}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 3. ТАСАЛБАР БОЛОН ДУРСАМЖИЙН ХЭСЭГ */
        <div className="content-wrapper fade-in">
          <div className="surprise-header">
            <h1>бидний бяцхан болзоо... 🍂</h1>
            <p>2026.08.28-нд 15:00 цагт бэлэн байгаарай!</p>
          </div>

          <div className="digital-ticket">
            <div className="ticket-left">
              <div className="ticket-badge"> ТАСАЛБАР</div>
              <h2 className="ticket-title">НАМАРХАН</h2>
              <h3 className="ticket-subtitle">ГАНГАА (GANGBAY) АМЬД ТОГЛОЛТ</h3>
              <div className="ticket-info">
                <div className="info-block">
                  <span className="label">ХЭЗЭЭ:</span>
                  <span className="value">2026.08.28 <br/> 15:00 цаг</span>
                </div>
                <div className="info-block">
                  <span className="label">ХААНА:</span>
                  <span className="value">SocialPay Park <br/> </span>
                </div>
              </div>
            </div>
            
            <div className="ticket-divider"></div>
            
            <div className="ticket-right">
              <h3 className="stub-title">МАРГАД ❤️</h3>
              <p className="stub-guest">болон:<br/>НАМУУНАА ❤️</p>
            </div>
          </div>

          <div className="memory-form-box">
            <h3>дахиад нэг гоё дурсамж бүтээе 📸</h3>
            <p>Болзооны дараа энд дахин орж ирээд хамт авахуулсан зураг, сэтгэгдлээ үүрд хадгалаарай.</p>
            <form onSubmit={handleUpload}>
              <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
              <textarea placeholder="Тэр оройн мэдрэмжээ энд бичээрэй..." value={comment} onChange={(e) => setComment(e.target.value)} rows="3"></textarea>
              <button type="submit" disabled={isUploading}>{isUploading ? "Хадгалж байна..." : "Дурсамжаа хадгалах ❤️"}</button>
            </form>
          </div>

          <div className="memories-gallery">
            {memories.map((mem) => (
              <div key={mem.id} className="memory-card"><img src={mem.imageUrl} alt="Memory" /><p>{mem.text}</p></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;