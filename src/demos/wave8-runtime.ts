import { createMotionClock, motionEase } from "./motion-core";
import { createScenarioController } from "./scenario-core";
const w8q = <T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
) => root.querySelector<T>(selector)!;
export function gooeyDistance(time: number) {
  const t = ((time % 6000) + 6000) % 6000;
  if (t < 1000) return 92;
  if (t < 2500) return 92 - 68 * motionEase((t - 1000) / 1500);
  if (t < 3500) return 24;
  if (t < 5000) return 24 + 68 * motionEase((t - 3500) / 1500);
  return 92;
}
export function meteorFrame(time: number, index: number) {
  const p = ((((time + index * 917) % 6000) + 6000) % 6000) / 6000;
  return {
    x: 110 - 155 * p + (index % 3) * 22,
    y: -35 + 175 * p,
    opacity: p < 0.1 || p > 0.85 ? 0 : 0.65,
  };
}
type W8View = {
  duration: number;
  loop?: boolean;
  initialPlay?: boolean;
  states: Record<string, string>;
  presets: Record<string, number>;
  paint: (time: number, playing: boolean, reduced: boolean) => string;
};
function w8Player(root: HTMLElement, preview: boolean, view: W8View) {
  const restart = w8q<HTMLButtonElement>(root, "[data-w8-restart]"),
    pause = w8q<HTMLButtonElement>(root, "[data-w8-pause]"),
    status = w8q<HTMLElement>(root, "[data-w8-status]");
  let paused = false,
    last = "",
    end = view.duration;
  let c: ReturnType<typeof createScenarioController>;
  const paint = (t: number, playing: boolean) => {
    const reduced = clock.reduced();
    const phase = view.paint(
      reduced ? 0 : view.loop ? t % view.duration : t,
      playing,
      reduced,
    );
    const state = paused && !reduced ? "paused" : phase;
    pause.disabled = reduced || (!playing && !paused);
    pause.textContent = paused ? "계속 재생" : "일시 정지";
    const text = reduced
      ? "모션을 줄여 정적인 화면으로 표시해요. 내용과 조작은 그대로 사용할 수 있어요."
      : state === "paused"
        ? "일시 정지했어요. 같은 위치에서 계속 재생할 수 있어요."
        : view.states[state];
    if (text && status.textContent !== text) status.textContent = text;
    if (state !== last) {
      last = state;
      c?.state(state);
    }
  };
  const clock = createMotionClock(root, preview, paint);
  const play = (from = 0) => {
    paused = false;
    end = view.loop ? Number.MAX_SAFE_INTEGER : view.duration;
    clock.run(from, end);
  };
  const seek = (time: number, pauseState = false) => {
    paused = pauseState;
    clock.pause();
    clock.seek(time);
  };
  const presets = Object.fromEntries(
    Object.entries(view.presets).map(([key, t]) => [
      key,
      () => seek(t, key === "paused"),
    ]),
  );
  c = createScenarioController(
    root,
    {
      ...presets,
      default: () => (view.initialPlay === false ? seek(0) : play()),
    },
    preview,
  );
  c.on(restart, "click", () => play());
  c.on(pause, "click", () => {
    if (paused) {
      paused = false;
      clock.run(clock.time, end);
    } else {
      paused = true;
      clock.pause();
    }
  });
  root
    .querySelectorAll<HTMLButtonElement>("[data-w8-seek]")
    .forEach((button) =>
      c.on(button, "click", () => seek(Number(button.dataset.w8Seek))),
    );
  root
    .querySelectorAll<HTMLButtonElement>("[data-w8-range]")
    .forEach((button) =>
      c.on(button, "click", () => {
        const [from, to] = button.dataset.w8Range!.split(":").map(Number);
        paused = false;
        end = to;
        clock.run(from, to);
      }),
    );
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      clock.seek(
        view.loop ? time % view.duration : Math.min(time, view.duration),
        true,
      );
    },
  });
}
export function attachWave8BlurFade(root: HTMLElement, preview = false) {
  const card = w8q<HTMLElement>(root, "[data-w8-blur]");
  return w8Player(root, preview, {
    duration: 800,
    states: {
      blurred: "같은 카드가 진입을 기다리고 있어요.",
      entering: "흐림·투명도·이동이 함께 줄어들고 있어요.",
      clear: "카드가 선명해졌어요. 제목과 본문을 읽어 보세요.",
    },
    presets: { blurred: 0, entering: 350, clear: 800, paused: 400 },
    paint(t, playing, reduced) {
      const p = reduced ? 1 : motionEase(t / 800),
        mobile = root.clientWidth <= 520;
      card.style.filter =
        p === 1 ? "none" : `blur(${(1 - p) * (mobile ? 5 : 9)}px)`;
      card.style.opacity = String(p);
      card.style.transform =
        p === 1 ? "none" : `translateY(${(1 - p) * (mobile ? 10 : 18)}px)`;
      return p >= 1 ? "clear" : playing ? "entering" : "blurred";
    },
  });
}
let w8FilterSerial = 0;
export function attachWave8Gooey(root: HTMLElement, preview = false) {
  const filter = w8q<SVGFilterElement>(root, "[data-w8-filter]"),
    group = w8q<SVGGElement>(root, "[data-w8-goo]"),
    circles = root.querySelectorAll<SVGCircleElement>("[data-w8-circle]");
  const id = `w8-goo-${++w8FilterSerial}`;
  filter.id = id;
  if (CSS.supports("filter", `url(#${id})`)) group.style.filter = `url(#${id})`;
  return w8Player(root, preview, {
    duration: 6000,
    loop: true,
    states: {
      separated: "두 원이 떨어져 있어요. 합치기로 연결되는 모습을 확인하세요.",
      merging: "두 원 사이에 액체 같은 연결이 생깁니다.",
      joined: "두 원이 하나의 유기적인 모양으로 이어졌어요.",
      separating: "연결이 가늘어지며 다시 두 원으로 나뉩니다.",
    },
    presets: {
      separated: 0,
      merging: 1700,
      joined: 3000,
      separating: 4200,
      paused: 2000,
    },
    paint(t, _playing, reduced) {
      const distance = reduced ? 92 : gooeyDistance(t);
      circles.forEach((circle, i) =>
        circle.setAttribute("cx", String(240 + (i ? 1 : -1) * distance)),
      );
      return reduced || t < 1000 || t >= 5000
        ? "separated"
        : t < 2500
          ? "merging"
          : t < 3500
            ? "joined"
            : "separating";
    },
  });
}
export function attachWave8Meteors(root: HTMLElement, preview = false) {
  const particles = Array.from(
      root.querySelectorAll<HTMLElement>("[data-w8-meteor]"),
    ),
    sparse = w8q<HTMLInputElement>(root, "[data-w8-sparse]");
  const c = w8Player(root, preview, {
    duration: 6000,
    loop: true,
    states: {
      running: "별똥별은 배경에서만 움직여요. 앞의 링크를 눌러 보세요.",
      sparse: "별똥별 수를 줄였어요. 제목과 버튼은 같은 자리에 있어요.",
    },
    presets: { running: 2000, paused: 2000, sparse: 2000 },
    paint(t, _playing, reduced) {
      const count = root.clientWidth <= 520 || sparse.checked ? 3 : 6;
      particles.forEach((particle, i) => {
        const f = meteorFrame(t, i);
        particle.style.left = `${f.x}%`;
        particle.style.top = `${f.y}%`;
        particle.style.opacity =
          reduced || i >= count ? "0" : String(f.opacity);
      });
      return sparse.checked ? "sparse" : "running";
    },
  });
  c.on(sparse, "change", () => {
    particles.forEach((p, i) => {
      if (i >= 3)
        p.style.opacity =
          sparse.checked || root.clientWidth <= 520
            ? "0"
            : String(meteorFrame(2000, i).opacity);
    });
  });
  return c;
}
export function attachWave8BorderBeam(root: HTMLElement, preview = false) {
  const stage = w8q<HTMLElement>(root, "[data-w8-border-card]"),
    svg = w8q<SVGSVGElement>(root, "[data-w8-border-svg]"),
    rects = svg.querySelectorAll("rect"),
    light = w8q<SVGRectElement>(root, "[data-w8-border-light]"),
    length = w8q<HTMLInputElement>(root, "[data-w8-length]");
  const measure = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    rects.forEach((r) => {
      r.setAttribute("width", String(w - 4));
      r.setAttribute("height", String(h - 4));
    });
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  const c = w8Player(root, preview, {
    duration: 6000,
    loop: true,
    states: {
      running: "빛이 카드 테두리를 따라 움직여요. 내용은 고정되어 있어요.",
      static: "모션을 줄여도 카드의 경계는 남아 있어요.",
    },
    presets: { running: 1800, paused: 1800, static: 0 },
    paint(t, _playing, reduced) {
      light.style.opacity = reduced ? "0" : "1";
      light.style.strokeDasharray = `${length.value} ${100 - Number(length.value)}`;
      light.style.strokeDashoffset = String((-t / 6000) * 100);
      return reduced ? "static" : "running";
    },
  });
  c.on(length, "input", () => {
    light.style.strokeDasharray = `${length.value} ${100 - Number(length.value)}`;
  });
  c.cleanup(() => observer.disconnect());
  return c;
}
export function attachWave8AnimatedBeam(root: HTMLElement, preview = false) {
  const stage = w8q<HTMLElement>(root, "[data-w8-network]"),
    svg = w8q<SVGSVGElement>(root, "[data-w8-network-svg]"),
    nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-w8-node]")),
    paths = Array.from(svg.querySelectorAll<SVGPathElement>("path")),
    light = w8q<SVGPathElement>(root, "[data-w8-network-light]");
  let destroyed = false;
  const measure = () => {
    const box = stage.getBoundingClientRect(),
      w = stage.clientWidth,
      h = stage.clientHeight;
    if (!box.width || !box.height) return;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const points = nodes.map((node) => {
      const r = node.getBoundingClientRect();
      return [
        ((r.left + r.width / 2 - box.left) * w) / box.width,
        ((r.top + r.height / 2 - box.top) * h) / box.height,
      ];
    });
    const d = points.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
    paths.forEach((path) => path.setAttribute("d", d));
    root.dataset.connectionPoints = JSON.stringify(points);
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  nodes.forEach((n) => observer.observe(n));
  document.fonts?.ready.then(() => {
    if (!destroyed) measure();
  });
  const c = w8Player(root, preview, {
    duration: 4200,
    initialPlay: false,
    states: {
      idle: "원본 → 처리 → 결과의 연결입니다. 전송 시연을 눌러 보세요.",
      flowing: "빛이 연결선을 따라 이동합니다. 실제 서버 요청은 보내지 않아요.",
      arrived: "결과 노드에 도착했어요. 다시 전송해 비교할 수 있어요.",
    },
    presets: { idle: 0, flowing: 2000, arrived: 4200, paused: 2200 },
    paint(t, _playing, reduced) {
      const p = reduced ? 1 : Math.min(1, t / 4200);
      light.style.opacity = p > 0 && p < 1 ? "1" : "0";
      light.style.strokeDashoffset = String(12 - p * 112);
      nodes.forEach((node, i) => (node.dataset.active = String(p >= i / 2)));
      return p === 0 ? "idle" : p >= 1 ? "arrived" : "flowing";
    },
  });
  c.cleanup(() => {
    destroyed = true;
    observer.disconnect();
  });
  return c;
}

