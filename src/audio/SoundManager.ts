import staticUrl from "../assets/sounds/tv-static.mp3";
import tvOffUrl from "../assets/sounds/tv-off.mp3";
import tvOnUrl from "../assets/sounds/tv-on.mp3";
import cardHoverUrl from "../assets/sounds/card-hover.mp3";
import cardSelectUrl from "../assets/sounds/card-select.mp3";
import cardUnsectUrl from "../assets/sounds/card-unselect.mp3";
import cardDealUrl from "../assets/sounds/card-deal.mp3";

type SoundName =
  | "static"
  | "tvOff"
  | "tvOn"
  | "cardHover"
  | "cardSelect"
  | "cardUnselect"
  | "cardDeal";

class SoundManager {
  private sounds: Record<SoundName, HTMLAudioElement>;

  private masterVolume = 1;

  private muted = false;

  constructor() {
    this.sounds = {
      static: new Audio(staticUrl),

      tvOff: new Audio(tvOffUrl),

      tvOn: new Audio(tvOnUrl),

      cardHover: new Audio(cardHoverUrl),

      cardSelect: new Audio(cardSelectUrl),

      cardDeal: new Audio(cardDealUrl),

      cardUnselect: new Audio(cardUnsectUrl),
    };

    //loop sound
    this.sounds.static.loop = true;

    this.sounds.static.volume = 1;

    //other sound
    this.sounds.tvOff.volume = 0.5;

    this.sounds.tvOn.volume = 0.5;

    this.sounds.cardHover.volume = 0.18;

    this.sounds.cardSelect.volume = 0.35;

    this.sounds.cardUnselect.volume = 0.35;

    this.sounds.cardDeal.volume = 0.35;
  }

  play(name: SoundName, restart = true) {
    if (this.muted) return;

    const sound = this.sounds[name];

    if (restart) {
      sound.currentTime = 0;
    }

    sound.play().catch(() => {
      /*
      Le navigateur peut bloquer
      l'audio avant la première
      interaction utilisateur.
      */
    });
  }

  playHover() {
    if (this.muted) return;

    const sound = this.sounds.cardHover;

    sound.currentTime = 0;

    sound.preservesPitch = false;

    const semitones = [-12, -7, -3, 0, 4, 7, 12];

    const semitone = semitones[Math.floor(Math.random() * semitones.length)];

    sound.playbackRate = Math.pow(2, semitone / 12);

    sound.play().catch(() => {});
  }

  playDeal() {
    if (this.muted) return;

    const sound = this.sounds.cardDeal.cloneNode(true) as HTMLAudioElement;

    sound.volume = 0.35;

    sound.preservesPitch = false;

    sound.playbackRate = 0.9 + Math.random() * 0.2;

    sound.play().catch(() => {});
  }

  stop(name: SoundName) {
    const sound = this.sounds[name];

    sound.pause();

    sound.currentTime = 0;
  }

  startStatic() {
    if (this.muted) return;

    const sound = this.sounds.static;

    if (!sound.paused) {
      return;
    }

    sound.play().catch(() => {});
  }

  stopStatic() {
    this.stop("static");
  }

  setMuted(muted: boolean) {
    this.muted = muted;

    Object.values(this.sounds).forEach((sound) => {
      sound.muted = muted;
    });
  }

  setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));

    Object.values(this.sounds).forEach((sound) => {
      sound.volume = Math.min(1, sound.volume * this.masterVolume);
    });
  }
}

export const soundManager = new SoundManager();
