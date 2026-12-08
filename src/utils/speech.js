let currentAudio = null;

function fallbackSpeechSynthesis(text, rate = 0.9) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    const speakNow = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = rate;

      const voices = synth.getVoices();
      const jpVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ja') && v.localService) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ja'));

      if (jpVoice) {
        utterance.voice = jpVoice;
      }

      synth.speak(utterance);
    };

    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(speakNow, 30);
    } else {
      speakNow();
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Play Japanese pronunciation via backend cached TTS audio (/api/tts),
 * falling back to browser Web Speech API when offline or opened as file://.
 */
export function speakJapanese(text, rate = 1.0) {
  const clean = String(text || '').trim();
  if (typeof window === 'undefined' || !clean) {
    return false;
  }

  if (window.location.protocol === 'file:') {
    return fallbackSpeechSynthesis(clean, rate);
  }

  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }

    const audio = new Audio(`/api/tts?text=${encodeURIComponent(clean)}`);
    audio.playbackRate = rate;
    currentAudio = audio;

    audio.addEventListener('error', () => {
      if (currentAudio === audio) {
        fallbackSpeechSynthesis(clean, rate);
      }
    });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        fallbackSpeechSynthesis(clean, rate);
      });
    }
    return true;
  } catch {
    return fallbackSpeechSynthesis(clean, rate);
  }
}