export function attachWave8Orbit(root: HTMLElement, preview = false) {
  const satellites = Array.from(root.querySelectorAll<HTMLElement>("[data-w8-satellite]"));
  return w8Player(root, preview, {
    duration: 8000,
    loop: true,
    states: {
      orbiting: "네 아이콘이 작업 공간 주위의 두 궤도를 돌아요.",
      static: "두 궤도에 아이콘을 배치했어요.",
    },
    presets: { orbiting: 0, paused: 1600, static: 0 },
    paint(time, playing, reduced) {
      satellites.forEach((satellite, index) => {
        const radius = index < 2 ? 24 : 43;
        const angle = (reduced ? 0 : time / 8000 * Math.PI * 2) + index * Math.PI / 2;
        satellite.style.left = `${50 + Math.cos(angle) * radius}%`;
        satellite.style.top = `${50 + Math.sin(angle) * radius}%`;
      });
      return playing ? "orbiting" : "static";
    },
  });
}

export function attachWave8Flip(root: HTMLElement, preview = false) {
  const card = w8q(root, "[data-w8-flip-card]");
  const [front, back] = card.children;
  const button = w8q<HTMLButtonElement>(root, "[data-w8-flip]");
  const status = w8q(root, "[data-w8-status]");
  let angle = 0;
  let target = 0;
  let start = 0;
  const setAngle = (value: number, playing = false) => {
    angle = value;
    card.style.transform = `rotateY(${angle}deg)`;
    const backside = angle >= 90;
    front.setAttribute("aria-hidden", String(backside));
    back.setAttribute("aria-hidden", String(!backside));
    button.textContent = target === 180 ? "앞면 보기" : "뒷면 보기";
    if (!preview) {
      const message = playing ? "카드를 뒤집고 있어요." : backside ? "뒷면 · 일시와 장소" : "앞면 · 행사 소개";
      if (status.textContent !== message) status.textContent = message;
    }
  };
  const clock = createMotionClock(root, preview, (time, playing) => {
    setAngle(start + (target - start) * motionEase(time / 600), playing);
  });
  const flip = (next: number) => {
    start = angle;
    target = next;
    clock.run(0, 600);
  };
  const controller = createScenarioController(root, {
    default: () => setAngle(0),
    front: () => flip(0),
    flipping: () => flip(target === 180 ? 0 : 180),
    back: () => flip(180),
  }, preview);
  controller.on(button, "click", () => flip(target === 180 ? 0 : 180));
  controller.cleanup(() => clock.destroy());
  controller.set("default");
  controller.ready();
  return Object.assign(controller, {
    seek(time: number) {
      const phase = time % 6000;
      target = phase >= 1200 && phase < 4200 ? 180 : 0;
      const progress = motionEase((phase - 1200) / 600) - motionEase((phase - 4200) / 600);
      setAngle(clock.reduced() ? 0 : progress * 180);
    },
  });
}
