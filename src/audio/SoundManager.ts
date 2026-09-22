import staticUrl from "../assets/sounds/tv-static.mp3";
import tvOffUrl from "../assets/sounds/tv-off.mp3";
import tvOnUrl from "../assets/sounds/tv-on.mp3";
import cardHoverUrl from "../assets/sounds/card-hover.mp3";
import cardSelectUrl from "../assets/sounds/card-select.mp3";
import cardUnsectUrl from "../assets/sounds/card-unselect.mp3";
import cardDealUrl from "../assets/sounds/card-deal.mp3";
import zoomUrl from "../assets/sounds/zoom.mp3";
import zoomOutUrl from "../assets/sounds/zoom-out.mp3";
import mainOstUrl from "../assets/sounds/main-ost.mp3";
import clickUrl from "../assets/sounds/click.mp3";

type SoundName =
  | "static"
  | "tvOff"
  | "tvOn"
  | "cardHover"
  | "cardSelect"
  | "cardUnselect"
  | "cardDeal"
  | "zoom"
  | "zoomOut"
  | "click"
  | "mainOst";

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

      zoom: new Audio(zoomUrl),

      zoomOut: new Audio(zoomOutUrl),

      mainOst: new Audio(mainOstUrl),

      click: new Audio(clickUrl),

      cardUnselect: new Audio(cardUnsectUrl),
    };

    //loop sound
    this.sounds.static.loop = true;

    this.sounds.static.volume = 0.3;

    this.sounds.mainOst.loop = true;

    this.sounds.mainOst.volume = 0.2;

    //other sound
    this.sounds.tvOff.volume = 0.4;

    this.sounds.tvOn.volume = 0.4;

    this.sounds.cardHover.volume = 0.18;

    this.sounds.cardSelect.volume = 0.35;

    this.sounds.cardUnselect.volume = 0.35;

    this.sounds.cardDeal.volume = 0.35;

    this.sounds.zoom.volume = 0.35;

    this.sounds.zoomOut.volume = 0.35;

    this.sounds.click.volume = 0.05;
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

  startMainOst() {
    if (this.muted) return;

    const sound = this.sounds.mainOst;

    if (!sound.paused) {
      return;
    }

    sound.play().catch(() => {});
  }

  stopMainOst() {
    this.stop("mainOst");
  }
}

export const soundManager = new SoundManager();
