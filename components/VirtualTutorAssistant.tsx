import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles, Send, Bot, BookOpen, RefreshCw, X,
  ArrowRight, Volume2, VolumeX, Mic, MicOff, UserCheck,
  Paperclip, FileText, ShieldAlert, ShieldCheck, Image as ImageIcon
} from 'lucide-react';
import { COURSES } from '../constants';
import { Course } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import {
  validateTutorMessage,
  validateAttachmentMeta,
  sanitizeDisplayFilename,
  MAX_ATTACHMENTS_PER_MESSAGE,
  MAX_ATTACHMENT_BYTES,
} from '../lib/tutorSecurity';

interface AttachedFile {
  id: string;
  name: string;
  mimeType: string;
  base64Data: string;
  sizeBytes: number;
  previewUrl?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  attachments?: { name: string; mimeType: string; previewUrl?: string }[];
  isBlockedNotice?: boolean;
}

interface VirtualTutorAssistantProps {
  initialCourse?: Course | null;
  onClose?: () => void;
  isFloating?: boolean;
}

function getStoredStudentContext() {
  let profile = {
    name: 'Placide Baundja Ikuba',
    email: 'learner@innovationdemocratie.org',
    cpf: 'CD-KN-89241',
    avatar: '/perfil.jpg',
    level: 12,
    plan: 'Abonnement Professionnel',
    city: 'Johannesburg',
    skills: ['Management Agile', 'Transformation Digitale', 'Leadership Stratégique'],
  };

  try {
    const saved = localStorage.getItem('cerclehub_user_profile');
    if (saved) profile = { ...profile, ...JSON.parse(saved) };
  } catch {
    // Ignore parse errors
  }

  let downloadsCount = 0;
  let myListCount = 0;
  try {
    const dl = localStorage.getItem('cerclehub_downloads');
    if (dl) downloadsCount = JSON.parse(dl).length;
    const ml = localStorage.getItem('cerclehub_mylist');
    if (ml) myListCount = JSON.parse(ml).length;
  } catch {
    // Ignore
  }

  return {
    ...profile,
    certificatesCount: 4,
    downloadsCount,
    myListCount,
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const VirtualTutorAssistant: React.FC<VirtualTutorAssistantProps> = ({
  initialCourse = null,
  onClose,
  isFloating = false,
}) => {
  const { language, t } = useLanguage();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourse ? initialCourse.id : 'all');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [securityWarning, setSecurityWarning] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const hasSpokenWelcomeRef = useRef<boolean>(false);

  const studentContext = getStoredStudentContext();
  const selectedCourse = COURSES.find((c) => c.id === selectedCourseId);

  const getWelcomeMessage = useCallback(
    (lang: 'fr' | 'en') => {
      const firstName = studentContext.name.split(' ')[0] || 'Placide';
      if (lang === 'en') {
        return initialCourse
          ? `Hello ${firstName}. I am Clara, your Academic Portal Assistant for **${initialCourse.title}**.\n\nYou can ask academic questions or attach **PDF documents and images** (up to 5 MB each) for study help.`
          : `Hello ${firstName}. I am Clara, your Innovation Foundation for Democracy Academic Portal Assistant.\n\nYou are at **Level ${studentContext.level}** with **${studentContext.certificatesCount} certificates**. Ask questions about your courses or attach **PDF files and images** to review together!`;
      }
      return initialCourse
        ? `Bonjour ${firstName}. Je suis Clara, votre Assistante du Portail Académique dédiée à **${initialCourse.title}**.\n\nPosez vos questions de cours ou joignez des **documents PDF et images** (5 Mo max par fichier) pour réviser ensemble.`
        : `Bonjour ${firstName}. Je suis Clara, votre Assistante du Portail Académique Innovation Foundation for Democracy.\n\nVous êtes au **Niveau ${studentContext.level}** avec **${studentContext.certificatesCount} certificats**. Posez vos questions de formation ou joignez vos **PDF et images** de cours !`;
    },
    [initialCourse, studentContext.name, studentContext.level, studentContext.certificatesCount]
  );

  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: getWelcomeMessage(language),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakFemaleVoice = useCallback(
    async (rawText: string, lang: 'fr' | 'en') => {
      if (!voiceEnabled) return;
      stopAudio();

      const cleanText = rawText
        .replace(/[*#_`~>]/g, '')
        .replace(/\n+/g, '. ')
        .trim();

      if (!cleanText) return;
      setIsSpeaking(true);

      try {
        const res = await fetch('/api/assistant/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText, language: lang }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.audioBase64 && !data.fallbackTts) {
            const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
            audioRef.current = audio;
            audio.onended = () => setIsSpeaking(false);
            audio.onerror = () => setIsSpeaking(false);
            await audio.play();
            return;
          }
        }
      } catch {
        // Fallback to Web Speech API
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = lang === 'en' ? 'en-GB' : 'fr-FR';
          utterance.rate = 0.96;
          utterance.pitch = 1.08;

          const voices = window.speechSynthesis.getVoices();
          const targetPrefix = lang === 'en' ? 'en' : 'fr';
          const preferredFemaleKeywords =
            lang === 'en'
              ? ['female', 'samantha', 'victoria', 'karen', 'serena', 'kate', 'zira', 'libby', 'sonia', 'uk english female']
              : ['female', 'hortense', 'amelie', 'amélie', 'denise', 'julie', 'léa', 'lea', 'charlotte', 'celine', 'céline', 'aurelie', 'français'];

          const matchingLangVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
          const femaleVoice =
            matchingLangVoices.find((v) =>
              preferredFemaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
            ) || matchingLangVoices[0];

          if (femaleVoice) utterance.voice = femaleVoice;
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          setIsSpeaking(false);
        }
      } else {
        setIsSpeaking(false);
      }
    },
    [voiceEnabled, stopAudio]
  );

  useEffect(() => {
    const welcomeText = getWelcomeMessage(language);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            role: 'assistant',
            content: welcomeText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      }
      return prev;
    });
  }, [language, getWelcomeMessage]);

  useEffect(() => {
    if (!hasSpokenWelcomeRef.current && voiceEnabled) {
      hasSpokenWelcomeRef.current = true;
      const timer = setTimeout(() => {
        speakFemaleVoice(getWelcomeMessage(language), language);
      }, 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [getWelcomeMessage, language, speakFemaleVoice, voiceEnabled]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [stopAudio]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSecurityWarning(null);
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (attachments.length + files.length > MAX_ATTACHMENTS_PER_MESSAGE) {
      setSecurityWarning(
        language === 'en'
          ? `Maximum ${MAX_ATTACHMENTS_PER_MESSAGE} files (PDF or images) per message.`
          : `Maximum ${MAX_ATTACHMENTS_PER_MESSAGE} fichiers (PDF ou images) par message.`
      );
      e.target.value = '';
      return;
    }

    files.forEach((file) => {
      const safeName = sanitizeDisplayFilename(file.name);
      const check = validateAttachmentMeta({
        name: safeName,
        mimeType: file.type,
        sizeBytes: file.size,
      });

      if (!check.allowed) {
        setSecurityWarning(language === 'en' ? check.reasonEn || 'File rejected.' : check.reasonFr || 'Fichier refusé.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64Data = result.includes(',') ? result.split(',')[1] : result;
        if (!base64Data) return;

        setAttachments((prev) => {
          if (prev.length >= MAX_ATTACHMENTS_PER_MESSAGE) return prev;
          return [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: safeName,
              mimeType: file.type,
              base64Data,
              sizeBytes: file.size,
              previewUrl: file.type.startsWith('image/') ? result : undefined,
            },
          ];
        });
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSendMessage = async (textToSend?: string) => {
    const rawQuery = (textToSend ?? inputText).trim();
    const pendingAttachments = textToSend ? [] : attachments;

    if ((!rawQuery && pendingAttachments.length === 0) || isLoading) return;
    setSecurityWarning(null);

    // Client-side security guard (script/code injection, dangerous & sexual content)
    let messageToSend = '';
    if (rawQuery) {
      const check = validateTutorMessage(rawQuery);
      if (!check.allowed) {
        const refusalText =
          language === 'en'
            ? check.reasonEn || 'Request blocked for safety.'
            : check.reasonFr || 'Demande bloquée par sécurité.';
        setSecurityWarning(refusalText);
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-blocked`,
            role: 'assistant',
            content: refusalText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isBlockedNotice: true,
          },
        ]);
        if (!textToSend) setInputText('');
        return;
      }
      messageToSend = check.sanitizedText || '';
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content:
        messageToSend ||
        (language === 'en'
          ? 'Please analyze the attached study file(s).'
          : 'Merci d’analyser le ou les fichier(s) pédagogique(s) joint(s).'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: pendingAttachments.map((a) => ({
        name: a.name,
        mimeType: a.mimeType,
        previewUrl: a.previewUrl,
      })),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) {
      setInputText('');
      setAttachments([]);
    }
    setIsLoading(true);

    const historyPayload = messages
      .filter((m) => !m.isBlockedNotice)
      .slice(-6)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        content: m.content,
      }));

    const courseContextPayload = selectedCourse
      ? {
          id: selectedCourse.id,
          title: selectedCourse.title,
          category: selectedCourse.category,
          description: selectedCourse.description,
        }
      : null;

    const currentStudent = getStoredStudentContext();

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageToSend,
          history: historyPayload,
          courseContext: courseContextPayload,
          language,
          studentContext: currentStudent,
          attachments: pendingAttachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            base64Data: a.base64Data,
          })),
        }),
      });

      const data = await response.json();
      const replyContent =
        data.text ||
        (language === 'en'
          ? 'I am here to assist you with your courses and learner account.'
          : 'Je suis à votre écoute pour vous accompagner dans vos cours.');

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isBlockedNotice: Boolean(data.blocked),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (data.blocked) {
        setSecurityWarning(replyContent);
      } else {
        speakFemaleVoice(replyContent, language);
      }
    } catch {
      const offlineMsg =
        language === 'en'
          ? `Hello ${currentStudent.name}. You are at Level ${currentStudent.level} on your ${currentStudent.plan}. How can I help you with your courses today?`
          : `Bonjour ${currentStudent.name}. Vous êtes au Niveau ${currentStudent.level} sur votre ${currentStudent.plan}. Comment puis-je vous aider aujourd'hui ?`;

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: offlineMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      speakFemaleVoice(offlineMsg, language);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    stopAudio();
    const recognition = new SpeechRec();
    recognition.lang = language === 'en' ? 'en-GB' : 'fr-FR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) handleSendMessage(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const suggestions =
    language === 'en'
      ? selectedCourse
        ? [
            `What are the key takeaways from ${selectedCourse.title}?`,
            `Check my student level and certificates`,
            `Create a 3-question review quiz for this course`,
          ]
        : [
            `Inform me about my student profile & certificates`,
            `Explain democratic governance principles`,
            `How do I earn my IFD certification?`,
          ]
      : selectedCourse
      ? [
          `Quels sont les points clés de ${selectedCourse.title} ?`,
          `Quelles sont mes données étudiant et certificats ?`,
          `Prépare-moi un quiz de révision en 3 questions`,
        ]
      : [
          `Informe-moi sur mon dossier étudiant et mes certificats`,
          `Explique-moi les principes de gouvernance démocratique`,
          `Comment réussir ma certification IFD ?`,
        ];

  const parseBold = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const bulletText = line.trim().replace(/^[-*]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 my-1 pl-1">
            <span className="text-[#E6B878] text-xs font-bold leading-5">•</span>
            <p className="text-xs leading-relaxed text-slate-200">{parseBold(bulletText)}</p>
          </div>
        );
      }
      if (!line.trim()) return <div key={idx} className="h-2" />;
      return (
        <p key={idx} className="text-xs leading-relaxed text-slate-200">
          {parseBold(line)}
        </p>
      );
    });
  };

  const hasSpeechRec =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  return (
    <div
      className={`flex flex-col bg-[#0B1524] text-white ${
        isFloating
          ? 'h-full max-h-[82vh] rounded-2xl border border-[#E6B878]/30 shadow-2xl overflow-hidden'
          : 'min-h-[540px] h-[72vh] rounded-2xl border border-white/10 shadow-xl overflow-hidden'
      }`}
    >
      {/* Top Bar */}
      <div className="relative z-10 bg-[#070E1A] border-b border-white/10 px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2E5B1A] via-[#E6B878] to-[#E63928] flex items-center justify-center text-white shadow-lg shrink-0 relative">
            <Sparkles size={17} />
            {isSpeaking && (
              <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#070E1A] animate-pulse" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-white whitespace-nowrap">
                {isFloating ? 'Clara' : t('Clara • Portail Académique', 'Clara • Academic Portal')}
              </h2>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#2E5B1A]/35 text-[#E6B878] border border-[#2E5B1A]/60 shrink-0 flex items-center gap-1">
                <ShieldCheck size={9} />
                {t('Sécurisé', 'Safe')}
              </span>
            </div>
            <p className="text-[10px] text-slate-300 truncate">
              {isSpeaking
                ? t('Lecture vocale en cours...', 'Speaking clearly...')
                : t('PDF & images (5 Mo max)', 'PDFs & images (5 MB max)')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isFloating && (
            <button
              type="button"
              onClick={() =>
                handleSendMessage(
                  language === 'en'
                    ? 'Inform me about my student profile data, level, and certificates.'
                    : 'Donne-moi les informations de mon profil étudiant, mon niveau et mes certificats.'
                )
              }
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#122036] hover:bg-[#182A46] border border-white/10 text-[11px] font-bold text-[#E6B878] cursor-pointer"
            >
              <UserCheck size={14} />
              {t('Mes Données', 'My Data')}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (voiceEnabled) {
                stopAudio();
                setVoiceEnabled(false);
              } else {
                setVoiceEnabled(true);
              }
            }}
            aria-label={voiceEnabled ? t('Couper le son', 'Mute voice') : t('Activer la voix', 'Enable voice')}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              voiceEnabled
                ? 'bg-[#2E5B1A]/30 border-[#E6B878] text-[#E6B878]'
                : 'bg-[#122036] border-white/10 text-slate-400'
            }`}
            title={voiceEnabled ? t('Couper le son', 'Mute voice') : t('Activer la voix féminine', 'Enable voice')}
          >
            {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                onClose();
              }}
              aria-label={t('Fermer', 'Close')}
              className="p-2 rounded-xl bg-[#122036] hover:bg-[#182A46] text-slate-300 hover:text-white transition-colors cursor-pointer border border-white/10"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Course Selector */}
      <div className="relative z-10 bg-[#0D1A2D] px-4 py-2.5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 text-xs shrink-0 min-w-0">
        <div className="flex items-center gap-1.5 text-slate-300 shrink-0">
          <BookOpen size={13} className="text-[#E63928]" />
          <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-300 whitespace-nowrap">
            {t('Formation :', 'Course:')}
          </span>
        </div>
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          aria-label={t('Formation ciblée', 'Target course')}
          className="bg-[#122036] text-white border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#E6B878] cursor-pointer w-full min-w-0 flex-1 truncate"
        >
          <option value="all">{t('Toutes les formations / Dossier Étudiant', 'All Courses / Student Profile')}</option>
          {COURSES.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      {/* Messages Feed */}
      <div ref={messagesContainerRef} className="relative z-0 flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar min-h-0">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start gap-3 max-w-[92%] md:max-w-[78%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="shrink-0 pt-0.5">
                {msg.role === 'user' ? (
                  <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#E6B878] shadow-md bg-[#122036]">
                    <img src={studentContext.avatar} alt={studentContext.name} className="w-full h-full object-cover aspect-square rounded-full" />
                  </div>
                ) : (
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-md ${
                      msg.isBlockedNotice
                        ? 'bg-[#E63928]'
                        : 'bg-gradient-to-br from-[#2E5B1A] to-[#E63928]'
                    }`}
                  >
                    {msg.isBlockedNotice ? <ShieldAlert size={17} /> : <Bot size={17} />}
                  </div>
                )}
              </div>

              <div
                className={`p-4 rounded-2xl shadow-lg ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#E63928] to-[#C92F20] text-white rounded-tr-none'
                    : msg.isBlockedNotice
                    ? 'bg-[#E63928]/15 border border-[#E63928]/50 text-white rounded-tl-none'
                    : 'bg-[#122036] border border-white/10 text-slate-100 rounded-tl-none'
                }`}
              >
                {msg.role === 'assistant' && !msg.isBlockedNotice && (
                  <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-white/10 text-[10px]">
                    <span className="font-bold text-[#E6B878] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={11} /> {t('Clara • Assistante Académique', 'Clara • Academic Assistant')}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakFemaleVoice(msg.content, language)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#2E5B1A]/30 hover:bg-[#2E5B1A]/50 text-[#E6B878] font-bold cursor-pointer transition-colors"
                    >
                      <Volume2 size={12} />
                      <span>{t('Écouter', 'Listen')}</span>
                    </button>
                  </div>
                )}

                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {msg.attachments.map((att, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 bg-black/25 border border-white/15 rounded-xl px-2.5 py-1.5 text-[11px] text-white"
                      >
                        {att.previewUrl ? (
                          <img src={att.previewUrl} alt={att.name} className="w-8 h-8 rounded object-cover" />
                        ) : (
                          <FileText size={15} className="text-[#F2D200] shrink-0" />
                        )}
                        <span className="max-w-[140px] truncate">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1">{formatMarkdown(msg.content)}</div>

                <div className={`text-[9px] mt-2 text-right ${msg.role === 'user' ? 'text-white/75' : 'text-slate-400'}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-start gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2E5B1A] to-[#E63928] flex items-center justify-center text-white shadow-md">
                <Bot size={17} />
              </div>
              <div className="bg-[#122036] border border-white/10 p-4 rounded-2xl rounded-tl-none">
                <div className="flex items-center gap-2 text-xs text-[#E6B878] font-bold">
                  <RefreshCw size={14} className="animate-spin" />
                  <span>{t('Analyse académique en cours...', 'Analyzing academic request...')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Security Warning Banner */}
      {securityWarning && (
        <div
          role="alert"
          className="mx-4 mb-2 px-3.5 py-2.5 rounded-xl bg-[#E63928]/15 border border-[#E63928]/50 flex items-center justify-between gap-2 text-[11px] text-white"
        >
          <span className="flex items-center gap-2">
            <ShieldAlert size={14} className="text-[#E63928] shrink-0" />
            <span>{securityWarning}</span>
          </span>
          <button
            type="button"
            onClick={() => setSecurityWarning(null)}
            aria-label={t('Fermer l’alerte', 'Dismiss alert')}
            className="text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-[#0D1A2D] border-t border-white/10 flex gap-2 overflow-x-auto hide-scrollbar shrink-0">
        {suggestions.map((sug, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => handleSendMessage(sug)}
            className="px-3 py-1.5 rounded-xl bg-[#122036] hover:bg-[#182A46] border border-white/10 text-[11px] text-slate-200 hover:text-white whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>{sug}</span>
            <ArrowRight size={11} className="text-[#E6B878]" />
          </button>
        ))}
      </div>

      {/* Pending Attachment Chips */}
      {attachments.length > 0 && (
        <div className="px-4 py-2 bg-[#070E1A] border-t border-white/10 flex flex-wrap gap-2 shrink-0">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2 bg-[#122036] border border-[#E6B878]/40 rounded-xl px-2.5 py-1.5 text-[11px] text-white"
            >
              {att.previewUrl ? (
                <img src={att.previewUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
              ) : att.mimeType === 'application/pdf' ? (
                <FileText size={14} className="text-[#F2D200] shrink-0" />
              ) : (
                <ImageIcon size={14} className="text-[#E6B878] shrink-0" />
              )}
              <span className="max-w-[140px] truncate">{att.name}</span>
              <span className="text-[10px] text-slate-400">({formatFileSize(att.sizeBytes)})</span>
              <button
                type="button"
                onClick={() => removeAttachment(att.id)}
                aria-label={t('Retirer le fichier', 'Remove file')}
                className="text-slate-400 hover:text-[#E63928] cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="relative z-10 p-3.5 bg-[#070E1A] border-t border-white/10 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/png,image/jpeg,image/webp,image/gif"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          aria-label={t('Joindre un fichier PDF ou une image', 'Attach PDF or image')}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || attachments.length >= MAX_ATTACHMENTS_PER_MESSAGE}
            className="p-3 rounded-2xl bg-[#122036] hover:bg-[#182A46] disabled:opacity-40 border border-white/15 text-[#E6B878] transition-all cursor-pointer shrink-0"
            title={t(
              `Joindre PDF ou image (${Math.round(MAX_ATTACHMENT_BYTES / (1024 * 1024))} Mo max)`,
              `Attach PDF or image (${Math.round(MAX_ATTACHMENT_BYTES / (1024 * 1024))} MB max)`
            )}
            aria-label={t('Joindre PDF ou image', 'Attach PDF or image')}
          >
            <Paperclip size={18} />
          </button>

          {hasSpeechRec && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={isListening ? t('Arrêter le micro', 'Stop microphone') : t('Parler au micro', 'Speak with microphone')}
              className={`p-3 rounded-2xl transition-all shadow-lg cursor-pointer shrink-0 ${
                isListening
                  ? 'bg-[#E63928] text-white animate-pulse'
                  : 'bg-[#122036] hover:bg-[#182A46] border border-white/15 text-[#E6B878]'
              }`}
              title={t('Parler au micro', 'Speak with microphone')}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}

          <div className="flex-1 min-w-0 bg-[#122036] border border-white/15 focus-within:border-[#E6B878] rounded-2xl px-3.5 py-2.5 flex items-center gap-2 shadow-inner">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              maxLength={2000}
              placeholder={
                language === 'en'
                  ? 'Ask a question or attach PDF/image...'
                  : 'Question ou joindre PDF/image...'
              }
              className="w-full bg-transparent text-white text-xs placeholder-slate-400 outline-none"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={(!inputText.trim() && attachments.length === 0) || isLoading}
            className="p-3 bg-[#E63928] hover:bg-[#C92F20] disabled:opacity-40 text-white rounded-2xl transition-all shadow-lg cursor-pointer shrink-0"
            title={t('Envoyer', 'Send')}
            aria-label={t('Envoyer', 'Send')}
          >
            <Send size={18} />
          </button>
        </form>
        <p className="text-[10px] text-slate-400 mt-2 text-center">
          {t(
            'Accès réservé au portail académique • Scripts, code et contenus dangereux ou sexuels sont bloqués.',
            'Academic portal access only • Scripts, code injection, dangerous, and sexual content are blocked.'
          )}
        </p>
      </div>
    </div>
  );
};

export default VirtualTutorAssistant;
