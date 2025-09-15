/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { GoogleGenAI } from '@google/genai';
import { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';

const MicIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z" }) });
const StopIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M6 6h12v12H6z" }) });
const DownloadIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" }) });
const LightbulbIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6C7.8 12.16 7 10.63 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z" }) });
const LoadingSpinnerIcon = () => _jsx("svg", { className: "spinner", viewBox: "0 0 24 24", children: _jsx("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4", fill: "none", strokeDasharray: "80", strokeDashoffset: "60" }) });
const CopyIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" }) });
const CheckIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" }) });
const BackwardIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M12.5 8C9.85 8 7.45 8.99 5.6 10.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z" }) });
const ForwardIcon = () => _jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: _jsx("path", { d: "M11.5 8c2.65 0 5.05.99 6.9 2.6L22 7v9h-9l3.62-3.62c-1.39-1.16-3.16-1.88-5.12-1.88-3.54 0-6.55 2.31-7.6 5.5l-2.37-.78C2.92 11.03 6.85 8 11.5 8z" }) });


function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [journalContent, setJournalContent] = useState('');
  const [reflectionContent, setReflectionContent] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isReflecting, setIsReflecting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [journalHistory, setJournalHistory] = useState(['']);
  const [historyIndex, setHistoryIndex] = useState(0);


  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const aiRef = useRef<GoogleGenAI | null>(null);
  const journalEditorRef = useRef<HTMLTextAreaElement | null>(null);
  const debounceTimeoutRef = useRef<number | null>(null);


  useEffect(() => {
    if (process.env.API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
    } else {
      console.error("API_KEY environment variable not set.");
      setStatusMessage("Error: API Key is not configured.");
    }

    // Cleanup timeout on component unmount
    return () => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }
    };
  }, []);

  useEffect(() => {
    const textarea = journalEditorRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [journalContent]);


  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result;
        if (typeof base64data === 'string') {
          resolve(base64data.substring(base64data.indexOf(',') + 1));
        } else {
          reject(new Error('Failed to convert blob to base64 string.'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const processAudio = async () => {
    if (!aiRef.current) return;
    setIsLoading(true);
    setStatusMessage('Processing audio...');

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    audioChunksRef.current = [];

    try {
      const base64Audio = await blobToBase64(audioBlob);

      const audioPart = {
        inlineData: {
          mimeType: 'audio/webm',
          data: base64Audio,
        },
      };

      const prompt = `You are an expert journal assistant. Your task is to process an audio recording and append it to an existing journal entry.

Context of the existing journal entry (if any, append the new content to it):
---
${journalContent}
---

Instructions:
1.  **Transcribe:** Accurately transcribe the spoken words from the audio. The transcription must be in the same language spoken in the audio.
2.  **Refine & Integrate:** Rewrite the transcription into a coherent, well-organized text in the same language. Remove filler words (like "um," "ah," "like") and fix grammatical errors. Preserve the user's original tone and meaning. Seamlessly integrate the new thoughts with the existing content, creating a single, continuous journal entry.

Output only the complete, updated journal entry.`;

      setStatusMessage('Refining your entry...');
      const response = await aiRef.current.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [audioPart, { text: prompt }] },
      });
      
      const newContent = response.text;
      const newHistory = [...journalHistory.slice(0, historyIndex + 1), newContent];

      setJournalHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setJournalContent(newContent);
      setStatusMessage('Entry updated. Click the lightbulb to generate reflections.');

    } catch (error) {
      console.error('Error processing audio with Gemini:', error);
      setStatusMessage('Sorry, there was an error processing your entry.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReflectClick = async () => {
    if (!journalContent || isLoading || !aiRef.current) return;
    setIsLoading(true);
    setIsReflecting(true);
    setStatusMessage('Generating reflections...');

    try {
      const prompt = `You are a thoughtful and insightful reflection assistant. Your role is to help a user think more deeply about their journal entry.

Based on the following journal entry, provide 2-3 insightful questions or comments. These reflections should be gentle, encouraging, and aim to provoke deeper self-exploration and understanding of their own feelings and experiences.

**Important**: Your entire response, including all questions and comments, must be in the same language as the journal entry.

Journal Entry:
---
${journalContent}
---

**Output Format:**

*   [Your first reflective question or comment.]
*   [Your second reflective question or comment.]`;
      
      const response = await aiRef.current.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }] },
      });
      
      setReflectionContent(response.text);
      setStatusMessage('Reflections are ready. Feel free to record more.');
      
    } catch (error) {
      console.error('Error generating reflections:', error);
      setStatusMessage('Sorry, there was an error generating reflections.');
    } finally {
      setIsLoading(false);
      setIsReflecting(false);
    }
  };

  const startRecording = async () => {
    if (isLoading) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = processAudio;

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setStatusMessage('Recording... Click the button again to stop.');
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setStatusMessage('Microphone access denied. Please enable it in your browser settings.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const handleRecordClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleDownload = () => {
    if (!journalContent || journalContent.trim() === '') {
      return;
    }
    
    const blob = new Blob([journalContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const date = new Date();
    const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    link.download = `journal-${formattedDate}.txt`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  };
  
  const handleCopyClick = () => {
    if (!journalContent || journalContent.trim() === '') return;

    navigator.clipboard.writeText(journalContent).then(() => {
      setIsCopied(true);
      setStatusMessage('Copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000); // Reset icon after 2 seconds
    }, (err) => {
      console.error('Failed to copy: ', err);
      setStatusMessage('Error: Could not copy text.');
    });
  };

  const handleBackward = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setJournalContent(journalHistory[newIndex]);
    }
  };

  const handleForward = () => {
    if (historyIndex < journalHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setJournalContent(journalHistory[newIndex]);
    }
  };
  
  const handleJournalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setJournalContent(newContent);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = window.setTimeout(() => {
      // Only add to history if it's different from the current state in history
      if (newContent !== journalHistory[historyIndex]) {
        const newHistory = [...journalHistory.slice(0, historyIndex + 1), newContent];
        setJournalHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }, 1000); // 1-second debounce delay
  };

  return _jsxs("div", { className: "app-container", children: [
    _jsxs("header", { children: [
      _jsx("h1", { children: "Voice Journal AI" }),
      _jsx("p", { children: "Speak your mind. We'll handle the rest." })
    ]}),
    _jsx("div", { className: "status-message", "aria-live": "polite", children: statusMessage || 'Click the microphone to start your journal entry.' }),
    _jsxs("div", { className: "controls", children: [
      _jsx("button", {
        className: `record-button ${isRecording ? 'recording' : ''}`,
        onClick: handleRecordClick,
        disabled: isLoading,
        "aria-label": isRecording ? 'Stop Recording' : 'Start Recording',
        children: isRecording ? _jsx(StopIcon, {}) : _jsx(MicIcon, {})
      }),
      _jsx("button", {
        className: "reflect-button",
        onClick: handleReflectClick,
        disabled: !journalContent || isLoading,
        "aria-label": "Generate Reflections",
        children: isReflecting ? _jsx(LoadingSpinnerIcon, {}) : _jsx(LightbulbIcon, {})
      })
    ] }),
    _jsxs("main", { className: "content-area", children: [
      _jsx("textarea", {
        ref: journalEditorRef,
        className: "journal-editor",
        value: journalContent,
        onChange: handleJournalChange,
        placeholder: "Your refined journal entry will appear here...",
        "aria-label": "Journal Entry Editor",
        rows: 1
      }),
      _jsxs("div", { className: "bottom-controls", children: [
        _jsx("button", {
          className: "backward-button",
          onClick: handleBackward,
          disabled: historyIndex <= 0 || isLoading,
          "aria-label": "Go to previous version",
          children: _jsx(BackwardIcon, {})
        }),
        _jsx("button", {
          className: "forward-button",
          onClick: handleForward,
          disabled: historyIndex >= journalHistory.length - 1 || isLoading,
          "aria-label": "Go to next version",
          children: _jsx(ForwardIcon, {})
        }),
        _jsx("button", {
          className: "copy-button",
          onClick: handleCopyClick,
          disabled: !journalContent || isLoading,
          "aria-label": "Copy Journal Entry",
          children: isCopied ? _jsx(CheckIcon, {}) : _jsx(CopyIcon, {})
        }),
        _jsx("button", {
          className: "download-button",
          onClick: handleDownload,
          disabled: !journalContent || isLoading,
          "aria-label": "Download Journal Entry",
          children: _jsx(DownloadIcon, {})
        })
      ]}),
      _jsxs("aside", { className: "reflection-panel", children: [
        _jsx("h2", { children: "Reflections" }),
        _jsx("div", {
          className: "reflection-content",
          "aria-live": "polite",
          children: reflectionContent || "Click the lightbulb button to generate reflections on your entry."
        })
      ]})
    ]})
  ]});
}

createRoot(document.getElementById('root')!).render(_jsx(App, {}));