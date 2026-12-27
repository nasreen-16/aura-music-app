// AURA generative audio engine.
// Songs have no source recordings, so each track's genre-driven musical
// signature (key, tempo, chord mood, drum pattern) is synthesized live
// with the Web Audio API and scheduled a few seconds ahead of playback.

const SONG_SIGNATURES = {
  Chill: { key: 3, mode: "minor", bpm: 74, drums: "lofi" },
  "Late Night": { key: 9, mode: "minor", bpm: 68, drums: "lofi" },
  Pop: { key: 0, mode: "major", bpm: 116, drums: "four" },
  Electronic: { key: 7, mode: "minor", bpm: 124, drums: "four" },
  Energy: { key: 5, mode: "major", bpm: 132, drums: "break" },
};

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
const MINOR = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24];

const CHORD_PROGRESSIONS = {
  major: [
    [-3, 0, 4],
    [-5, -1, 2],
    [-3, 0, 4],
    [-5, -1, 2],
  ],
  minor: [
    [-3, 0, 3],
    [-5, -2, 2],
    [-3, 0, 3],
    [-7, -3, 0],
  ],
};

const LOOKAHEAD_SECONDS = 3;
const TICK_MS = 250;

const noteToHz = (rootKey, scale, degree) =>
  261.63 * Math.pow(2, (rootKey + scale[degree + 7]) / 12) / 2;

const parseSignature = (seedKey) => {
  const fallback = { key: 0, mode: "major", bpm: 100, drums: "four" };
  if (!seedKey) return fallback;
  const [keyPart, rest] = seedKey.split("|");
  if (!rest) return fallback;
  const [drums, bpmPart, modePart] = rest.split("-");
  return {
    key: Number(keyPart) || fallback.key,
    mode: modePart === "major" ? "major" : "minor",
    bpm: Number(bpmPart) || fallback.bpm,
    drums: ["four", "lofi", "break"].includes(drums)
      ? drums
      : fallback.drums,
  };
};

class AuraSynthEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.trackSeedKey = null;
    this.startTime = 0;
    this.pauseOffset = 0;
    this.nextStep = 0;
    this.tickTimer = null;
    this.onEnd = null;
    this.active = false;
    this.duration = 210;
    this.volume = 0.7;
  }

  ensureContext() {
    if (this.ctx) return;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);

    this.noiseBuffer = this.ctx.createBuffer(
      1,
      this.ctx.sampleRate,
      this.ctx.sampleRate
    );
    const channel = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }
  }

  applyVolume(volume) {
    this.volume = volume;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        volume,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  // Total seconds of audio delivered since the track last started.
  playedSeconds() {
    if (!this.active || !this.ctx) return this.pauseOffset;
    return Math.max(
      0,
      this.pauseOffset + (this.ctx.currentTime - this.startTime)
    );
  }

  stop() {
    this.active = false;

    if (this.tickTimer) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }

    if (this.master && this.ctx) {
      // Fade out instantly-scheduled audio so stopping is click-free.
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      const master = this.master;
      setTimeout(() => {
        master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }, 80);
    }
  }

  pause() {
    if (!this.active) return;
    this.pauseOffset = this.playedSeconds();
    this.stop();
  }

  seekTo(seconds) {
    this.pauseOffset = Math.max(0, Math.min(this.duration, seconds));
    this.endNotified = false;

    if (!this.active || !this.ctx) return;

    const signature = parseSignature(this.trackSeedKey);
    const stepDuration = 60 / signature.bpm / 4;

    this.stop();
    this.active = true;
    this.startTime = this.ctx.currentTime + 0.05;
    this.nextStep = Math.floor(this.pauseOffset / stepDuration);

    this.tickTimer = window.setInterval(() => {
      this.scheduleUpcoming(signature, stepDuration);
    }, TICK_MS);

    this.scheduleUpcoming(signature, stepDuration);
  }

  // Start/resume playing `offset` seconds into the current track.
  play(offset, seedKey, duration, onEnd) {
    this.ensureContext();
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    if (onEnd) this.onEnd = onEnd;
    this.duration = duration;
    this.trackSeedKey = seedKey;
    this.pauseOffset = Math.max(0, Math.min(duration, offset || 0));
    this.startTime = this.ctx.currentTime + 0.05;
    this.nextStep = 0;
    this.endNotified = false;
    this.active = true;

    this.master.gain.setTargetAtTime(
      this.volume,
      this.ctx.currentTime,
      0.02
    );

    const signature = parseSignature(seedKey);
    const stepDuration = 60 / signature.bpm / 4;

    this.nextStep = Math.floor(this.pauseOffset / stepDuration);

    if (this.tickTimer) {
      window.clearInterval(this.tickTimer);
    }

    this.tickTimer = window.setInterval(() => {
      this.scheduleUpcoming(signature, stepDuration);
    }, TICK_MS);

    this.scheduleUpcoming(signature, stepDuration);
  }

  scheduleUpcoming(signature, stepDuration) {
    if (!this.active || !this.ctx) return;

    const now = this.playedSeconds();
    const scheduleUntil = now + LOOKAHEAD_SECONDS;
    const trackEndTime = this.duration;

    while (this.nextStep * stepDuration < scheduleUntil) {
      const step = this.nextStep;
      const stepTime = this.startTime + (step * stepDuration - this.pauseOffset);

      if (stepTime >= this.ctx.currentTime) {
        this.scheduleStep(step, stepTime, signature, stepDuration);
      }

      this.nextStep += 1;

      if (step * stepDuration >= trackEndTime) {
        // Scheduling reached the end of the track; notify once.
        if (this.onEnd && !this.endNotified) {
          this.endNotified = true;
          window.setTimeout(() => {
            if (this.onEnd) this.onEnd();
          }, Math.max(0, (trackEndTime - this.playedSeconds()) * 1000));
        }
        return;
      }
    }
  }

  scheduleStep(step, time, signature, stepDuration) {
    const scale = signature.mode === "major" ? MAJOR : MINOR;
    const bar = Math.floor(step / 16);
    const inBar = step % 16;
    const chord =
      CHORD_PROGRESSIONS[signature.mode][
        Math.floor(bar / 2) % CHORD_PROGRESSIONS[signature.mode].length
      ];

    // Chord pad on beat 1 of each bar.
    if (inBar === 0) {
      chord.forEach((degree) => {
        this.scheduleTone(
          noteToHz(signature.key, scale, degree),
          time,
          stepDuration * 14,
          "sine",
          0.09
        );
      });
    }

    // Bass on beats 1 and 3.
    if (inBar % 8 === 0) {
      this.scheduleTone(
        noteToHz(signature.key, scale, chord[0]) / 2,
        time,
        stepDuration * 6,
        "triangle",
        0.22
      );
    }

    // Arpeggio melody.
    if (inBar % 2 === 0) {
      const arpIndex = Math.floor(step / 2) % 8;
      this.scheduleTone(
        noteToHz(signature.key, scale, chord[arpIndex % chord.length] + 7),
        time,
        stepDuration * 3,
        signature.drums === "lofi" ? "triangle" : "sawtooth",
        0.05
      );
    }

    // Drums.
    if (signature.drums !== "lofi" && inBar % 4 === 0) {
      this.scheduleKick(time);
    } else if (signature.drums === "lofi" && (inBar === 0 || inBar === 10)) {
      this.scheduleKick(time, 0.5);
    }

    if (inBar % 8 === 4) {
      this.scheduleSnare(time);
    }

    if (inBar % 2 === 1) {
      this.scheduleHat(time);
    }
  }

  scheduleTone(frequency, time, duration, type, gainValue) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.value = frequency;

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(gainValue, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  scheduleKick(time, level = 1) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);

    gain.gain.setValueAtTime(0.5 * level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);

    osc.connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  scheduleSnare(time) {
    const source = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    source.buffer = this.noiseBuffer;
    filter.type = "highpass";
    filter.frequency.value = 1800;

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

    source.connect(filter).connect(gain).connect(this.master);
    source.start(time, 0, 0.25);
  }

  scheduleHat(time) {
    const source = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    source.buffer = this.noiseBuffer;
    filter.type = "highpass";
    filter.frequency.value = 7000;

    gain.gain.setValueAtTime(0.07, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

    source.connect(filter).connect(gain).connect(this.master);
    source.start(time, 0, 0.1);
  }
}

export const synthEngine = new AuraSynthEngine();

export const songSeedKey = (song) => {
  const signature =
    SONG_SIGNATURES[song?.genre] ||
    SONG_SIGNATURES.Pop;
  return `${signature.key}|${signature.drums}-${signature.bpm}-${signature.mode}`;
};

export const trackSignatureLabel = (song) => {
  const signature =
    SONG_SIGNATURES[song?.genre] || SONG_SIGNATURES.Pop;
  return `${signature.bpm} BPM · ${signature.mode}`;
};
