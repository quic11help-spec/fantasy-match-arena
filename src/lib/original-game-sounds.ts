import diamond from "@/assets/game-sounds/mines-diamond-reveal.mp3.asset.json";
import mine from "@/assets/game-sounds/mines-mine-explosion.mp3.asset.json";
import diceWin from "@/assets/game-sounds/dice-win.mp3.asset.json";
import diceLose from "@/assets/game-sounds/dice-lose.mp3.asset.json";
import slider from "@/assets/game-sounds/dice-slider-drag.mp3.asset.json";
import limboWin from "@/assets/game-sounds/limbo-win.mp3.asset.json";
import limboLose from "@/assets/game-sounds/limbo-lose.mp3.asset.json";
import coin from "@/assets/game-sounds/coin-progressbar.m4a.asset.json";
import settlement from "@/assets/game-sounds/wheel-settlement.mp3.asset.json";
import background from "@/assets/game-sounds/chicken-background-music.mp3.asset.json";
import button from "@/assets/game-sounds/chicken-button.mp3.asset.json";
import jump from "@/assets/game-sounds/chicken-jump.mp3.asset.json";
import collision from "@/assets/game-sounds/chicken-collision-impact.mp3.asset.json";
import cash from "@/assets/game-sounds/crash-cashedout.mp3.asset.json";
import crash from "@/assets/game-sounds/crash-crash.mp3.asset.json";

export type GameSound = "bet" | "win" | "lose" | "tick" | "takeoff" | "crash" | "button";
type SourceSounds = Partial<Record<GameSound | "background" | "winCoin", string>>;
// Only source-confirmed events: a missing event is silent, not an invented sound.
export const originalGameSounds: Readonly<Record<string, SourceSounds>> = {
  mines: { tick: diamond.url, lose: mine.url },
  dice: { win: diceWin.url, lose: diceLose.url, tick: slider.url },
  // Source Limbo: no sound on Bet; win.mp3 then coin-progressbar ~0.8s later; lose.mp3 on a loss.
  limbo: { win: limboWin.url, lose: limboLose.url, winCoin: coin.url },
  wheel: { win: settlement.url, lose: settlement.url },
  chicken: { background: background.url, button: button.url, tick: jump.url, lose: collision.url },
  aviator: { win: cash.url, crash: crash.url, lose: crash.url },
};