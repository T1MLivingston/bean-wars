class AudioManager {
  constructor() {
    this.muted = false;
    this.sounds = {};
    this.context = null;
  }

  init() {
    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  playSound(frequency, duration = 100) {
    if (this.muted || !this.context) return;

    try {
      const oscillator = this.context.createOscillator();
      const gainNode = this.context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.context.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'square';

      gainNode.gain.setValueAtTime(0.1, this.context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        this.context.currentTime + duration / 1000
      );

      oscillator.start(this.context.currentTime);
      oscillator.stop(this.context.currentTime + duration / 1000);
    } catch (e) {
      console.warn('Error playing sound:', e);
    }
  }

  shoot() {
    this.playSound(800, 50);
  }

  hit() {
    this.playSound(200, 100);
  }

  powerup() {
    this.playSound(1200, 150);
  }

  explosion() {
    this.playSound(100, 200);
  }

  levelComplete() {
    this.playSound(1500, 300);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}

export const audioManager = new AudioManager();
