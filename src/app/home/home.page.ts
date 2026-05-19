import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

interface SceneObject {
  x: number;
  y: number;
  size: number;
  speed: number;
  delay: number;
  opacity?: number;
}

interface Sound {
  id: string;
  icon: string;
  name: string;
  desc: string;
  file: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnDestroy {
  currentTheme = 'day';
  isPlaying = false;
  currentSound = '';
  selectedSound = '';
  isTimerRunning = false;
  timerMinutes = 0;
  remainingTime = 0;
  timerInterval: any;
  audio: HTMLAudioElement | null = null;

  clouds: SceneObject[] = [
    { x: 20, y: 15, size: 90, speed: 12, delay: 0 },
    { x: 45, y: 25, size: 120, speed: 16, delay: 1.5 },
    { x: 72, y: 10, size: 80, speed: 10, delay: 0.8 },
  ];

  stars: SceneObject[] = [
    { x: 10, y: 20, size: 5, speed: 0, delay: 0, opacity: 0.9 },
    { x: 30, y: 35, size: 4, speed: 0, delay: 0, opacity: 0.7 },
    { x: 55, y: 15, size: 6, speed: 0, delay: 0, opacity: 0.85 },
    { x: 68, y: 42, size: 5, speed: 0, delay: 0, opacity: 0.8 },
    { x: 82, y: 10, size: 4, speed: 0, delay: 0, opacity: 0.6 },
  ];

  sounds: Sound[] = [
    {
      id: 'rain',
      icon: '🌧️',
      name: 'Rain',
      desc: 'Gentle rainfall',
      file: 'sound/freesound_community-wind_44100-27055.mp3',
    },
    {
      id: 'waves',
      icon: '🌊',
      name: 'Ocean Waves',
      desc: 'Soothing water sounds',
      file: 'sound/rmultimediaeu-ocean-waves-250310.mp3',
    },
    {
      id: 'forest',
      icon: '🌲',
      name: 'Forest',
      desc: 'Birds and breeze',
      file: 'sound/audiopapkin-forest-ambience-296528.mp3',
    },
  ];

  timerOptions = [5, 10, 15, 20, 30];
  quote = 'Breathe in calm, breathe out worry.';
  quotes = [
    'Breathe in calm, breathe out worry.',
    'Every moment is a fresh beginning.',
    'Peace comes when you let go of what you cannot change.',
    'Slow down and enjoy the simple things.',
    'The sky is wider when your mind is quiet.',
  ];

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'day' ? 'night' : 'day';
  }

  isSoundPlaying(id: string) {
    return this.currentSound === id && this.isPlaying;
  }

  formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  setTimer(minutes: number) {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (minutes === 0) {
      this.stopTimer();
      return;
    }

    this.timerMinutes = minutes;
    this.remainingTime = minutes * 60;
    this.isTimerRunning = true;

    if (this.selectedSound) {
      this.playSound(this.selectedSound);
    }

    this.timerInterval = setInterval(() => {
      this.remainingTime -= 1;
      if (this.remainingTime <= 0) {
        this.stopTimer();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.isTimerRunning = false;
    this.timerMinutes = 0;
    this.remainingTime = 0;
    this.stopAllSounds();
  }

  randomQuote() {
    const index = Math.floor(Math.random() * this.quotes.length);
    this.quote = this.quotes[index];
  }

  getSoundName(id: string) {
    const sound = this.sounds.find((item) => item.id === id);
    return sound ? sound.name : 'Relaxation';
  }

  getAudioUrl(sound: Sound) {
    if (/^https?:\/\//i.test(sound.file)) {
      return sound.file;
    }
    const baseUri = document.baseURI || window.location.href;
    return `${baseUri.replace(/\/$/, '')}/assets/${sound.file}`;
  }

  selectSound(id: string) {
    this.selectedSound = this.selectedSound === id ? '' : id;
  }

  isSelectedSound(id: string) {
    return this.selectedSound === id;
  }

  togglePreview(id: string) {
    if (this.currentSound === id && this.isPlaying) {
      this.stopAllSounds();
      return;
    }
    this.playSound(id);
  }

  playSound(id: string) {
    const sound = this.sounds.find((item) => item.id === id);
    if (!sound) {
      console.error('Sound tidak ditemukan:', id);
      return;
    }

    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.src = '';
    }

    const url = this.getAudioUrl(sound);
    const newAudio = document.createElement('audio');
    newAudio.src = url;
    newAudio.preload = 'auto';
    newAudio.loop = true;
    newAudio.volume = 0.8;

    this.audio = newAudio;

    try {
      this.audio.load();
      this.audio.play().then(() => {
        this.currentSound = id;
        this.isPlaying = true;
      }).catch((error) => {
        console.error('Audio gagal diputar:', error, 'src=', url);
      });
    } catch (error) {
      console.error('Gagal memulai audio:', error, 'src=', url);
    }
  }

  stopAllSounds() {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch (error) {
        console.warn('Gagal menghentikan audio:', error);
      }
    }
    this.currentSound = '';
    this.isPlaying = false;
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    if (this.audio) {
      this.audio.pause();
    }
  }
}