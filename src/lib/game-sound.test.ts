import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { originalGameSounds } from "./original-game-sounds";

describe("original game audio playback", () => {
  const nodes: Array<{ loop: boolean; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];
  const fetchAudio = vi.fn();
  const decode = vi.fn();
  const resume = vi.fn();
  beforeEach(() => {
    vi.resetModules(); nodes.length = 0; localStorage.clear();
    fetchAudio.mockReset().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
    decode.mockReset().mockResolvedValue({ duration: 0.5 }); resume.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal("fetch", fetchAudio);
    vi.stubGlobal("AudioContext", class {
      state = "suspended"; destination = {}; resume = resume; decodeAudioData = decode;
      createBufferSource() {
        const node = { loop: false, buffer: null, connect: vi.fn(), disconnect: vi.fn(), onended: null, start: vi.fn(), stop: vi.fn() };
        nodes.push(node); return node;
      }
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  for (const [game, event] of [["mines", "tick"], ["dice", "win"], ["limbo", "lose"], ["wheel", "win"], ["chicken", "tick"], ["aviator", "win"]] as const) {
    it(`plays ${game}'s own original recording for ${event}`, async () => {
      const { playSound } = await import("./game-sound");
      playSound(event, game);
      await vi.waitFor(() => expect(nodes[0]?.start).toHaveBeenCalledOnce());
      expect(fetchAudio).toHaveBeenCalledWith(originalGameSounds[game]?.[event]);
      expect(resume).toHaveBeenCalled();
    });
  }
  it("keeps unverified native events silent instead of synthesizing them", async () => {
    const { playSound } = await import("./game-sound");
    playSound("takeoff", "aviator"); playSound("bet", "dice");
    expect(fetchAudio).not.toHaveBeenCalled(); expect(nodes).toHaveLength(0);
  });
  it("mutes all recordings and stops active background music", async () => {
    const { startGameAmbience, setSoundEnabled, playSound } = await import("./game-sound");
    startGameAmbience("chicken");
    await vi.waitFor(() => expect(nodes[0]?.start).toHaveBeenCalledOnce());
    expect(nodes[0]?.loop).toBe(true);
    setSoundEnabled(false); expect(nodes[0]?.stop).toHaveBeenCalledOnce();
    const requests = fetchAudio.mock.calls.length;
    playSound("win", "dice"); expect(fetchAudio).toHaveBeenCalledTimes(requests);
  });
  it("does not start background music after leaving while its file is loading", async () => {
    let resolve: ((value: unknown) => void) | undefined;
    fetchAudio.mockImplementation(() => new Promise(r => { resolve = r; }));
    const { startGameAmbience } = await import("./game-sound");
    const stop = startGameAmbience("chicken"); stop();
    resolve?.({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
    await vi.waitFor(() => expect(decode).toHaveBeenCalled());
    expect(nodes).toHaveLength(0);
  });
  it("reuses decoded recordings and allows retry after a download failure", async () => {
    const { playSound } = await import("./game-sound");
    fetchAudio.mockRejectedValueOnce(new Error("offline"));
    playSound("win", "aviator");
    await vi.waitFor(() => expect(fetchAudio).toHaveBeenCalledTimes(1));
    await new Promise(resolve => setTimeout(resolve, 0)); // allow the rejected download's cleanup to finish
    playSound("win", "aviator");
    await vi.waitFor(() => expect(nodes[0]?.start).toHaveBeenCalledOnce());
    playSound("win", "aviator");
    await vi.waitFor(() => expect(nodes[1]?.start).toHaveBeenCalledOnce());
    expect(fetchAudio).toHaveBeenCalledTimes(2);
  });
});