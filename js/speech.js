class SpeakDataSpeech {
  constructor() {
    this.SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;
    this.isListening = false;
    this.languages = ['hi-IN', 'bn-IN', 'en-IN'];
    this.langIndex = 0;
    this.minConfidence = 0.5;
    this.minTranscriptLength = 2;
    this.maxRestarts = 3;
    this.lastConfidence = null;
    this.confidenceHistory = [];

    this._recognition = null;
    this._manualStop = false;
    this._hasResult = false;
    this._restartCount = 0;
    this._restartTimer = null;

    this._onResult = null;
    this._onError = null;
    this._onWaveform = null;

    this._audioContext = null;
    this._analyser = null;
    this._micSource = null;
    this._mediaStream = null;
    this._rafId = null;
    this._lastWaveformTime = 0;
  }

  startListening(onResult, onError, onWaveform) {
    if (this.isListening) {
      this.stopListening();
    }

    this._onResult = typeof onResult === 'function' ? onResult : null;
    this._onError = typeof onError === 'function' ? onError : null;
    this._onWaveform = typeof onWaveform === 'function' ? onWaveform : null;

    if (!this.SpeechRecognition) {
      this._emitError(
        'Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.'
      );
      return;
    }

    this._manualStop = false;
    this._hasResult = false;
    this._restartCount = 0;
    this.langIndex = 0;
    this.isListening = true;

    this._initAudioMeter();
    this._startRecognition();
  }

  stopListening() {
    this._manualStop = true;
    this.isListening = false;

    if (this._restartTimer) {
      clearTimeout(this._restartTimer);
      this._restartTimer = null;
    }

    this._teardownRecognition();
    this._stopAudioMeter();
  }

  speak(text) {
    if (!text || typeof text !== 'string' || !text.trim()) {
      return Promise.resolve();
    }

    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      let settled = false;
      let safetyTimer = null;

      const finish = () => {
        if (settled) return;
        settled = true;
        if (safetyTimer) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        resolve();
      };

      const doSpeak = () => {
        if (settled) return;

        try {
          synth.cancel();
        } catch (err) {
          // Ignore cancel errors on browsers with strict synthesis state
        }

        const utterance = new SpeechSynthesisUtterance(text.trim());
        const voices = synth.getVoices() || [];
        const selectedVoice = this._pickPreferredVoice(voices);

        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang.replace('_', '-');
        } else {
          utterance.lang = 'hi-IN';
        }

        utterance.rate = 0.95;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onend = finish;
        utterance.onerror = finish;

        // Guard against browsers where SpeechSynthesis onend fails to fire
        const estimatedMs = Math.max(4000, text.length * 140);
        safetyTimer = setTimeout(finish, estimatedMs);

        try {
          synth.speak(utterance);
        } catch (err) {
          finish();
        }
      };

      const existingVoices = synth.getVoices();
      if (existingVoices && existingVoices.length > 0) {
        doSpeak();
        return;
      }

      let voiceTimeout = null;
      const onVoicesChanged = () => {
        if (voiceTimeout) {
          clearTimeout(voiceTimeout);
          voiceTimeout = null;
        }
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', onVoicesChanged);
        } else {
          synth.onvoiceschanged = null;
        }
        doSpeak();
      };

      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', onVoicesChanged);
      } else {
        synth.onvoiceschanged = onVoicesChanged;
      }

      voiceTimeout = setTimeout(() => {
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', onVoicesChanged);
        } else if (synth.onvoiceschanged === onVoicesChanged) {
          synth.onvoiceschanged = null;
        }
        doSpeak();
      }, 300);
    });
  }

  _pickPreferredVoice(voices) {
    if (!Array.isArray(voices) || voices.length === 0) {
      return null;
    }

    const normalizeLang = (lang) => (lang || '').replace('_', '-').toLowerCase();

    return (
      voices.find((v) => normalizeLang(v.lang) === 'hi-in') ||
      voices.find((v) => normalizeLang(v.lang).startsWith('hi')) ||
      voices.find((v) => normalizeLang(v.lang) === 'en-in') ||
      voices.find((v) => normalizeLang(v.lang).startsWith('en')) ||
      null
    );
  }

  _startRecognition() {
    if (this._manualStop || !this.isListening) {
      return;
    }

    this._teardownRecognition();

    const recognition = new this.SpeechRecognition();
    recognition.lang = this.languages[this.langIndex] || 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event) => {
      if (this._manualStop) return;

      let finalTranscript = '';
      let bestConfidence = null;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const primaryAlt = result[0];
        if (!primaryAlt) continue;

        if (typeof primaryAlt.confidence === 'number') {
          this.lastConfidence = primaryAlt.confidence;
        }

        if (result.isFinal) {
          let chosenAlt = primaryAlt;
          for (let j = 1; j < result.length; j++) {
            const candidate = result[j];
            if (
              candidate &&
              typeof candidate.confidence === 'number' &&
              candidate.confidence > (chosenAlt.confidence || 0)
            ) {
              chosenAlt = candidate;
            }
          }

          finalTranscript += (chosenAlt.transcript || '') + ' ';
          if (typeof chosenAlt.confidence === 'number') {
            bestConfidence =
              bestConfidence === null
                ? chosenAlt.confidence
                : Math.min(bestConfidence, chosenAlt.confidence);
          }
        }
      }

      finalTranscript = finalTranscript.trim();

      if (finalTranscript.length === 0) {
        return;
      }

      this._hasResult = true;
      const confidence = typeof bestConfidence === 'number' ? bestConfidence : 1;
      this.lastConfidence = confidence;
      this.confidenceHistory.push({
        transcript: finalTranscript,
        confidence,
        lang: recognition.lang,
        timestamp: Date.now()
      });

      this.stopListening();

      if (
        confidence < this.minConfidence ||
        finalTranscript.length < this.minTranscriptLength
      ) {
        this._emitError(
          'Speech was unclear. Please speak clearly closer to the microphone.'
        );
        return;
      }

      if (this._onResult) {
        this._onResult(finalTranscript, confidence);
      }
    };

    recognition.onerror = (event) => {
      if (this._manualStop) return;

      const errorCode = event && event.error ? event.error : 'unknown';

      if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed') {
        this.stopListening();
        this._emitError(
          'Microphone permission denied. Please allow microphone access in your browser settings to use voice logging.'
        );
        return;
      }

      if (errorCode === 'audio-capture') {
        this.stopListening();
        this._emitError(
          'No working microphone was detected. Please check your device microphone and try again.'
        );
        return;
      }

      if (errorCode === 'language-not-supported') {
        if (this.langIndex < this.languages.length - 1) {
          this.langIndex += 1;
          this._scheduleRestart(150);
        } else {
          this.stopListening();
          this._emitError(
            'Selected speech language is not supported on this device.'
          );
        }
        return;
      }

      if (
        errorCode === 'no-speech' ||
        errorCode === 'aborted' ||
        errorCode === 'network'
      ) {
        if (!this._hasResult && this._restartCount < this.maxRestarts) {
          this._restartCount += 1;
          this._scheduleRestart(200);
          return;
        }

        this.stopListening();
        if (errorCode === 'network') {
          this._emitError(
            'Network connection issue interrupted voice recognition. Please check your internet and try again.'
          );
        } else {
          this._emitError(
            'Speech was unclear or no voice was heard. Please tap the mic and try again.'
          );
        }
        return;
      }

      this.stopListening();
      this._emitError(
        'Voice input encountered an unexpected error. Please try again.'
      );
    };

    recognition.onend = () => {
      if (this._manualStop || this._hasResult) {
        if (this.isListening) {
          this.isListening = false;
          this._stopAudioMeter();
        }
        return;
      }

      if (this._restartTimer) {
        return;
      }

      if (this._restartCount < this.maxRestarts) {
        this._restartCount += 1;
        this._scheduleRestart(150);
      } else {
        this.stopListening();
        this._emitError(
          'Speech was unclear or stopped early. Please tap the mic and speak again.'
        );
      }
    };

    this._recognition = recognition;

    try {
      recognition.start();
    } catch (err) {
      if (this._restartCount < this.maxRestarts && !this._manualStop) {
        this._restartCount += 1;
        this._scheduleRestart(200);
      } else {
        this.stopListening();
        this._emitError(
          'Could not start voice recognition. Please wait a moment and try again.'
        );
      }
    }
  }

  _scheduleRestart(delayMs) {
    if (this._manualStop || !this.isListening) {
      return;
    }

    if (this._restartTimer) {
      clearTimeout(this._restartTimer);
    }

    this._restartTimer = setTimeout(() => {
      this._restartTimer = null;
      if (!this._manualStop && this.isListening && !this._hasResult) {
        this._startRecognition();
      }
    }, delayMs);
  }

  _teardownRecognition() {
    if (!this._recognition) {
      return;
    }

    const rec = this._recognition;
    this._recognition = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;

    try {
      rec.abort();
    } catch (err) {
      // Ignore abort errors when recognition is already inactive
    }
  }

  async _initAudioMeter() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true
        }
      });

      if (this._manualStop || !this.isListening) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      if (this._manualStop || !this.isListening) {
        stream.getTracks().forEach((track) => track.stop());
        audioCtx.close().catch(() => {});
        return;
      }

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      this._mediaStream = stream;
      this._audioContext = audioCtx;
      this._micSource = source;
      this._analyser = analyser;
      this._lastWaveformTime = 0;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const frameInterval = 1000 / 30;

      const tick = (timestamp) => {
        if (!this.isListening || this._manualStop || !this._analyser) {
          this._rafId = null;
          return;
        }

        if (timestamp - this._lastWaveformTime >= frameInterval) {
          this._lastWaveformTime = timestamp;
          this._analyser.getByteFrequencyData(dataArray);
          if (this._onWaveform) {
            this._onWaveform(dataArray);
          }
        }

        this._rafId = requestAnimationFrame(tick);
      };

      this._rafId = requestAnimationFrame(tick);
    } catch (err) {
      if (this._manualStop) return;

      const errName = err && err.name ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        this.stopListening();
        this._emitError(
          'Microphone access is blocked. Please allow microphone permission in your browser settings.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        this.stopListening();
        this._emitError(
          'No microphone found on this device. Please connect a microphone and try again.'
        );
      }
      // For other non-fatal meter errors, let SpeechRecognition continue without waveform
    }
  }

  _stopAudioMeter() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    if (this._micSource) {
      try {
        this._micSource.disconnect();
      } catch (err) {
        // Ignore disconnect errors
      }
      this._micSource = null;
    }

    if (this._analyser) {
      try {
        this._analyser.disconnect();
      } catch (err) {
        // Ignore disconnect errors
      }
      this._analyser = null;
    }

    if (this._mediaStream) {
      this._mediaStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (err) {
          // Ignore track stop errors
        }
      });
      this._mediaStream = null;
    }

    if (this._audioContext) {
      try {
        this._audioContext.close().catch(() => {});
      } catch (err) {
        // Ignore close errors
      }
      this._audioContext = null;
    }
  }

  _emitError(message) {
    if (this._onError) {
      this._onError(message);
    }
  }
}

window.SpeakDataSpeech = SpeakDataSpeech;
