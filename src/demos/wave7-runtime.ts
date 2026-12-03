import { createScenarioController } from "./scenario-core";
import { createMotionClock, motionEase } from "./motion-core";
const w7q = <T extends HTMLElement = HTMLElement>(
  root: ParentNode,
  s: string,
) => root.querySelector<T>(s)!;
const w7text = (node: HTMLElement, text: string) => {
  if (node.textContent !== text) node.textContent = text;
};
export function scrambleFrame(time: number, seed = 37) {
  const target = "DESIGN SYSTEM",
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&",
    p = Math.max(0, Math.min(1, time / 1800)),
    frame = Math.floor(Math.max(0, time) / 65);
  return Array.from(target, (char, i) =>
    char === " " || p >= (i + 1) / target.length
      ? char
      : alphabet[
          (((Math.imul(seed + frame * 17 + i * 131, 2654435761) >>> 0) ^
            (i * 17)) >>>
            0) %
            alphabet.length
        ],
  ).join("");
}
export function rotateFrame(time: number) {
  const t = ((time % 6000) + 6000) % 6000,
    index = Math.floor(t / 2000),
    p = Math.max(0, Math.min(1, ((t % 2000) - 1600) / 400));
  return { from: index, to: (index + 1) % 3, progress: motionEase(p) };
}
export function kineticFrame(time: number, index: number) {
  return motionEase((time - index * 300) / 1200);
}
export function revealFrame(time: number, row: number) {
  return motionEase((time - row * 150) / 700);
}
type W7View = {
  duration: number;
  initialPlay?: boolean;
  states: Record<string, string>;
  presets: Record<string, number>;
  paint: (time: number, playing: boolean, reduced: boolean) => string;
  previewTime?: (time: number) => number;
  pauseAt?: (time: number) => number;
  nextAt?: (time: number) => number;
  repeatDelay?: number;
};
function w7Player(root: HTMLElement, preview: boolean, view: W7View) {
  const start = w7q<HTMLButtonElement>(root, "[data-w7-restart]"),
    pause = w7q<HTMLButtonElement>(root, "[data-w7-pause]"),
    status = w7q(root, "[data-w7-status]"),
    repeat = root.querySelector<HTMLInputElement>("[data-w7-repeat]");
  const replayLabel = start.textContent || "다시 재생";
  let paused = false,
    loopQueued = false,
    lastPhase = "";
  let c: ReturnType<typeof createScenarioController>;
  const paint = (t: number, playing: boolean) => {
    const reduced = clock.reduced();
    if (reduced) {
      paused = false;
      loopQueued = false;
      c?.cancel();
    }
    const visualPhase = view.paint(t, playing, reduced),
      phase = paused && !reduced ? "paused" : visualPhase;
    w7text(start, reduced ? "정적 화면 보기" : replayLabel);
    pause.disabled = reduced || (!playing && !paused && !loopQueued);
    pause.textContent = paused ? "계속 재생" : "일시 정지";
    if (repeat) repeat.disabled = reduced;
    w7text(
      status,
      reduced
        ? "기기의 모션 줄이기 설정에 따라 글자를 바로 표시해요."
        : phase === "paused"
          ? "일시 정지했어요. 계속 재생하거나 처음부터 볼 수 있어요."
          : view.states[phase] || view.states.ready || "효과를 비교해 보세요.",
    );
    if (phase !== lastPhase) {
      lastPhase = phase;
      c?.state(phase);
    }
    if (
      !preview &&
      !playing &&
      !paused &&
      !reduced &&
      repeat?.checked &&
      t >= view.duration &&
      !loopQueued
    ) {
      loopQueued = true;
      c.later(() => {
        loopQueued = false;
        if (repeat.checked && !paused) clock.run(0, view.duration);
      }, view.repeatDelay || 0);
    }
  };
  const clock = createMotionClock(root, preview, paint);
  const restart = () => {
    c.cancel();
    paused = false;
    loopQueued = false;
    clock.run(0, view.duration);
  };
  const presets = Object.fromEntries(
    Object.entries(view.presets).map(([key, time]) => [
      key,
      () => {
        paused = key === "paused";
        loopQueued = false;
        clock.pause();
        clock.seek(time);
      },
    ]),
  );
  c = createScenarioController(
    root,
    {
      ...presets,
      default: () => {
        paused = false;
        loopQueued = false;
        if (view.initialPlay !== false) clock.run(0, view.duration);
        else clock.seek(0);
      },
    },
    preview,
  );
  c.on(start, "click", restart);
  c.on(pause, "click", () => {
    c.cancel();
    loopQueued = false;
    if (paused) {
      paused = false;
      clock.run(clock.time >= view.duration ? 0 : clock.time, view.duration);
    } else {
      paused = true;
      clock.pause();
      if (view.pauseAt) clock.seek(view.pauseAt(clock.time));
    }
  });
  const next = root.querySelector("[data-w7-next]");
  if (next && view.nextAt)
    c.on(next, "click", () => {
      c.cancel();
      loopQueued = false;
      paused = true;
      clock.pause();
      clock.seek(view.nextAt!(clock.time));
    });
  if (repeat)
    c.on(repeat, "change", () => {
      c.cancel();
      loopQueued = false;
      if (repeat.checked && !paused && clock.time >= view.duration) restart();
    });
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      clock.seek(
        view.previewTime
          ? view.previewTime(time)
          : Math.min(time, view.duration),
        true,
      );
    },
  });
}
export function attachWave7KineticTypography(
  root: HTMLElement,
  preview = false,
) {
  const words = Array.from(
    root.querySelectorAll<HTMLElement>("[data-w7-word]"),
  );
  return w7Player(root, preview, {
    duration: 2500,
    states: {
      ready: "완성된 단어가 같은 자리에 준비되어 있어요.",
      playing: "단어가 이동·회전·크기 변화로 들어오고 있어요.",
      settled: "모든 단어가 제자리에 도착했어요.",
      paused: "일시 정지",
    },
    presets: { ready: 0, playing: 600, settled: 2500, paused: 800 },
    paint(t, playing, reduced) {
      words.forEach((word, i) => {
        const p = reduced ? 1 : kineticFrame(t, i);
        word.style.transform =
          p === 1
            ? "none"
            : `translateY(${(1 - p) * 28}px) rotate(${(1 - p) * [-6, 4, -4, 6][i]}deg) scale(${0.88 + 0.12 * p})`;
        word.style.opacity = String(p);
      });
      return reduced || t >= 2500 ? "settled" : playing ? "playing" : "ready";
    },
  });
}
export function attachWave7TextScramble(root: HTMLElement, preview = false) {
  const output = w7q(root, "[data-w7-scramble]");
  return w7Player(root, preview, {
    duration: 1800,
    states: {
      ready: "원문 DESIGN SYSTEM의 해독을 준비합니다.",
      scrambling: "임시 문자가 순서대로 원문에 확정되고 있어요.",
      resolved: "DESIGN SYSTEM으로 해독을 마쳤어요.",
      paused: "일시 정지",
    },
    presets: { ready: 0, scrambling: 700, resolved: 1800, paused: 900 },
    paint(t, playing, reduced) {
      w7text(output, scrambleFrame(reduced ? 1800 : t));
      return reduced || t >= 1800
        ? "resolved"
        : playing
          ? "scrambling"
          : "ready";
    },
  });
}
export function attachWave7WordRotate(root: HTMLElement, preview = false) {
  const words = Array.from(
      root.querySelectorAll<HTMLElement>("[data-w7-rotating]"),
    ),
    readable = w7q(root, "[data-w7-readable]"),
    names = ["기록", "정리", "공유"];
  return w7Player(root, preview, {
    duration: 6000,
    states: {
      record: "문장 안에서 ‘기록’ 단어를 보여 줍니다.",
      organize: "문장 안에서 ‘정리’ 단어를 보여 줍니다.",
      share: "문장 안에서 ‘공유’ 단어를 보여 줍니다.",
      paused: "일시 정지",
    },
    presets: { record: 0, organize: 2000, share: 4000, paused: 2000 },
    pauseAt(t) {
      const f = rotateFrame(t);
      return (f.progress >= 0.5 ? f.to : f.from) * 2000;
    },
    nextAt(t) {
      return ((Math.floor(t / 2000) + 1) % 3) * 2000;
    },
    paint(t, _playing, reduced) {
      const frame = rotateFrame(t),
        p = reduced ? 0 : frame.progress;
      words.forEach((word, i) => {
        word.style.transform = `translateY(${i === frame.from ? -100 * p : i === frame.to ? 100 * (1 - p) : 100}%)`;
        word.style.visibility =
          i === frame.from || i === frame.to ? "visible" : "hidden";
      });
      const current = p >= 1 ? frame.to : frame.from;
      w7text(readable, `아이디어를 ${names[current]}하세요.`);
      return ["record", "organize", "share"][current];
    },
  });
}
export function attachWave7TextReveal(root: HTMLElement, preview = false) {
  const lines = Array.from(
      root.querySelectorAll<HTMLElement>("[data-w7-reveal-line]"),
    ),
    stage = w7q(root, "[data-w7-stage]");
  let rows: number[] = [],
    destroyed = false;
  const measure = () => {
    const tops: number[] = [];
    rows = lines.map((line) => {
      const top = Math.round(line.parentElement!.getBoundingClientRect().top);
      let row = tops.findIndex((t) => Math.abs(t - top) < 2);
      if (row < 0) {
        row = tops.length;
        tops.push(top);
      }
      return row;
    });
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  document.fonts?.ready.then(() => {
    if (!destroyed) measure();
  });
  const c = w7Player(root, preview, {
    duration: 1200,
    states: {
      masked: "원문은 존재하고 줄별 마스크 안에 가려져 있어요.",
      revealing: "각 줄이 마스크 아래에서 위로 드러나고 있어요.",
      revealed: "전체 제목이 드러났어요. 글자를 선택할 수 있어요.",
      paused: "일시 정지",
    },
    presets: { masked: 0, revealing: 400, revealed: 1200, paused: 500 },
    paint(t, playing, reduced) {
      lines.forEach((line, i) => {
        const p = reduced ? 1 : revealFrame(t, rows[i] || 0);
        line.style.transform =
          p === 1 ? "none" : `translateY(${(1 - p) * 125}%)`;
      });
      return reduced || t >= 1200
        ? "revealed"
        : playing
          ? "revealing"
          : "masked";
    },
  });
  c.cleanup(() => {
    destroyed = true;
    observer.disconnect();
  });
  return c;
}
export function attachWave7Shimmer(root: HTMLElement, preview = false) {
  const layer = w7q(root, "[data-w7-shine]");
  return w7Player(root, preview, {
    duration: 1500,
    initialPlay: false,
    repeatDelay: 1000,
    states: {
      rest: "원문은 항상 읽을 수 있어요. 강조 재생으로 빛을 더해 보세요.",
      sweeping: "읽을 수 있는 원문 위로 얇은 빛이 한 번 지나갑니다.",
      repeating: "빛 강조를 간격을 두고 반복합니다.",
      paused: "일시 정지",
    },
    presets: { rest: 0, sweeping: 600, repeating: 600, paused: 700 },
    previewTime(t) {
      return t < 1000 ? 0 : Math.min(1500, t - 1000);
    },
    paint(t, playing, reduced) {
      const p = Math.min(1, t / 1500);
      layer.style.opacity = !reduced && t > 0 && t < 1500 ? "1" : "0";
      layer.style.backgroundPosition = `${200 - 400 * motionEase(p)}% 50%`;
      return !reduced && playing && t < 1500 ? "sweeping" : "rest";
    },
  });
}
