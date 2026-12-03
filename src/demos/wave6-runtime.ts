import { createMotionClock } from "./motion-core";
import { createScenarioController } from "./scenario-core";
const w6q = <T extends HTMLElement = HTMLElement>(r: ParentNode, s: string) =>
  r.querySelector<T>(s)!;
const w6text = (e: HTMLElement, value: string) => {
  if (e.textContent !== value) e.textContent = value;
};
export function w6Graphemes(text: string) {
  return typeof Intl.Segmenter === "function"
    ? Array.from(
        new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(text),
        (s) => s.segment,
      )
    : [text];
}
export function w6CountAt(time: number) {
  const p = Math.min(1, Math.max(0, time / 2000));
  return Math.round(12400 * (1 - (1 - p) ** 3));
}
export function w6Ease(p: number) {
  return p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
}
export function w6Image(index: number) {
  const colors = [
    ["#ccdfd7", "#3c7968"],
    ["#d8dff4", "#617bb0"],
    ["#f2dfc2", "#aa7c4b"],
    ["#dddbed", "#8074a4"],
  ][index];
  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280"><rect width="480" height="280" fill="${colors[0]}"/><circle cx="365" cy="60" r="35" fill="#fff7dc"/><path d="M0 180Q100 50 260 190T480 130V280H0Z" fill="${colors[1]}"/><path d="M0 230Q160 140 300 230T480 190V280H0Z" fill="#ffffff" opacity=".3"/><rect x="45" y="52" width="100" height="7" rx="3" fill="white" opacity=".7"/></svg>`,
    )
  );
}
function w6ImageSource(root: HTMLElement, index: number) {
  const config = (window as unknown as { __DEMO__?: { nonce?: string } })
    .__DEMO__;
  return config?.nonce && /^https?:/.test(document.baseURI)
    ? new URL(`/demo-assets/basic-effects-${index}.svg`, document.baseURI).href
    : w6Image(index);
}
export function attachWave6Fade(root: HTMLElement, preview = false) {
  const card = w6q(root, "[data-w6-fade-card]"),
    toggle = w6q<HTMLButtonElement>(root, "[data-w6-toggle]"),
    status = w6q(root, "[data-w6-status]"),
    duration = w6q<HTMLSelectElement>(root, "select");
  let opacity = 1,
    from = 1,
    target = 1,
    lastPhase = "";
  let c: ReturnType<typeof createScenarioController>;
  const paint = (p: number, phase: string) => {
    opacity = p;
    card.style.opacity = String(p);
    card.style.visibility = p === 0 ? "hidden" : "visible";
    card.inert = p <= 0.001 || phase === "hidden" || phase === "fading-out";
    card.setAttribute("aria-hidden", String(card.inert));
    toggle.textContent = target === 0 ? "알림 표시" : "알림 숨기기";
    w6text(
      status,
      {
        visible: "알림이 표시되어 있어요.",
        hidden: "알림이 숨겨졌어요. 자리는 유지합니다.",
        "fading-in": "알림이 나타나고 있어요.",
        "fading-out": "알림이 사라지고 있어요.",
      }[phase]!,
    );
    if (phase !== lastPhase) {
      lastPhase = phase;
      c?.state(phase);
    }
  };
  const clock = createMotionClock(root, preview, (t, playing) => {
    const p = Math.min(1, t / Number(duration.value));
    paint(
      from + (target - from) * w6Ease(p),
      playing
        ? target
          ? "fading-in"
          : "fading-out"
        : target
          ? "visible"
          : "hidden",
    );
  });
  const set = (key: string) => {
    target = ["hidden", "fading-out"].includes(key) ? 0 : 1;
    from = 1 - target;
    if (key.startsWith("fading-")) clock.run(0, Number(duration.value));
    else {
      from = target;
      clock.seek(0);
    }
  };
  c = createScenarioController(
    root,
    Object.fromEntries(
      ["visible", "hidden", "fading-in", "fading-out", "default"].map((key) => [
        key,
        () => set(key === "default" ? "visible" : key),
      ]),
    ),
    preview,
  );
  c.on(toggle, "click", () => {
    if (card.contains(document.activeElement))
      toggle.focus({ preventScroll: true });
    from = opacity;
    target = target ? 0 : 1;
    clock.run(0, Number(duration.value));
  });
  c.on(duration, "change", () => {
    if (clock.running) {
      from = opacity;
      clock.run(0, Number(duration.value));
    }
  });
  c.on(w6q(root, "[data-w6-ack]"), "click", () =>
    w6text(status, "알림을 확인했어요. 표시 전환으로 효과를 비교하세요."),
  );
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      target = 1;
      if (clock.reduced()) {
        paint(1, "visible");
        return;
      }
      const t = time % 4000;
      paint(
        t < 1000
          ? 1
          : t < 1500
            ? 1 - w6Ease((t - 1000) / 500)
            : t < 2500
              ? 0
              : t < 3000
                ? w6Ease((t - 2500) / 500)
                : 1,
        t < 1000 || t >= 3000
          ? "visible"
          : t < 1500
            ? "fading-out"
            : t < 2500
              ? "hidden"
              : "fading-in",
      );
    },
  });
}
export function attachWave6Typewriter(root: HTMLElement, preview = false) {
  const field = w6q<HTMLInputElement>(root, "[data-w6-text]"),
    output = w6q(root, "[data-w6-typed]"),
    spacer = w6q(root, "[data-w6-spacer]"),
    full = w6q(root, "[data-w6-full]"),
    cursor = w6q(root, "[data-w6-cursor]"),
    status = w6q(root, "[data-w6-status]"),
    pause = w6q<HTMLButtonElement>(root, "[data-w6-pause]");
  let text = field.value,
    parts = w6Graphemes(text),
    lastPhase = "";
  let c: ReturnType<typeof createScenarioController>;
  const paint = (t: number, playing: boolean) => {
    const reduced = clock.reduced();
    const phase = reduced
      ? "complete"
      : t < 2500
        ? "typing"
        : t < 4500
          ? "complete"
          : t < 6000
            ? "deleting"
            : "idle";
    const length = reduced
      ? parts.length
      : t < 2500
        ? Math.floor((parts.length * t) / 2500)
        : t < 4500
          ? parts.length
          : t < 6000
            ? Math.ceil(parts.length * (1 - (t - 4500) / 1500))
            : 0;
    w6text(output, parts.slice(0, length).join(""));
    cursor.style.opacity =
      phase === "idle" ? "0" : String(Math.floor(t / 500) % 2 === 0 ? 1 : 0);
    pause.disabled = t >= 6000 || reduced;
    pause.textContent =
      playing || t >= 6000 || reduced ? "일시 정지" : "계속 재생";
    w6text(
      status,
      !playing && t > 0 && t < 6000 && !reduced
        ? "일시 정지됨"
        : {
            typing: "문장을 표시하고 있어요.",
            complete: "문장을 모두 표시했어요.",
            deleting: "문장을 지우고 있어요.",
            idle: "재생이 끝났어요. 다시 재생할 수 있어요.",
          }[phase],
    );
    if (lastPhase !== phase) {
      lastPhase = phase;
      c?.state(phase);
    }
  };
  const clock = createMotionClock(root, preview, paint);
  const apply = () => {
    parts = w6Graphemes(field.value.trim()).slice(0, 36);
    if (!parts.length) parts = w6Graphemes("작은 아이디어를 기록하세요.");
    text = parts.join("");
    field.value = text;
    w6text(spacer, text);
    w6text(full, text);
    clock.run(0, 6000);
  };
  c = createScenarioController(
    root,
    {
      default: () => clock.run(0, 6000),
      typing: () => clock.run(0, 6000),
      complete: () => clock.seek(2500),
      deleting: () => clock.run(4500, 6000),
      idle: () => clock.seek(6000),
    },
    preview,
  );
  c.on(w6q(root, "[data-w6-apply]"), "click", apply);
  c.on(w6q(root, "[data-w6-restart]"), "click", () => clock.run(0, 6000));
  c.on(pause, "click", () =>
    clock.running ? clock.pause() : clock.run(clock.time, 6000),
  );
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      clock.seek(time % 6000, true);
    },
  });
}
export function attachWave6CountUp(root: HTMLElement, preview = false) {
  const number = w6q(root, "[data-w6-number]"),
    start = w6q<HTMLButtonElement>(root, "[data-w6-start]"),
    pause = w6q<HTMLButtonElement>(root, "[data-w6-pause]"),
    status = w6q(root, "[data-w6-status]");
  let lastPhase = "";
  let c: ReturnType<typeof createScenarioController>;
  const paint = (t: number, playing: boolean) => {
    const value = clock.reduced() ? 12400 : w6CountAt(t),
      phase =
        value === 12400
          ? "complete"
          : playing
            ? "counting"
            : t
              ? "paused"
              : "idle";
    w6text(number, value.toLocaleString("ko-KR"));
    start.disabled = playing || value === 12400;
    start.textContent = phase === "paused" ? "계속" : "시작";
    pause.disabled = !playing;
    w6text(
      status,
      {
        idle: "시작을 누르면 2초 동안 증가합니다.",
        counting: "목표 수치까지 증가하고 있어요.",
        paused: "현재 수치에서 일시 정지했어요.",
        complete: "목표 12,400건에 도달했어요.",
      }[phase],
    );
    if (phase !== lastPhase) {
      lastPhase = phase;
      c?.state(phase);
    }
  };
  const clock = createMotionClock(root, preview, paint);
  c = createScenarioController(
    root,
    {
      default: () => clock.seek(0),
      idle: () => clock.seek(0),
      counting: () => clock.run(0, 2000),
      paused: () => clock.seek(1000),
      complete: () => clock.seek(2000),
    },
    preview,
  );
  c.on(start, "click", () => clock.run(clock.time, 2000));
  c.on(pause, "click", () => clock.pause());
  c.on(w6q(root, "[data-w6-restart]"), "click", () => clock.run(0, 2000));
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(t: number) {
      const n = Math.max(0, Math.min(2000, (t % 5000) - 500));
      clock.seek(n, n > 0 && n < 2000);
    },
  });
}
export function attachWave6LazyLoading(root: HTMLElement, preview = false) {
  const list = w6q(root, "[data-w6-list]"),
    cards = Array.from(
      root.querySelectorAll<HTMLElement>("[data-w6-image-card]"),
    ),
    fail = w6q<HTMLInputElement>(root, "[data-w6-fail]"),
    status = w6q(root, "[data-w6-status]");
  let generation = 0,
    lastPreview = 0;
  const states = cards.map(() => "before-entry"),
    attempts = cards.map(() => 0);
  let c: ReturnType<typeof createScenarioController>;
  const paint = (i: number, state: string) => {
    states[i] = state;
    const card = cards[i];
    card.dataset.loadState = state;
    w6q<HTMLImageElement>(card, "img").hidden = state !== "loaded";
    w6q(card, "[data-w6-image-placeholder]").hidden = state === "loaded";
    w6text(
      w6q(card, "[data-w6-image-placeholder]"),
      {
        "before-entry": "화면에 들어오면 불러옵니다",
        loading: "이미지를 불러오는 중…",
        failed: "이미지를 불러오지 못했어요.",
        loaded: "",
      }[state]!,
    );
    w6q<HTMLButtonElement>(card, "[data-w6-retry]").hidden = state !== "failed";
    const count = states.filter((x) => x === "loaded").length;
    w6text(
      status,
      `${count}/4개 이미지 로드됨 · 카드 크기는 그대로 유지됩니다.`,
    );
    fail.disabled = states.every((x) => x === "loaded");
  };
  const load = (i: number, retry = false) => {
    if (states[i] !== "before-entry" && !retry) return;
    const image = w6q<HTMLImageElement>(cards[i], "img"),
      run = ++attempts[i],
      gen = generation,
      bad = fail.checked && !retry;
    if (bad) fail.checked = false;
    paint(i, "loading");
    const finish = (success: boolean) => {
      if (gen !== generation || run !== attempts[i]) return;
      c.later(() => {
        if (gen === generation && run === attempts[i]) {
          paint(i, success ? "loaded" : "failed");
          c.state(success ? "loaded" : "failed");
        }
      }, 350);
    };
    image.onload = () => {
      if (image.complete && image.naturalWidth) finish(true);
    };
    image.onerror = () => {
      if (
        image.getAttribute("src") ===
        (bad ? "data:image/svg+xml,broken" : w6ImageSource(root, i))
      )
        finish(false);
    };
    image.src = bad ? "data:image/svg+xml,broken" : w6ImageSource(root, i);
  };
  const reset = () => {
    generation++;
    c?.cancel();
    list.scrollTop = 0;
    cards.forEach((card, i) => {
      attempts[i]++;
      const image = w6q<HTMLImageElement>(card, "img");
      image.onload = null;
      image.onerror = null;
      image.removeAttribute("src");
      paint(i, "before-entry");
    });
  };
  let observer: IntersectionObserver | null = null;
  const observe = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15)
            load(cards.indexOf(entry.target as HTMLElement));
        }),
      { root: list, threshold: [0.15] },
    );
    cards.forEach((card) => observer!.observe(card));
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        reset();
        if (!preview) observe();
      },
      "before-entry": () => {
        reset();
        if (!preview) observe();
      },
      loading: () => {
        reset();
        load(0);
      },
      loaded: () => {
        reset();
        load(0);
      },
      failed: () => {
        reset();
        fail.checked = true;
        load(0);
      },
    },
    preview,
  );
  cards.forEach((card, i) =>
    c.on(w6q(card, "[data-w6-retry]"), "click", () => load(i, true)),
  );
  c.on(w6q(root, "[data-w6-restart]"), "click", () => c.set("default", true));
  c.cleanup(() => {
    observer?.disconnect();
    cards.forEach((card) => {
      const image = w6q<HTMLImageElement>(card, "img");
      image.onload = null;
      image.onerror = null;
    });
  });
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      const t = time % 8000;
      if (t < lastPreview) reset();
      lastPreview = t;
      const max = list.scrollHeight - list.clientHeight,
        travel = t < 2500 ? 0 : t < 4000 ? w6Ease((t - 2500) / 1500) : 1;
      list.scrollTop = max * travel;
      cards.forEach((card, i) => {
        const required = Math.max(
          0,
          card.offsetTop -
            list.offsetTop -
            list.clientHeight +
            card.offsetHeight * 0.15,
        );
        const progress = max ? Math.min(1, required / max) : 0;
        const inverse =
          progress < 0.5
            ? Math.sqrt(progress / 2)
            : 1 - Math.sqrt((1 - progress) / 2);
        const entered = required === 0 ? 0 : 2500 + 1500 * inverse;
        if (t < entered) return;
        const img = w6q<HTMLImageElement>(card, "img");
        if (!img.hasAttribute("src")) img.src = w6ImageSource(root, i);
        paint(i, t < entered + 350 ? "loading" : "loaded");
      });
    },
  });
}
export function attachWave6SmoothScroll(root: HTMLElement, preview = false) {
  const scroller = w6q(root, "[data-w6-scroll]"),
    sections = Array.from(
      root.querySelectorAll<HTMLElement>("[data-w6-section]"),
    ),
    buttons = Array.from(
      root.querySelectorAll<HTMLButtonElement>("[data-w6-go]"),
    ),
    status = w6q(root, "[data-w6-status]");
  let from = 0,
    to = 0,
    target = 0,
    finishFocus = false,
    lastPhase = "";
  let c: ReturnType<typeof createScenarioController>;
  const offset = (i: number) =>
    Math.min(
      scroller.scrollHeight - scroller.clientHeight,
      sections[i].offsetTop - sections[0].offsetTop,
    );
  const paint = (time: number, playing: boolean) => {
    scroller.scrollTop = from + (to - from) * w6Ease(Math.min(1, time / 600));
    buttons.forEach((b, i) =>
      b.setAttribute("aria-current", i === target ? "location" : "false"),
    );
    const phase = playing
      ? "moving"
      : target === 0
        ? "top"
        : target === 1
          ? "section-2"
          : "section-3";
    w6text(
      status,
      playing
        ? "선택한 섹션으로 이동하고 있어요."
        : `${target + 1}번 섹션 · ${sections[target].textContent?.trim()}`,
    );
    if (!playing && finishFocus && !preview) {
      finishFocus = false;
      sections[target].focus({ preventScroll: true });
    }
    if (phase !== lastPhase) {
      lastPhase = phase;
      c?.state(phase);
    }
  };
  const clock = createMotionClock(root, preview, paint);
  const go = (i: number, focus = true) => {
    clock.pause();
    target = i;
    from = scroller.scrollTop;
    to = offset(i);
    finishFocus = focus;
    const immediate = !!root
      .querySelector<HTMLInputElement>("[data-w6-scroll-mode]:checked")
      ?.value.includes("instant");
    clock.run(immediate || Math.abs(to - from) < 0.5 ? 600 : 0, 600);
  };
  const interrupt = () => {
    finishFocus = false;
    clock.pause();
    w6text(
      status,
      "사용자 스크롤을 우선합니다. 이동할 섹션을 다시 선택할 수 있어요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => go(0, false),
      top: () => go(0, false),
      moving: () => go(2, false),
      "section-2": () => go(1, false),
      "section-3": () => go(2, false),
    },
    preview,
  );
  buttons.forEach((b, i) => c.on(b, "click", () => go(i)));
  c.on(scroller, "wheel", interrupt, { passive: true });
  c.on(scroller, "touchstart", interrupt, { passive: true });
  c.on(scroller, "keydown", (e: KeyboardEvent) => {
    if (
      [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
        " ",
      ].includes(e.key)
    )
      interrupt();
  });
  c.cleanup(() => clock.destroy());
  c.set("default");
  c.ready();
  return Object.assign(c, {
    seek(time: number) {
      const t = time % 8000;
      let a = 0,
        b = 2,
        p = 0;
      if (t < 1000) {
        a = 0;
        b = 0;
        p = 1;
      } else if (t < 1600) p = (t - 1000) / 600;
      else if (t < 3500) p = 1;
      else if (t < 4100) {
        a = 2;
        b = 1;
        p = (t - 3500) / 600;
      } else if (t < 6000) {
        a = 1;
        b = 1;
        p = 1;
      } else if (t < 6600) {
        a = 1;
        b = 0;
        p = (t - 6000) / 600;
      } else {
        a = 0;
        b = 0;
        p = 1;
      }
      target = b;
      scroller.scrollTop =
        offset(a) + (offset(b) - offset(a)) * w6Ease(clock.reduced() ? 1 : p);
      buttons.forEach((button, i) =>
        button.setAttribute(
          "aria-current",
          i === target ? "location" : "false",
        ),
      );
      w6text(
        status,
        p < 1 && a !== b
          ? "선택한 섹션으로 이동하고 있어요."
          : `${target + 1}번 섹션 · ${sections[target].textContent?.trim()}`,
      );
    },
  });
}
