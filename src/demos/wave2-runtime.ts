import { createScenarioController } from "./scenario-core";
import { measureText, formatTextMetrics, limitText } from "./input-metrics.mjs";
type WaveController = ReturnType<typeof createScenarioController>;
function waveNode<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  selector: string,
) {
  return root.querySelector<T>(selector)!;
}
function waveOn(
  c: WaveController,
  root: HTMLElement,
  selector: string,
  type: string,
  fn: (event: any) => void,
) {
  c.on(waveNode(root, selector), type, fn);
}
function waveStatus(root: HTMLElement, text: string) {
  waveNode(root, "[data-w2-status]").textContent = text;
}
function wavePress(root: HTMLElement, selector: string, value: string) {
  root
    .querySelectorAll<HTMLButtonElement>(selector)
    .forEach((el) =>
      el.setAttribute("aria-pressed", String(el.dataset.value === value)),
    );
}
function waveScroll(root: HTMLElement, fraction: number) {
  const el = waveNode(root, "[data-w2-scroll]");
  el.scrollTop = (el.scrollHeight - el.clientHeight) * fraction;
}

export function attachWaveNav(root: HTMLElement, preview = false) {
  let active = "home",
    menu = false;
  let c: WaveController;
  const show = (value: string, open = false, narrow = false) => {
    active = value;
    menu = open;
    root.dataset.narrow = String(narrow);
    root.dataset.menu = String(open);
    root.querySelectorAll<HTMLAnchorElement>("[data-w2-nav]").forEach((el) => {
      if (el.dataset.w2Nav === value) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    waveNode(root, "[data-w2-menu]").setAttribute(
      "aria-expanded",
      String(menu),
    );
    waveNode(root, "[data-w2-page]").textContent =
      {
        home: "팀의 작업을 한곳에서",
        products: "노트·보드·자동화",
        resources: "팀을 위한 사용 가이드",
      }[value] || "";
    waveStatus(
      root,
      `${{ home: "홈", products: "제품", resources: "자료" }[value]} 화면 · ${open ? "메뉴 펼침" : "메뉴 닫힘"}`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show("home"),
      home: () => show("home"),
      products: () => show("products"),
      menu: () => show(active, true),
      compact: () => show(active, true, true),
    },
    preview,
  );
  root.querySelectorAll("[data-w2-nav]").forEach((el) =>
    c.on(el, "click", (e: Event) => {
      e.preventDefault();
      show((el as HTMLElement).dataset.w2Nav!, false, innerWidth < 420);
      c.state(active === "home" ? "home" : "products");
    }),
  );
  waveOn(c, root, "[data-w2-menu]", "click", () => {
    show(active, !menu, innerWidth < 420);
    c.state(menu ? "menu" : active === "home" ? "home" : "products");
  });
  c.on(root, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu) {
      e.preventDefault();
      e.stopPropagation();
      show(active, false, innerWidth < 420);
      waveNode(root, "[data-w2-menu]").focus();
      c.state("home");
    }
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveHero(root: HTMLElement, preview = false) {
  let theme = "team";
  let c: WaveController;
  const show = (key: string) => {
    root.dataset.hero = key;
    waveNode(root, "[data-w2-hero-heading]").textContent =
      theme === "team"
        ? "팀의 아이디어를 실행으로"
        : "자료를 모으고, 연결하고, 발견하세요";
    waveNode<HTMLButtonElement>(root, "[data-w2-start]").disabled =
      key === "busy";
    waveNode(root, "[data-w2-start]").textContent =
      key === "busy"
        ? "작업 공간 준비 중…"
        : key === "complete"
          ? "준비된 공간 열기"
          : "무료 작업 공간 만들기";
    waveNode(root, "[data-w2-hero-result]").hidden = key !== "complete";
    waveStatus(
      root,
      key === "complete"
        ? "체험용 작업 공간을 준비했어요. 실제 계정은 만들지 않습니다."
        : key === "busy"
          ? "처리 중에는 중복 실행을 막아요."
          : "핵심 문구와 대표 행동을 한 영역에서 비교하세요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        theme = "team";
        show("ready");
      },
      alternate: () => {
        theme = "research";
        show("ready");
      },
      busy: () => show("busy"),
      complete: () => show("complete"),
    },
    preview,
  );
  waveOn(c, root, "[data-w2-hero-variant]", "click", () => {
    theme = theme === "team" ? "research" : "team";
    show("ready");
    c.state("alternate");
  });
  waveOn(c, root, "[data-w2-start]", "click", () => {
    c.cancel();
    show("busy");
    c.state("busy");
    c.later(() => {
      show("complete");
      c.state("complete");
    }, 650);
  });
  waveOn(c, root, "[data-w2-secondary]", "click", () => {
    waveNode(root, "[data-w2-hero-proof]").hidden = false;
    waveStatus(root, "예시 프로젝트: 조사 → 정리 → 실행 과정을 확인해 보세요.");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveBento(root: HTMLElement, preview = false) {
  const show = (key: string) => {
    root.dataset.bento = key;
    waveNode(root, "[data-w2-bento-detail]").hidden = key !== "expanded";
    waveStatus(
      root,
      key === "compact"
        ? "작은 화면에서는 내용 순서를 지키며 한 열로 읽어요."
        : key === "expanded"
          ? "분석 카드의 상세 내용을 열었어요."
          : "크기가 달라도 같은 수준의 카드 제목은 같은 스타일로 표시해요.",
    );
  };
  const c = createScenarioController(
    root,
    {
      default: () => show("overview"),
      focus: () => show("focus"),
      compact: () => show("compact"),
      expanded: () => show("expanded"),
    },
    preview,
  );
  root.querySelectorAll("[data-w2-bento-item]").forEach((el) =>
    c.on(el, "click", () => {
      show("expanded");
      waveNode(root, "[data-w2-bento-name]").textContent =
        el.getAttribute("data-w2-bento-item");
      waveNode(root, "[data-w2-bento-name]").focus();
      c.state("expanded");
    }),
  );
  waveOn(c, root, "[data-w2-bento-back]", "click", () => {
    show("overview");
    waveNode(root, "[data-w2-bento-item]").focus();
    c.state("default");
  });
  waveOn(c, root, "[data-w2-bento-compact]", "click", () => {
    const compact = root.dataset.bento !== "compact";
    show(compact ? "compact" : "overview");
    c.state(compact ? "compact" : "default");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveListDetail(root: HTMLElement, preview = false) {
  const notes = [
    ["첫 화면 설계", "제품이 해결하는 문제와 첫 행동을 명확히 정리합니다."],
    ["정보 구조", "사용자가 찾는 말로 정보를 분류하고 현재 위치를 알려줍니다."],
    [
      "입력과 검증",
      "입력값을 지키면서 오류의 원인과 고치는 방법을 알려줍니다.",
    ],
  ];
  let selected = -1;
  let c: WaveController;
  const show = (index: number, empty = false, compact = false) => {
    selected = index;
    root.dataset.detail = String(index >= 0);
    root.dataset.narrow = String(compact);
    waveNode(root, "[data-w2-master]").hidden = empty;
    waveNode(root, "[data-w2-list-empty]").hidden = !empty;
    root
      .querySelectorAll<HTMLElement>("[data-w2-note]")
      .forEach((el, i) => el.setAttribute("aria-pressed", String(i === index)));
    waveNode(root, "[data-w2-note-title]").textContent =
      index < 0 ? "노트를 선택하세요" : notes[index][0];
    waveNode(root, "[data-w2-note-body]").textContent =
      index < 0
        ? "목록에서 항목을 고르면 이 자리에서 상세 내용을 읽을 수 있어요."
        : notes[index][1];
    waveStatus(
      root,
      empty
        ? "결과가 없어요. 예제 복원으로 목록을 다시 불러오세요."
        : index < 0
          ? "선택한 항목이 없어요."
          : `${notes[index][0]} 선택 · 목록의 위치와 선택을 유지해요.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show(-1),
      initial: () => show(-1),
      selected: () => show(1),
      empty: () => show(-1, true),
      compact: () => show(1, false, true),
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-note]").forEach((el, i) =>
    c.on(el, "click", () => {
      show(i, false, innerWidth < 420);
      waveNode(root, "[data-w2-note-title]").focus();
      c.state("selected");
    }),
  );
  waveOn(c, root, "[data-w2-list-back]", "click", () => {
    const previous = selected;
    show(-1, false, innerWidth < 420);
    root
      .querySelectorAll<HTMLElement>("[data-w2-note]")
      [Math.max(0, previous)].focus();
    c.state("initial");
  });
  waveOn(c, root, "[data-w2-list-restore]", "click", () => {
    show(-1);
    c.state("initial");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveContents(root: HTMLElement, preview = false) {
  const viewport = waveNode(root, "[data-w2-scroll]");
  let c: WaveController;
  const paint = () => {
    let current = 0;
    const top = viewport.getBoundingClientRect().top;
    root.querySelectorAll<HTMLElement>("[data-w2-chapter]").forEach((el, i) => {
      if (el.getBoundingClientRect().top - top < 60) current = i;
    });
    root.querySelectorAll("[data-w2-toc]").forEach((el, i) => {
      if (i === current) el.setAttribute("aria-current", "location");
      else el.removeAttribute("aria-current");
    });
    waveStatus(
      root,
      `${current + 1}/4 · ${["시작하기", "준비하기", "실행하기", "돌아보기"][current]}`,
    );
    return current;
  };
  const move = (index: number) => {
    const el = root.querySelectorAll<HTMLElement>("[data-w2-chapter]")[index];
    viewport.scrollTop = Math.max(
      0,
      viewport.scrollTop +
        el.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top -
        8,
    );
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: () => move(0),
      first: () => move(0),
      middle: () => move(1),
      last: () => move(3),
      compact: () => {
        root.dataset.toc = "compact";
        move(1);
      },
    },
    preview,
  );
  root.querySelectorAll("[data-w2-toc]").forEach((el, i) =>
    c.on(el, "click", (e: Event) => {
      e.preventDefault();
      move(i);
      root
        .querySelectorAll<HTMLElement>("[data-w2-chapter]")
        [i].focus({ preventScroll: true });
      c.state(i === 0 ? "first" : i === 3 ? "last" : "middle");
    }),
  );
  c.on(viewport, "scroll", () => {
    const i = paint();
    c.state(i === 0 ? "first" : i === 3 ? "last" : "middle");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveStickySide(root: HTMLElement, preview = false) {
  const viewport = waveNode(root, "[data-w2-scroll]");
  let c: WaveController;
  const show = (fraction: number, staticMode = false) => {
    root.dataset.sticky = staticMode ? "static" : "sticky";
    waveNode<HTMLInputElement>(root, "[data-w2-side-mode]").checked =
      staticMode;
    waveScroll(root, fraction);
    waveStatus(
      root,
      staticMode
        ? "일반 배치: 요약 상자가 본문과 함께 스크롤돼요."
        : fraction === 1
          ? "컨테이너 끝에서는 요약 상자도 더 내려가지 않아요."
          : "요약은 영역 안에서만 따라와요. 본문과 겹치지 않게 간격을 둡니다.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show(0),
      top: () => show(0),
      middle: () => show(0.45),
      end: () => show(1),
      static: () => show(0.4, true),
    },
    preview,
  );
  waveOn(c, root, "[data-w2-side-middle]", "click", () => {
    show(0.45);
    c.state("middle");
  });
  waveOn(c, root, "[data-w2-side-end]", "click", () => {
    show(1);
    c.state("end");
  });
  waveOn(c, root, "[data-w2-side-mode]", "change", (e: Event) => {
    const off = (e.target as HTMLInputElement).checked;
    show(0.35, off);
    c.state(off ? "static" : "middle");
  });
  waveOn(c, root, "[data-w2-enroll]", "click", () =>
    waveStatus(
      root,
      "선택한 과정: UI 설계 기초 · 실제 신청이나 결제는 하지 않습니다.",
    ),
  );
  c.on(viewport, "scroll", () => {
    if (root.dataset.sticky === "static") return;
    const progress =
      viewport.scrollTop /
      Math.max(1, viewport.scrollHeight - viewport.clientHeight);
    c.state(progress < 0.05 ? "top" : progress > 0.95 ? "end" : "middle");
  });
  c.set("default");
  c.ready();
  return c;
}

export function attachWaveHorizontal(root: HTMLElement, preview = false) {
  const view = waveNode(root, "[data-w2-horizontal]");
  let c: WaveController;
  const read = () => {
    const max = Math.max(0, view.scrollWidth - view.clientWidth),
      fraction = max ? view.scrollLeft / max : 0;
    waveNode<HTMLButtonElement>(root, "[data-w2-prev]").disabled =
      fraction <= 0.01;
    waveNode<HTMLButtonElement>(root, "[data-w2-next]").disabled =
      fraction >= 0.99;
    waveStatus(
      root,
      fraction <= 0.01
        ? "첫 항목 · 오른쪽에 다음 내용이 이어져요."
        : fraction >= 0.99
          ? "마지막 항목 · 끝 카드도 잘리지 않아요."
          : "가로 영역만 이동해요. 바깥 문서는 세로로 스크롤합니다.",
    );
    return fraction;
  };
  const show = (fraction: number, compact = false) => {
    root.dataset.horizontal = compact ? "compact" : "default";
    view.scrollLeft = (view.scrollWidth - view.clientWidth) * fraction;
    read();
  };
  c = createScenarioController(
    root,
    {
      default: () => show(0),
      first: () => show(0),
      middle: () => show(0.5),
      last: () => show(1),
      compact: () => show(0.5, true),
    },
    preview,
  );
  const move = (direction: number) => {
    view.scrollBy({
      left: direction * view.clientWidth * 0.8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  waveOn(c, root, "[data-w2-prev]", "click", () => move(-1));
  waveOn(c, root, "[data-w2-next]", "click", () => move(1));
  c.on(view, "scroll", () => {
    const n = read();
    c.state(n < 0.01 ? "first" : n > 0.99 ? "last" : "middle");
  });
  c.on(view, "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    }
  });
  const ro = new ResizeObserver(() => read());
  if (!preview) {
    ro.observe(view);
    c.cleanup(() => ro.disconnect());
  }
  c.set("default");
  c.ready();
  return c;
}
export function attachWavePricing(root: HTMLElement, preview = false) {
  let yearly = false,
    plan = "team",
    unavailable = false;
  let c: WaveController;
  const paint = () => {
    wavePress(root, "[data-w2-billing]", yearly ? "yearly" : "monthly");
    wavePress(root, "[data-w2-plan]", plan);
    root
      .querySelectorAll<HTMLElement>("[data-w2-price]")
      .forEach(
        (el, i) =>
          (el.textContent =
            [0, yearly ? 7200 : 9000, yearly ? 20000 : 25000][i].toLocaleString(
              "ko-KR",
            ) + "원"),
      );
    waveNode(root, "[data-w2-billing-note]").textContent = yearly
      ? "연간 결제 · 표시 금액은 월 환산액, 팀 플랜 연 86,400원"
      : "월 결제 · 선택한 플랜의 월 이용료를 매달 결제해요.";
    waveNode<HTMLButtonElement>(
      root,
      '[data-w2-plan][data-value="business"]',
    ).disabled = unavailable;
    waveNode(root, "[data-w2-plan-warning]").hidden = !unavailable;
    waveStatus(
      root,
      `${{ free: "개인", team: "팀", business: "비즈니스" }[plan]} 플랜 · ${yearly ? "연간" : "월간"} 선택. 실제 결제는 하지 않습니다.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        yearly = false;
        plan = "team";
        unavailable = false;
        paint();
      },
      monthly: () => {
        yearly = false;
        unavailable = false;
        paint();
      },
      yearly: () => {
        yearly = true;
        unavailable = false;
        paint();
      },
      selected: () => {
        plan = "team";
        paint();
      },
      unavailable: () => {
        unavailable = true;
        if (plan === "business") plan = "team";
        paint();
      },
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-billing]").forEach((el) =>
    c.on(el, "click", () => {
      yearly = el.dataset.value === "yearly";
      paint();
      c.state(yearly ? "yearly" : "monthly");
    }),
  );
  root.querySelectorAll<HTMLElement>("[data-w2-plan]").forEach((el) =>
    c.on(el, "click", () => {
      plan = el.dataset.value!;
      paint();
      c.state("selected");
    }),
  );
  waveOn(c, root, "[data-w2-plan-confirm]", "click", () =>
    waveStatus(
      root,
      `${{ free: "개인", team: "팀", business: "비즈니스" }[plan]} 플랜의 조건을 확인했어요. 신청이나 결제는 전송하지 않았어요.`,
    ),
  );
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveFeature(root: HTMLElement, preview = false) {
  let selected = 0,
    details = false;
  let c: WaveController;
  const titles = ["한눈에 정리", "함께 검토", "자동으로 기록"],
    bodies = [
      "노트·자료·담당자를 한 화면에 모아 다음 행동을 정합니다.",
      "문서의 같은 위치에 의견을 남겨 결정 이유를 함께 이해합니다.",
      "바뀐 내용을 시간 순서로 남겨 이전 결정과 비교합니다.",
    ];
  const show = (index: number, key = "overview") => {
    selected = index;
    details = key === "details";
    root.dataset.feature = key;
    root.querySelectorAll<HTMLElement>("[data-w2-feature]").forEach((el, i) => {
      el.setAttribute("aria-selected", String(i === index));
      el.tabIndex = i === index ? 0 : -1;
    });
    waveNode(root, "[data-w2-feature-title]").textContent = titles[index];
    waveNode(root, "[data-w2-feature-body]").textContent = bodies[index];
    waveNode(root, "[data-w2-feature-more]").hidden = !details;
    waveNode(root, "[data-w2-feature-detail]").setAttribute(
      "aria-expanded",
      String(details),
    );
    waveStatus(
      root,
      `${titles[index]} · ${details ? "활용 조건과 예시를 펼쳤어요." : "기능 이름보다 해결하는 일을 먼저 설명해요."}`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show(0),
      overview: () => show(0),
      details: () => show(selected, "details"),
      alternate: () => show(1, "alternate"),
      compact: () => show(selected, "compact"),
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-feature]").forEach((el, i) => {
    c.on(el, "click", () => {
      show(i, i === 0 ? "overview" : "alternate");
      c.state(i === 0 ? "overview" : "alternate");
    });
    c.on(el, "keydown", (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? 2
              : (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
        show(next);
        root.querySelectorAll<HTMLElement>("[data-w2-feature]")[next].focus();
        c.state(next ? "alternate" : "overview");
      }
    });
  });
  waveOn(c, root, "[data-w2-feature-detail]", "click", () => {
    show(selected, details ? "overview" : "details");
    c.state(details ? "details" : "overview");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveCta(root: HTMLElement, preview = false) {
  const input = waveNode<HTMLInputElement>(root, "[data-w2-email]"),
    button = waveNode<HTMLButtonElement>(root, "[data-w2-cta-submit]");
  let pending = false;
  let c: WaveController;
  const paint = (key: string, message = "") => {
    pending = key === "pending";
    button.disabled = pending;
    button.textContent = pending ? "자료 준비 중…" : "설계 체크리스트 받기";
    input.setAttribute("aria-invalid", String(key === "invalid"));
    waveNode(root, "[data-w2-cta-error]").textContent =
      key === "invalid"
        ? message || "team@example.com처럼 이메일 형식을 확인해 주세요."
        : "";
    waveNode(root, "[data-w2-cta-result]").hidden = key !== "success";
    waveNode(root, "[data-w2-email-metrics]").textContent = formatTextMetrics(
      input.value,
    );
    waveStatus(
      root,
      message ||
        (key === "success"
          ? "입력을 확인했어요. 실제 이메일은 전송하지 않았습니다."
          : key === "pending"
            ? "이중 제출을 막고 입력값을 유지해요."
            : "예: team@example.com · 체험용 주소를 입력해 보세요."),
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        input.value = "";
        paint("ready");
      },
      ready: () => {
        input.value = "";
        paint("ready");
      },
      invalid: () => {
        input.value = "team@";
        paint("invalid");
      },
      pending: () => {
        input.value = "team@example.com";
        paint("pending");
      },
      success: () => {
        input.value = "team@example.com";
        paint("success");
      },
    },
    preview,
  );
  waveOn(c, root, "[data-w2-cta-form]", "submit", (e: Event) => {
    e.preventDefault();
    if (pending) return;
    c.cancel();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      paint("invalid");
      input.focus();
      c.state("invalid");
      return;
    }
    paint("pending");
    c.state("pending");
    c.later(() => {
      paint("success");
      c.state("success");
    }, 650);
  });
  c.on(input, "input", () => {
    if (!pending) {
      paint("ready");
      c.state("ready");
    }
  });
  c.set("default");
  c.ready();
  return c;
}
export function galleryPicture(index: number) {
  const colors = [
    ["#dce9ff", "#8caee8", "#315fa7"],
    ["#f5e6d1", "#cfa879", "#865d3e"],
    ["#e2efe8", "#8db6a0", "#426e59"],
  ][index];
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><rect width="480" height="300" fill="${colors[0]}"/><circle cx="348" cy="75" r="42" fill="white" opacity=".8"/><path d="M0 260 170 80 300 230 400 120 480 210V300H0" fill="${colors[1]}"/><path d="m0 300 160-130 130 85 90-45 100 65v25" fill="${colors[2]}"/></svg>`,
    )
  );
}
export function attachWaveGallery(root: HTMLElement, preview = false) {
  const img = waveNode<HTMLImageElement>(root, "[data-w2-gallery-main]"),
    large = waveNode<HTMLImageElement>(root, "[data-w2-gallery-large]"),
    dialog = waveNode<HTMLDialogElement>(root, "[data-w2-gallery-dialog]");
  let index = 0;
  let c: WaveController;
  const names = ["푸른 산 풍경", "따뜻한 모래 풍경", "초록 숲 풍경"];
  const close = (focus = false) => {
    if (dialog.open) {
      if (preview) dialog.removeAttribute("open");
      else dialog.close();
    }
    if (focus) waveNode(root, "[data-w2-gallery-expand]").focus();
  };
  const show = (n: number, error = false) => {
    index = n;
    img.src = large.src = galleryPicture(n);
    img.alt = large.alt = names[n];
    img.hidden = error;
    waveNode(root, "[data-w2-gallery-error]").hidden = !error;
    waveNode(root, "[data-w2-gallery-caption]").textContent =
      `${n + 1} / 3 · ${names[n]}`;
    root
      .querySelectorAll("[data-w2-gallery-thumb]")
      .forEach((el, i) => el.setAttribute("aria-pressed", String(i === n)));
    waveStatus(
      root,
      error
        ? "이미지를 표시하지 못했어요. 선택한 항목을 유지하고 다시 표시할 수 있어요."
        : `${names[n]} 선택 · 축소판과 큰 이미지가 함께 바뀌어요.`,
    );
  };
  const expand = () => {
    if (preview) dialog.setAttribute("open", "");
    else if (!dialog.open) dialog.showModal();
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        close();
        show(0);
      },
      first: () => {
        close();
        show(0);
      },
      selected: () => {
        close();
        show(1);
      },
      expanded: () => {
        show(index);
        expand();
      },
      error: () => {
        close();
        show(index, true);
      },
    },
    preview,
  );
  root.querySelectorAll("[data-w2-gallery-thumb]").forEach((el, i) =>
    c.on(el, "click", () => {
      show(i);
      c.state(i === 0 ? "first" : "selected");
    }),
  );
  waveOn(c, root, "[data-w2-gallery-expand]", "click", () => {
    show(index);
    expand();
    c.state("expanded");
  });
  waveOn(c, root, "[data-w2-gallery-close]", "click", () => {
    close(true);
    c.state(index === 0 ? "first" : "selected");
  });
  waveOn(c, root, "[data-w2-gallery-retry]", "click", () => {
    show(index);
    c.state("selected");
  });
  c.on(dialog, "cancel", (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    close(true);
    c.state("selected");
  });
  c.on(root, "keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      show((index + (e.key === "ArrowRight" ? 1 : 2)) % 3);
      c.state("selected");
    }
  });
  c.cleanup(() => close());
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveMarquee(root: HTMLElement, preview = false) {
  let manual = false,
    reverse = false,
    staticMode = false,
    hover = false,
    focus = false;
  let c: WaveController;
  const paint = () => {
    const paused = manual || hover || focus;
    const effectiveStatic =
      staticMode ||
      root.classList.contains("is-reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.dataset.marquee = effectiveStatic
      ? "static"
      : paused
        ? "paused"
        : reverse
          ? "reverse"
          : "moving";
    waveNode(root, "[data-w2-marquee-toggle]").setAttribute(
      "aria-pressed",
      String(manual),
    );
    waveNode(root, "[data-w2-marquee-toggle]").textContent = manual
      ? "흐름 다시 시작"
      : "흐름 멈추기";
    waveNode<HTMLInputElement>(root, "[data-w2-marquee-reverse]").checked =
      reverse;
    waveNode<HTMLInputElement>(root, "[data-w2-marquee-static]").checked =
      staticMode;
    waveStatus(
      root,
      effectiveStatic
        ? "정적 목록 · 움직임 없이 모든 항목을 읽을 수 있어요."
        : paused
          ? "일시 정지 · 초점이나 마우스가 영역을 떠나도 수동 정지는 유지돼요."
          : `${reverse ? "반대" : "기본"} 방향으로 흐릅니다. 중요한 내용은 정적 목록에서도 제공하세요.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        manual = false;
        reverse = false;
        staticMode = false;
        paint();
      },
      moving: () => {
        manual = false;
        reverse = false;
        staticMode = false;
        paint();
      },
      paused: () => {
        manual = true;
        staticMode = false;
        paint();
      },
      reverse: () => {
        manual = false;
        reverse = true;
        staticMode = false;
        paint();
      },
      static: () => {
        staticMode = true;
        paint();
      },
    },
    preview,
  );
  waveOn(c, root, "[data-w2-marquee-toggle]", "click", () => {
    manual = !manual;
    paint();
    c.state(manual ? "paused" : reverse ? "reverse" : "moving");
  });
  waveOn(c, root, "[data-w2-marquee-reverse]", "change", (e: Event) => {
    reverse = (e.target as HTMLInputElement).checked;
    paint();
    c.state(reverse ? "reverse" : "moving");
  });
  waveOn(c, root, "[data-w2-marquee-static]", "change", (e: Event) => {
    staticMode = (e.target as HTMLInputElement).checked;
    paint();
    c.state(staticMode ? "static" : "moving");
  });
  const area = waveNode(root, "[data-w2-marquee-area]");
  c.on(area, "pointerenter", () => {
    hover = true;
    paint();
  });
  c.on(area, "pointerleave", () => {
    hover = false;
    paint();
  });
  c.on(area, "focusin", () => {
    focus = true;
    paint();
  });
  c.on(area, "focusout", (e: FocusEvent) => {
    focus = area.contains(e.relatedTarget as Node);
    paint();
  });
  c.set("default");
  c.ready();
  return c;
}

export function maskPhone(raw: string) {
  const value = raw.replace(/\D/g, "").slice(0, 11);
  return value.length <= 3
    ? value
    : value.length <= 7
      ? value.slice(0, 3) + "-" + value.slice(3)
      : value.slice(0, 3) + "-" + value.slice(3, 7) + "-" + value.slice(7);
}
export function maskedCaret(text: string, digitIndex: number) {
  if (digitIndex <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i])) seen++;
    if (seen === digitIndex) return i + 1;
  }
  return text.length;
}
export function attachWaveMask(root: HTMLElement, preview = false) {
  const input = waveNode<HTMLInputElement>(root, "[data-w2-phone]");
  let c: WaveController;
  const paint = (value: string, error = false) => {
    input.value = maskPhone(value);
    const digits = input.value.replace(/\D/g, "");
    waveNode(root, "[data-w2-mask-raw]").textContent =
      digits || "아직 입력하지 않음";
    waveNode(root, "[data-w2-mask-metrics]").textContent =
      `${formatTextMetrics(input.value)} · 숫자 ${digits.length}/11자리`;
    input.setAttribute("aria-invalid", String(error));
    waveNode(root, "[data-w2-mask-error]").textContent = error
      ? "010으로 시작하는 휴대전화 번호 11자리를 확인해 주세요."
      : "";
    waveStatus(
      root,
      error
        ? "표시용 하이픈과 저장할 숫자를 구분해요. 입력한 숫자는 지우지 않습니다."
        : digits.length === 11
          ? "입력을 마쳤어요. 저장 버튼으로 형식도 확인해 보세요."
          : "예: 01012345678 · 숫자만 입력하거나 하이픈이 있는 값을 붙여넣어 보세요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => paint(""),
      empty: () => paint(""),
      partial: () => paint("010123"),
      complete: () => paint("01012345678"),
      invalid: () => paint("011234", true),
    },
    preview,
  );
  const inputHandler = (e: InputEvent) => {
    if (e.isComposing) return;
    const count = input.value
      .slice(0, input.selectionStart ?? input.value.length)
      .replace(/\D/g, "").length;
    paint(input.value);
    const pos = maskedCaret(input.value, count);
    input.setSelectionRange(pos, pos);
    c.state(
      !input.value
        ? "empty"
        : input.value.replace(/\D/g, "").length === 11
          ? "complete"
          : "partial",
    );
  };
  c.on(input, "input", inputHandler as any);
  c.on(input, "compositionend", () =>
    inputHandler({ isComposing: false } as InputEvent),
  );
  c.on(input, "beforeinput", (e: InputEvent) => {
    const at = input.selectionStart || 0;
    if (
      e.inputType === "deleteContentBackward" &&
      at === input.selectionEnd &&
      input.value[at - 1] === "-"
    ) {
      e.preventDefault();
      const count = input.value.slice(0, at - 2).replace(/\D/g, "").length;
      paint(input.value.slice(0, at - 2) + input.value.slice(at));
      const pos = maskedCaret(input.value, count);
      input.setSelectionRange(pos, pos);
      c.state(input.value ? "partial" : "empty");
    }
  });
  waveOn(c, root, "[data-w2-mask-save]", "click", () => {
    const valid = /^010\d{8}$/.test(input.value.replace(/\D/g, ""));
    paint(input.value, !valid);
    if (!valid) input.focus();
    else
      waveStatus(
        root,
        "형식 확인 완료 · 예제 숫자만 확인하며 외부에 저장하지 않아요.",
      );
    c.state(valid ? "complete" : "invalid");
  });
  c.set("default");
  c.ready();
  return c;
}
export function normalizeHex(value: string) {
  const text = value.trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(text))
    return (
      "#" +
      text
        .split("")
        .map((c) => c + c)
        .join("")
        .toUpperCase()
    );
  return /^[\da-f]{6}$/i.test(text) ? "#" + text.toUpperCase() : null;
}
export function colorContrast(hex: string, other = "#FFFFFF") {
  const lum = (color: string) => {
    const channels = [1, 3, 5]
      .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const a = lum(hex),
    b = lum(other);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function attachWaveColor(root: HTMLElement, preview = false) {
  const input = waveNode<HTMLInputElement>(root, "[data-w2-hex]"),
    native = waveNode<HTMLInputElement>(root, "[data-w2-native-color]"),
    white = waveNode<HTMLInputElement>(root, "[data-w2-white]");
  let color = "#3279F5";
  let c: WaveController;
  const paint = (hex: string, invalid = false) => {
    const normalized = normalizeHex(hex);
    if (normalized) color = normalized;
    input.value = invalid ? hex : color;
    native.value = color;
    input.setAttribute("aria-invalid", String(invalid));
    waveNode(root, "[data-w2-color-error]").textContent = invalid
      ? "#3279F5 또는 #39F처럼 HEX 색상을 입력하세요. 마지막 유효한 색은 유지합니다."
      : "";
    const ratioWhite = colorContrast(color),
      ratioBlack = colorContrast(color, "#000000"),
      foreground = white.checked
        ? "#FFFFFF"
        : ratioWhite >= ratioBlack
          ? "#FFFFFF"
          : "#000000";
    const ratio = colorContrast(color, foreground);
    const example = waveNode(root, "[data-w2-color-preview]");
    example.style.backgroundColor = color;
    example.style.color = foreground;
    waveNode(root, "[data-w2-color-ratio]").textContent =
      `${foreground === "#FFFFFF" ? "흰" : "검정"} 글자 대비 ${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? "일반 글자 기준 4.5:1 충족" : "일반 글자 기준 4.5:1 미달"}`;
    waveNode(root, "[data-w2-color-metrics]").textContent = formatTextMetrics(
      input.value,
    );
    waveStatus(
      root,
      invalid
        ? "유효하지 않은 색 입력 · 적용 전 값을 보존합니다."
        : ratio < 4.5
          ? "색만 선택하지 말고 글자 대비도 함께 확인하세요. 흰 글자 고정을 해제하면 더 읽기 쉬운 색을 사용해요."
          : `선택한 배경색 ${color} · 값과 미리보기가 함께 바뀌어요.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        white.checked = false;
        paint("#3279F5");
      },
      custom: () => {
        white.checked = false;
        paint("#F27860");
      },
      invalid: () => paint("파란색", true),
      contrast: () => {
        white.checked = true;
        paint("#DDEAFF");
      },
    },
    preview,
  );
  c.on(native, "input", () => {
    paint(native.value);
    c.state("custom");
  });
  c.on(
    input,
    "input",
    () =>
      (waveNode(root, "[data-w2-color-metrics]").textContent =
        formatTextMetrics(input.value)),
  );
  waveOn(c, root, "[data-w2-color-apply]", "click", () => {
    const valid = normalizeHex(input.value);
    paint(input.value, !valid);
    c.state(valid ? "custom" : "invalid");
  });
  root.querySelectorAll<HTMLElement>("[data-w2-swatch]").forEach((el) =>
    c.on(el, "click", () => {
      paint(el.dataset.w2Swatch!);
      c.state("custom");
    }),
  );
  c.on(white, "change", () => {
    paint(color);
    c.state(white.checked ? "contrast" : "custom");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveAutosave(root: HTMLElement, preview = false) {
  const input = waveNode<HTMLTextAreaElement>(root, "[data-w2-autosave]"),
    fail = waveNode<HTMLInputElement>(root, "[data-w2-autosave-fail]");
  let version = 0,
    lastSaved = "회의에서 결정한 내용을 적어 보세요.";
  let c: WaveController;
  const paint = (key: string) => {
    root.dataset.autosave = key;
    waveNode(root, "[data-w2-autosave-label]").textContent =
      {
        saved: "저장됨",
        dirty: "변경 내용 있음",
        saving: "저장 중…",
        error: "저장하지 못함",
      }[key] || "";
    waveNode(root, "[data-w2-autosave-metrics]").textContent =
      formatTextMetrics(input.value, 300);
    waveNode(root, "[data-w2-autosave-retry]").hidden = key !== "error";
    waveStatus(
      root,
      key === "error"
        ? "입력한 내용은 그대로 있어요. 실패 모의를 해제하고 다시 저장하세요."
        : key === "saving"
          ? "최신 버전을 저장하는 중이에요. 저장 중에도 계속 입력할 수 있어요."
          : key === "dirty"
            ? "입력이 잠시 멈추면 자동으로 저장해요."
            : "예제 저장 완료 · 이 체험의 메모리에서만 유지됩니다.",
    );
  };
  const save = (requestVersion: number) => {
    const text = input.value,
      shouldFail = fail.checked;
    paint("saving");
    c.state("saving");
    c.later(() => {
      if (requestVersion !== version) return;
      if (shouldFail) {
        paint("error");
        c.state("error");
      } else {
        lastSaved = text;
        paint("saved");
        c.state("saved");
      }
    }, 600);
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        version++;
        input.value = lastSaved;
        paint("saved");
      },
      saved: () => {
        version++;
        input.value = lastSaved;
        paint("saved");
      },
      dirty: () => {
        version++;
        input.value = lastSaved + " 다음 행동을 정리합니다.";
        paint("dirty");
      },
      saving: () => {
        version++;
        input.value = lastSaved + " 수정한 내용";
        paint("saving");
      },
      error: () => {
        version++;
        input.value = lastSaved + " 보존할 변경 내용";
        paint("error");
      },
    },
    preview,
  );
  c.on(input, "input", (e: InputEvent) => {
    if (e.isComposing) return;
    input.value = limitText(input.value, 300);
    c.cancel();
    version++;
    paint("dirty");
    c.state("dirty");
    const requested = version;
    c.later(() => save(requested), 450);
  });
  c.on(input, "compositionend", () => {
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  waveOn(c, root, "[data-w2-autosave-retry]", "click", () => {
    c.cancel();
    save(++version);
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveAuth(root: HTMLElement, preview = false) {
  const email = waveNode<HTMLInputElement>(root, "[data-w2-auth-email]"),
    password = waveNode<HTMLInputElement>(root, "[data-w2-auth-password]"),
    confirm = waveNode<HTMLInputElement>(root, "[data-w2-auth-confirm]"),
    terms = waveNode<HTMLInputElement>(root, "[data-w2-auth-terms]");
  let mode = "login",
    busy = false,
    composing = false;
  let c: WaveController;
  const paint = (key: string, message = "") => {
    busy = key === "pending";
    wavePress(root, "[data-w2-auth-mode]", mode);
    waveNode(root, "[data-w2-auth-confirm-wrap]").hidden = mode !== "signup";
    waveNode(root, "[data-w2-auth-consent-wrap]").hidden = mode !== "signup";
    password.autocomplete =
      mode === "signup" ? "new-password" : "current-password";
    const submit = waveNode<HTMLButtonElement>(root, "[data-w2-auth-submit]");
    submit.textContent = busy
      ? "확인 중…"
      : mode === "signup"
        ? "체험 계정 만들기"
        : "체험 로그인";
    [email, password, confirm, terms, submit].forEach(
      (el) => (el.disabled = busy),
    );
    root
      .querySelectorAll<HTMLButtonElement>("[data-w2-auth-mode]")
      .forEach((el) => (el.disabled = busy));
    for (const [field, name] of [
      [email, "email"],
      [password, "password"],
      [confirm, "confirm"],
    ] as const) {
      waveNode(root, `[data-w2-auth-${name}-metrics]`).textContent =
        formatTextMetrics(field.value);
    }
    waveNode(root, "[data-w2-auth-message]").textContent = message;
    waveStatus(
      root,
      key === "success"
        ? "체험 성공 · 실제 사용자 계정이나 로그인 세션은 생성하지 않았어요."
        : key === "error"
          ? "계정 정보 또는 요청을 확인할 수 없어요. 입력은 유지되므로 다시 시도할 수 있어요."
          : mode === "signup"
            ? "가입 예제 · 이메일, 영문·숫자 8자 이상, 비밀번호 확인과 필수 동의를 입력하세요."
            : "예제 로그인: team@example.com / notes1234 · 실제 계정은 사용하지 마세요.",
    );
  };
  const clear = () => {
    [email, password, confirm].forEach((el) =>
      el.removeAttribute("aria-invalid"),
    );
    waveNode(root, "[data-w2-auth-message]").textContent = "";
  };
  const preset = (key: string) => {
    clear();
    mode = key === "signup" ? "signup" : "login";
    email.value = ["error", "success"].includes(key)
      ? "team@example.com"
      : key === "invalid"
        ? "team@"
        : "";
    password.value = ["error", "success"].includes(key)
      ? "notes1234"
      : key === "invalid"
        ? "123"
        : "";
    confirm.value = "";
    terms.checked = false;
    paint(
      key,
      key === "invalid"
        ? "이메일 형식과 비밀번호 길이를 확인해 주세요."
        : key === "error"
          ? "로그인 요청이 실패했어요. 잠시 후 다시 시도하세요."
          : "",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => preset("login"),
      login: () => preset("login"),
      signup: () => preset("signup"),
      invalid: () => preset("invalid"),
      pending: () => {
        preset("login");
        email.value = "team@example.com";
        password.value = "notes1234";
        paint("pending");
      },
      error: () => preset("error"),
      success: () => preset("success"),
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-auth-mode]").forEach((el) =>
    c.on(el, "click", () => {
      c.cancel();
      clear();
      mode = el.dataset.value!;
      confirm.value = "";
      paint(mode);
      c.state(mode);
    }),
  );
  c.on(root, "compositionstart", () => (composing = true));
  c.on(root, "compositionend", () => (composing = false));
  [email, password, confirm].forEach((el) =>
    c.on(el, "input", () => {
      clear();
      paint(mode);
      c.state(mode);
    }),
  );
  waveOn(c, root, "[data-w2-auth-show]", "change", (e: Event) => {
    password.type = confirm.type = (e.target as HTMLInputElement).checked
      ? "text"
      : "password";
  });
  waveOn(c, root, "[data-w2-auth-form]", "submit", (event: Event) => {
    event.preventDefault();
    if (busy || composing) return;
    clear();
    const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()),
      badPassword =
        password.value.length < 8 ||
        (mode === "signup" &&
          !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password.value)),
      badConfirm = mode === "signup" && password.value !== confirm.value,
      badTerms = mode === "signup" && !terms.checked;
    if (badEmail || badPassword || badConfirm || badTerms) {
      email.setAttribute("aria-invalid", String(badEmail));
      password.setAttribute("aria-invalid", String(badPassword));
      confirm.setAttribute("aria-invalid", String(badConfirm));
      paint(
        "invalid",
        badEmail
          ? "이메일을 team@example.com 형식으로 입력하세요."
          : badPassword
            ? "비밀번호는 영문·숫자를 포함해 8자 이상 입력하세요."
            : badConfirm
              ? "비밀번호 확인 값이 달라요. 다시 확인해 주세요."
              : "가입하려면 필수 이용약관에 동의해 주세요.",
      );
      (badEmail
        ? email
        : badPassword
          ? password
          : badConfirm
            ? confirm
            : terms
      ).focus();
      c.state("invalid");
      return;
    }
    c.cancel();
    paint("pending");
    const fail = waveNode<HTMLInputElement>(
      root,
      "[data-w2-auth-fail]",
    ).checked;
    c.later(() => {
      const wrong =
        mode === "login" &&
        (email.value.trim() !== "team@example.com" ||
          password.value !== "notes1234");
      paint(
        fail || wrong ? "error" : "success",
        fail || wrong
          ? "로그인 정보를 확인하거나 실패 모의를 해제하고 다시 시도하세요."
          : "입력한 내용으로 체험을 마쳤어요.",
      );
      c.state(fail || wrong ? "error" : "success");
    }, 650);
  });
  c.set("default");
  c.ready();
  return c;
}
export function codeExample(language: string) {
  return language === "css"
    ? ".notice {\n  padding: 16px;\n  border: 1px solid #cbdcf5;\n  border-radius: 12px;\n}"
    : language === "javascript"
      ? "const button = document.querySelector('.save');\nbutton.addEventListener('click', () => {\n  button.textContent = '저장됨';\n});"
      : '<section class="notice" aria-label="저장 안내">\n  <p>변경 내용을 확인하세요.</p>\n  <button class="save" type="button">저장</button>\n</section>';
}
export function attachWaveCode(root: HTMLElement, preview = false) {
  let language = "html",
    request = 0;
  let c: WaveController;
  const paint = (key: string) => {
    root.querySelectorAll<HTMLElement>("[data-w2-language]").forEach((el) => {
      el.setAttribute("aria-selected", String(el.dataset.value === language));
      el.tabIndex = el.dataset.value === language ? 0 : -1;
    });
    waveNode(root, "[data-w2-code]").textContent = codeExample(language);
    waveNode(root, "[data-w2-code-name]").textContent =
      language === "javascript"
        ? "ui.js"
        : language === "css"
          ? "ui.css"
          : "ui.html";
    waveNode(root, "[data-w2-copy]").textContent =
      key === "copied" ? "복사됨" : "코드 복사";
    waveNode(root, "[data-w2-code-manual]").hidden = key !== "error";
    waveStatus(
      root,
      key === "copied"
        ? "코드를 복사했어요. 버튼은 잠시 후 기본 모양으로 돌아와요."
        : key === "error"
          ? "복사하지 못했어요. 브라우저 권한을 확인하거나 아래 코드 선택으로 직접 복사하세요."
          : `${language.toUpperCase()} 코드 · 긴 줄도 영역 안에서 줄바꿈해 표시해요.`,
    );
  };
  const select = (key: string) => {
    request++;
    language = key;
    paint(key);
  };
  c = createScenarioController(
    root,
    {
      default: () => select("html"),
      html: () => select("html"),
      css: () => select("css"),
      javascript: () => select("javascript"),
      copied: () => paint("copied"),
      error: () => paint("error"),
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-language]").forEach((el, i) => {
    c.on(el, "click", () => {
      c.cancel();
      select(el.dataset.value!);
      c.state(language);
    });
    c.on(el, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const tabs = root.querySelectorAll<HTMLElement>("[data-w2-language]"),
          next = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
        select(tabs[next].dataset.value!);
        tabs[next].focus();
        c.state(language);
      }
    });
  });
  waveOn(c, root, "[data-w2-copy]", "click", async () => {
    const ticket = ++request;
    try {
      if (
        waveNode<HTMLInputElement>(root, "[data-w2-copy-fail]").checked ||
        !navigator.clipboard?.writeText
      )
        throw Error("copy");
      await navigator.clipboard.writeText(codeExample(language));
      if (ticket !== request) return;
      paint("copied");
      c.state("copied");
      c.later(() => {
        if (ticket === request) {
          paint(language);
          c.state(language);
        }
      }, 1400);
    } catch {
      if (ticket !== request) return;
      paint("error");
      c.state("error");
    }
  });
  waveOn(c, root, "[data-w2-code-manual]", "click", () => {
    const el = waveNode(root, "[data-w2-code]");
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    waveStatus(root, "코드를 선택했어요. Ctrl+C 또는 Cmd+C로 복사하세요.");
  });
  c.cleanup(() => request++);
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveStatus(root: HTMLElement, preview = false) {
  let state = "online";
  let c: WaveController;
  const show = (key: string) => {
    state = key;
    root.dataset.service = key;
    wavePress(root, "[data-w2-service-state]", key);
    waveNode(root, "[data-w2-service-label]").textContent =
      {
        online: "정상 운영",
        busy: "점검 중",
        offline: "일시 중단",
        unknown: "확인 불가",
      }[key] || "";
    waveNode<HTMLButtonElement>(root, "[data-w2-service-refresh]").disabled =
      false;
    waveStatus(
      root,
      key === "unknown"
        ? "상태 조회 실패를 정상으로 표시하지 않아요. 마지막 확인 정보와 현재 확인 불가를 구분하세요."
        : `${{ online: "정상 운영", busy: "점검 중", offline: "일시 중단" }[key]} · 색과 문구를 함께 표시해요.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show("online"),
      online: () => show("online"),
      busy: () => show("busy"),
      offline: () => show("offline"),
      unknown: () => show("unknown"),
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w2-service-state]").forEach((el) =>
    c.on(el, "click", () => {
      c.cancel();
      show(el.dataset.value!);
      c.state(state);
    }),
  );
  waveOn(c, root, "[data-w2-service-refresh]", "click", () => {
    c.cancel();
    waveNode<HTMLButtonElement>(root, "[data-w2-service-refresh]").disabled =
      true;
    waveStatus(
      root,
      "상태 확인 중 · 마지막으로 확인한 표시는 그대로 유지해요.",
    );
    const prior = state;
    c.later(() => {
      const key = waveNode<HTMLInputElement>(root, "[data-w2-service-fail]")
        .checked
        ? "unknown"
        : prior;
      show(key);
      c.state(key);
    }, 600);
  });
  c.set("default");
  c.ready();
  return c;
}

export function kanbanDropIndex(
  y: number,
  rectangles: { top: number; height: number }[],
) {
  const i = rectangles.findIndex((rect) => y < rect.top + rect.height / 2);
  return i < 0 ? rectangles.length : i;
}
export function attachWaveKanban(root: HTMLElement, preview = false) {
  const columns = ["todo", "doing", "done"],
    cards = Array.from(root.querySelectorAll<HTMLElement>("[data-w2-task]")),
    initial = ["todo", "todo", "doing"];
  let busy = false;
  let c: WaveController;
  type Drag = {
    card: HTMLElement;
    handle: HTMLElement;
    pointer: number;
    dx: number;
    dy: number;
    ghost: HTMLElement;
    placeholder: HTMLElement;
    target: HTMLElement | null;
    index: number;
  };
  let drag: Drag | null = null;
  const paint = () => {
    root.querySelectorAll<HTMLElement>("[data-w2-column]").forEach((col) => {
      const list = col.querySelector<HTMLElement>("[data-w2-drop]")!;
      col.querySelector("[data-w2-column-count]")!.textContent = String(
        list.querySelectorAll("[data-w2-task]").length,
      );
      col.querySelector<HTMLElement>("[data-w2-column-empty]")!.hidden =
        !!list.querySelector("[data-w2-task]");
    });
    cards.forEach((card) => {
      const name =
        card.closest<HTMLElement>("[data-w2-column]")!.dataset.w2Column!;
      card.querySelector<HTMLSelectElement>("[data-w2-task-move]")!.value =
        name;
      card
        .querySelectorAll<HTMLButtonElement | HTMLSelectElement>(
          "button,select",
        )
        .forEach((el) => (el.disabled = busy));
    });
  };
  const clean = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    d.ghost.remove();
    d.placeholder.remove();
    d.card.classList.remove("w2-drag-source");
    root
      .querySelectorAll("[data-over]")
      .forEach((el) => el.removeAttribute("data-over"));
    if (d.handle.hasPointerCapture(d.pointer))
      d.handle.releasePointerCapture(d.pointer);
    delete root.dataset.dragging;
  };
  const reset = () => {
    clean();
    busy = false;
    cards.forEach((card, i) => {
      waveNode(root, `[data-w2-drop="${initial[i]}"]`).append(card);
      card.classList.remove("is-pending");
    });
    root.dataset.kanbanView = "todo";
    waveNode<HTMLSelectElement>(root, "[data-w2-kanban-view]").value = "todo";
    paint();
  };
  const move = (card: HTMLElement, target: HTMLElement, index: number) => {
    if (busy) return;
    const source = card.parentElement!,
      sourceIndex = Array.from(source.children).indexOf(card),
      destination = target.dataset.w2Drop!;
    busy = true;
    const siblings = Array.from(
      target.querySelectorAll<HTMLElement>("[data-w2-task]"),
    ).filter((el) => el !== card);
    target.insertBefore(card, siblings[index] || null);
    card.classList.add("is-pending");
    root.dataset.kanbanView = destination;
    waveNode<HTMLSelectElement>(root, "[data-w2-kanban-view]").value =
      destination;
    paint();
    waveStatus(
      root,
      `${card.dataset.title} 이동 중 · 응답이 오기 전까지 중복 이동을 막아요.`,
    );
    c.state("moving");
    const fail = waveNode<HTMLInputElement>(
      root,
      "[data-w2-kanban-fail]",
    ).checked;
    c.later(() => {
      busy = false;
      card.classList.remove("is-pending");
      if (fail) {
        source.insertBefore(card, source.children[sourceIndex] || null);
        root.dataset.kanbanView = source.dataset.w2Drop!;
        waveNode<HTMLSelectElement>(root, "[data-w2-kanban-view]").value =
          source.dataset.w2Drop!;
      }
      paint();
      waveStatus(
        root,
        fail
          ? "이동을 저장하지 못해 원래 열과 순서로 돌렸어요. 실패 모의를 해제하고 다시 이동해 보세요."
          : `${card.dataset.title} 이동 완료 · 카드의 선택값도 같은 열을 가리켜요.`,
      );
      card.querySelector<HTMLElement>("[data-w2-task-move]")?.focus();
      c.state(fail ? "error" : "moved");
    }, 650);
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        reset();
        waveStatus(
          root,
          "손잡이를 누른 채 끌거나 카드 아래 선택창으로 다른 열에 이동하세요.",
        );
      },
      initial: () => {
        reset();
        waveStatus(root, "작업 3개 · 포인터·선택창·방향키 이동을 비교하세요.");
      },
      moving: () => {
        reset();
        waveNode(root, '[data-w2-drop="doing"]').append(cards[0]);
        cards[0].classList.add("is-pending");
        paint();
        waveStatus(
          root,
          "자료 조사 이동 중 · 이 상태 선택은 진행 화면을 고정해서 보여줘요.",
        );
      },
      moved: () => {
        reset();
        waveNode(root, '[data-w2-drop="done"]').append(cards[0]);
        paint();
        waveStatus(root, "자료 조사를 완료 열로 이동했어요.");
      },
      empty: () => {
        reset();
        cards.forEach((card) =>
          waveNode(root, '[data-w2-drop="done"]').append(card),
        );
        paint();
        waveStatus(
          root,
          "할 일과 진행 중 열이 비었어요. 빈 열도 카드를 받을 수 있습니다.",
        );
      },
      error: () => {
        reset();
        waveStatus(
          root,
          "이동 저장 실패 · 원래 열의 카드를 보존했어요. 다른 열로 다시 이동할 수 있어요.",
        );
      },
    },
    preview,
  );
  cards.forEach((card) => {
    const handle = card.querySelector<HTMLElement>("[data-w2-task-drag]")!,
      select = card.querySelector<HTMLSelectElement>("[data-w2-task-move]")!;
    c.on(select, "change", () => {
      if (busy) return;
      move(card, waveNode(root, `[data-w2-drop="${select.value}"]`), 99);
    });
    c.on(handle, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const current = columns.indexOf(card.parentElement!.dataset.w2Drop!),
          next = Math.max(
            0,
            Math.min(2, current + (e.key === "ArrowRight" ? 1 : -1)),
          );
        if (next !== current)
          move(card, waveNode(root, `[data-w2-drop="${columns[next]}"]`), 99);
      }
    });
    c.on(handle, "pointerdown", (e: PointerEvent) => {
      if (e.button !== 0 || busy || drag) return;
      e.preventDefault();
      const box = card.getBoundingClientRect(),
        ghost = card.cloneNode(true) as HTMLElement;
      ghost.className = "w2-kanban-ghost";
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      ghost.style.cssText = `position:fixed;left:0;top:0;width:${box.width}px;transform:translate(${box.left}px,${box.top}px)`;
      root.append(ghost);
      const placeholder = document.createElement("li");
      placeholder.className = "w2-drop-placeholder";
      placeholder.style.height = box.height + "px";
      placeholder.setAttribute("aria-hidden", "true");
      drag = {
        card,
        handle,
        pointer: e.pointerId,
        dx: e.clientX - box.left,
        dy: e.clientY - box.top,
        ghost,
        placeholder,
        target: null,
        index: 0,
      };
      card.classList.add("w2-drag-source");
      root.dataset.dragging = "true";
      handle.setPointerCapture(e.pointerId);
      waveStatus(
        root,
        `${card.dataset.title} 잡았어요. 열 위로 끌어 놓거나 Esc로 취소하세요.`,
      );
    });
  });
  c.on(root, "pointermove", (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    e.preventDefault();
    drag.ghost.style.transform = `translate(${e.clientX - drag.dx}px,${e.clientY - drag.dy}px)`;
    let target: HTMLElement | null = null;
    root.querySelectorAll<HTMLElement>("[data-w2-drop]").forEach((el) => {
      const col = el.closest<HTMLElement>("[data-w2-column]")!,
        r = col.getBoundingClientRect();
      const over =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      col.toggleAttribute("data-over", over);
      if (over) target = el;
    });
    drag.target = target;
    if (!target) {
      drag.placeholder.remove();
      return;
    }
    const list = target as HTMLElement,
      items = Array.from(
        list.querySelectorAll<HTMLElement>("[data-w2-task]"),
      ).filter((el) => el !== drag!.card);
    drag.index = kanbanDropIndex(
      e.clientY,
      items.map((el) => el.getBoundingClientRect()),
    );
    list.insertBefore(drag.placeholder, items[drag.index] || null);
  });
  c.on(root, "pointerup", (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag;
    clean();
    if (d.target) move(d.card, d.target, d.index);
    else
      waveStatus(
        root,
        "보드 밖에 놓아 이동을 취소했어요. 원래 카드는 그대로 있어요.",
      );
  });
  c.on(root, "pointercancel", () => {
    clean();
    waveStatus(root, "드래그가 취소되어 원래 위치를 유지해요.");
  });
  c.on(root, "lostpointercapture", () => {
    if (drag) {
      clean();
      waveStatus(root, "드래그를 취소했어요.");
    }
  });
  c.on(root, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && drag) {
      e.preventDefault();
      e.stopPropagation();
      const handle = drag.handle;
      clean();
      handle.focus();
      waveStatus(root, "드래그를 취소했어요.");
    }
  });
  waveOn(c, root, "[data-w2-kanban-reset]", "click", () =>
    c.set("initial", true),
  );
  waveOn(
    c,
    root,
    "[data-w2-kanban-view]",
    "change",
    (e: Event) =>
      (root.dataset.kanbanView = (e.target as HTMLSelectElement).value),
  );
  c.cleanup(clean);
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveTour(root: HTMLElement, preview = false) {
  const workspace = waveNode(root, "[data-w2-tour-workspace]"),
    box = waveNode(root, "[data-w2-tour-box]");
  let step = -1,
    completed = false;
  let c: WaveController;
  const steps = [
    [
      "새 노트부터 시작해요",
      "이 버튼으로 첫 노트를 만듭니다. 자료나 결정을 짧은 제목으로 남겨 보세요.",
    ],
    [
      "보기를 바꿔 정리해요",
      "할 일과 읽기 화면을 바꿔 같은 내용을 다른 흐름으로 살펴봅니다.",
    ],
    [
      "막히면 도움말을 열어요",
      "현재 화면의 기능과 다음 행동을 찾을 수 있습니다. 언제든 안내를 다시 시작할 수 있어요.",
    ],
  ];
  const place = () => {
    if (step < 0) return;
    const target = root.querySelectorAll<HTMLElement>("[data-w2-tour-target]")[
        step
      ],
      host = (box.offsetParent as HTMLElement) || root,
      r = target.getBoundingClientRect(),
      h = host.getBoundingClientRect(),
      width = Math.min(280, host.clientWidth - 20);
    box.style.width = width + "px";
    const height = box.getBoundingClientRect().height;
    box.style.left =
      Math.max(10, Math.min(r.left - h.left, host.clientWidth - width - 10)) +
      "px";
    box.style.top =
      Math.max(
        10,
        Math.min(r.bottom - h.top + 10, host.clientHeight - height - 10),
      ) + "px";
  };
  const close = (done = false, focus = false) => {
    step = -1;
    completed = done;
    box.hidden = true;
    waveNode(root, "[data-w2-tour-mask]").hidden = true;
    workspace.inert = false;
    root
      .querySelectorAll("[data-w2-tour-target]")
      .forEach((el) => el.removeAttribute("data-highlight"));
    waveNode(root, "[data-w2-tour-start]").textContent = completed
      ? "안내 다시 보기"
      : "사용 안내 시작";
    waveStatus(
      root,
      done
        ? "안내를 마쳤어요. 기능을 직접 사용하거나 다시 시작할 수 있어요."
        : "안내를 닫았어요. 작업 내용은 유지됩니다.",
    );
    if (focus) waveNode(root, "[data-w2-tour-start]").focus();
  };
  const show = (index: number) => {
    step = index;
    box.hidden = false;
    workspace.inert = true;
    waveNode(root, "[data-w2-tour-mask]").hidden = false;
    root
      .querySelectorAll("[data-w2-tour-target]")
      .forEach((el, i) => el.toggleAttribute("data-highlight", i === index));
    waveNode(root, "[data-w2-tour-title]").textContent = steps[index][0];
    waveNode(root, "[data-w2-tour-body]").textContent = steps[index][1];
    waveNode(root, "[data-w2-tour-count]").textContent = `${index + 1} / 3`;
    waveNode<HTMLButtonElement>(root, "[data-w2-tour-prev]").disabled =
      index === 0;
    waveNode(root, "[data-w2-tour-next]").textContent =
      index === 2 ? "마치기" : "다음";
    place();
    if (!preview) waveNode(root, "[data-w2-tour-next]").focus();
    waveStatus(
      root,
      `${index + 1}번째 안내 · 닫거나 건너뛰어도 작업 내용은 지우지 않아요.`,
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => close(),
      closed: () => close(),
      first: () => show(0),
      next: () => show(1),
      complete: () => close(true),
    },
    preview,
  );
  waveOn(c, root, "[data-w2-tour-start]", "click", () => {
    show(0);
    c.state("first");
  });
  waveOn(c, root, "[data-w2-tour-next]", "click", () => {
    if (step === 2) {
      close(true, true);
      c.state("complete");
    } else {
      show(step + 1);
      c.state("next");
    }
  });
  waveOn(c, root, "[data-w2-tour-prev]", "click", () => {
    show(Math.max(0, step - 1));
    c.state(step === 0 ? "first" : "next");
  });
  waveOn(c, root, "[data-w2-tour-skip]", "click", () => {
    close(false, true);
    c.state("closed");
  });
  c.on(root, "keydown", (e: KeyboardEvent) => {
    if (step < 0) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(false, true);
      c.state("closed");
    }
    if (e.key === "Tab") {
      const items = Array.from(
          box.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
        ),
        first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  root.querySelectorAll("[data-w2-tour-target]").forEach((el, i) =>
    c.on(el, "click", () => {
      waveNode(root, "[data-w2-tour-document]").textContent = [
        "새 노트를 만들었어요.",
        "할 일 보기로 전환했어요.",
        "도움말: 제목을 입력하고 내용을 차근차근 정리해 보세요.",
      ][i];
    }),
  );
  c.on(window, "resize", place);
  const ro = new ResizeObserver(place);
  if (!preview) {
    ro.observe(workspace);
    c.cleanup(() => ro.disconnect());
  }
  c.cleanup(() => (workspace.inert = false));
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveBackTop(root: HTMLElement, preview = false) {
  const view = waveNode(root, "[data-w2-scroll]"),
    button = waveNode<HTMLButtonElement>(root, "[data-w2-top-button]");
  let returning = false;
  let c: WaveController;
  const read = () => {
    button.hidden = view.scrollTop < 80;
    if (returning && view.scrollTop < 2) {
      returning = false;
      waveNode(root, "[data-w2-document-top]").focus({ preventScroll: true });
      waveStatus(root, "문서 맨 위로 돌아왔어요. 제목으로 초점을 옮겼습니다.");
      c.state("returned");
    } else {
      const key =
        view.scrollTop < 2
          ? "top"
          : view.scrollTop >= view.scrollHeight - view.clientHeight - 2
            ? "bottom"
            : "visible";
      c.state(key);
    }
  };
  const show = (n: number) => {
    returning = false;
    waveScroll(root, n);
    button.hidden = view.scrollTop < 80;
    waveStatus(
      root,
      n === 0
        ? "문서 위에서는 돌아가기 버튼을 숨겨요."
        : "오른쪽 아래 버튼으로 이 문서의 처음으로 돌아가세요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => show(0),
      top: () => show(0),
      visible: () => show(0.45),
      bottom: () => show(1),
      returned: () => {
        show(0);
        waveStatus(root, "맨 위로 돌아온 상태예요.");
      },
    },
    preview,
  );
  c.on(view, "scroll", read);
  c.on(button, "click", () => {
    returning = true;
    view.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    read();
  });
  waveOn(c, root, "[data-w2-top-middle]", "click", () => {
    show(0.5);
    c.state("visible");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveOptimistic(root: HTMLElement, preview = false) {
  let liked = false,
    pending = false,
    previous = false,
    version = 0;
  let c: WaveController;
  const paint = (key: string, message?: string) => {
    root.dataset.optimistic = key;
    const button = waveNode<HTMLButtonElement>(root, "[data-w2-like]");
    button.disabled = pending;
    button.setAttribute("aria-pressed", String(liked));
    waveNode(root, "[data-w2-like-count]").textContent = String(
      12 + (liked ? 1 : 0),
    );
    waveNode(root, "[data-w2-like-label]").textContent = liked
      ? "저장됨"
      : "관심 노트로 저장";
    waveNode(root, "[data-w2-opt-retry]").hidden = key !== "rollback";
    waveNode(root, "[data-w2-opt-cancel]").hidden = !pending;
    waveStatus(
      root,
      message ||
        (key === "pending"
          ? "응답을 기다리기 전에 선택과 개수를 먼저 반영했어요."
          : key === "rollback"
            ? "저장하지 못해 바로 전 선택과 개수로 되돌렸어요."
            : "버튼의 선택은 유지되고, 단순 완료 안내와 구분됩니다."),
    );
  };
  const request = () => {
    if (pending) return;
    c.cancel();
    const ticket = ++version;
    previous = liked;
    liked = !liked;
    pending = true;
    paint("pending");
    c.state("pending");
    const fail = waveNode<HTMLInputElement>(root, "[data-w2-opt-fail]").checked;
    c.later(() => {
      if (ticket !== version) return;
      pending = false;
      if (fail) liked = previous;
      paint(fail ? "rollback" : "success");
      c.state(fail ? "rollback" : "success");
    }, 750);
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        version++;
        pending = false;
        liked = false;
        paint("idle");
      },
      idle: () => {
        version++;
        pending = false;
        liked = false;
        paint("idle");
      },
      pending: () => {
        version++;
        previous = false;
        liked = true;
        pending = true;
        paint("pending");
      },
      success: () => {
        version++;
        pending = false;
        liked = true;
        paint("success");
      },
      rollback: () => {
        version++;
        pending = false;
        liked = false;
        paint("rollback");
      },
    },
    preview,
  );
  waveOn(c, root, "[data-w2-like]", "click", request);
  waveOn(c, root, "[data-w2-opt-retry]", "click", request);
  waveOn(c, root, "[data-w2-opt-cancel]", "click", () => {
    c.cancel();
    version++;
    pending = false;
    liked = previous;
    paint("rollback", "요청을 취소하고 직전 선택으로 돌렸어요.");
    c.state("rollback");
  });
  c.cleanup(() => version++);
  c.set("default");
  c.ready();
  return c;
}
export function readingProgress(top: number, height: number, viewport: number) {
  const range = height - viewport;
  return range <= 0
    ? 100
    : Math.round(Math.max(0, Math.min(1, top / range)) * 100);
}
export function attachWaveScrollProgress(root: HTMLElement, preview = false) {
  const view = waveNode(root, "[data-w2-scroll]"),
    body = waveNode(root, "[data-w2-progress-body]"),
    bar = waveNode(root, "[data-w2-progress-bar]");
  let c: WaveController,
    forcedTop: number | null = null,
    last = "";
  const paint = (state?: string) => {
    const percent = readingProgress(
      view.scrollTop,
      view.scrollHeight,
      view.clientHeight,
    );
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-valuetext", `${percent}% 읽음`);
    waveNode(root, "[data-w2-progress-fill]").style.width = percent + "%";
    waveNode(root, "[data-w2-progress-value]").textContent = percent + "%";
    waveStatus(
      root,
      state === "resized"
        ? "본문이 늘어나도 현재 스크롤 위치를 지키고 전체 높이로 다시 계산해요."
        : `${percent}% 읽음 · 별도의 단계나 작업 완료율과 구분하세요.`,
    );
    return percent;
  };
  const extra = () => {
    if (body.querySelector("[data-w2-added]")) return;
    const section = document.createElement("section");
    section.dataset.w2Added = "true";
    section.innerHTML =
      "<h3>추가 참고 자료</h3><p>늦게 불러온 콘텐츠가 늘어나면 분모인 전체 높이가 달라집니다. 이미 읽던 위치를 갑자기 옮기지 말고 진행률을 다시 계산하세요.</p>";
    body.append(section);
  };
  const show = (fraction: number, key: string) => {
    body.querySelector("[data-w2-added]")?.remove();
    waveScroll(root, fraction);
    if (key === "resized") extra();
    forcedTop = view.scrollTop;
    paint(key);
    last = key;
  };
  c = createScenarioController(
    root,
    {
      default: () => show(0, "start"),
      start: () => show(0, "start"),
      middle: () => show(0.5, "middle"),
      end: () => show(1, "end"),
      resized: () => show(0.5, "resized"),
    },
    preview,
  );
  c.on(view, "scroll", () => {
    const p = paint();
    if (forcedTop !== null && Math.abs(view.scrollTop - forcedTop) < 1) return;
    forcedTop = null;
    const key = p === 0 ? "start" : p === 100 ? "end" : "middle";
    if (key !== last) {
      last = key;
      c.state(key);
    }
  });
  waveOn(c, root, "[data-w2-progress-add]", "click", () => {
    extra();
    forcedTop = view.scrollTop;
    last = "resized";
    paint("resized");
    c.state("resized");
  });
  waveOn(c, root, "[data-w2-progress-mid]", "click", () => {
    show(0.5, "middle");
    c.state("middle");
  });
  const observer = new ResizeObserver(() =>
    paint(last === "resized" ? "resized" : undefined),
  );
  if (!preview) {
    observer.observe(view);
    observer.observe(body);
    c.cleanup(() => observer.disconnect());
  }
  c.set("default");
  c.ready();
  return c;
}
export function attachWaveTransition(root: HTMLElement, preview = false) {
  const api = document as Document & {
    startViewTransition?: (callback: () => void) => {
      finished: Promise<void>;
      skipTransition: () => void;
    };
  };
  const fallback = waveNode<HTMLInputElement>(
      root,
      "[data-w2-transition-fallback]",
    ),
    reduce = waveNode<HTMLInputElement>(root, "[data-w2-transition-reduce]");
  let active: "list" | "detail" = "list",
    transition: ReturnType<NonNullable<typeof api.startViewTransition>> | null =
      null,
    version = 0;
  let c: WaveController;
  const navigationBusy = (busy: boolean) => {
    waveNode<HTMLButtonElement>(root, "[data-w2-transition-open]").disabled =
      busy;
    waveNode<HTMLButtonElement>(root, "[data-w2-transition-back]").disabled =
      busy;
  };
  const paint = (screen: "list" | "detail", key: string = screen) => {
    active = screen;
    waveNode(root, "[data-w2-transition-list]").hidden = screen !== "list";
    waveNode(root, "[data-w2-transition-detail]").hidden = screen !== "detail";
    root.dataset.transition = key;
    waveStatus(
      root,
      key === "fallback"
        ? "기본 전환 · API를 사용할 수 없어도 같은 내용과 탐색 경로를 제공해요."
        : key === "reduced"
          ? "모션 감소 예시 · 화면 전환 효과를 생략하고 바로 내용을 바꿔요."
          : `같은 이미지를 이어 보여주는 ${screen === "list" ? "목록" : "상세"} 화면입니다.`,
    );
  };
  const navigate = (screen: "list" | "detail") => {
    active = screen;
    const ticket = ++version;
    transition?.skipTransition();
    const minimal =
      reduce.checked || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (minimal || fallback.checked || !api.startViewTransition) {
      navigationBusy(false);
      paint(screen, minimal ? "reduced" : "fallback");
      c.state(minimal ? "reduced" : "fallback");
      return;
    }
    try {
      navigationBusy(true);
      transition = api.startViewTransition(() => {
        if (ticket === version) paint(screen);
      });
      transition.finished
        .catch(() => {})
        .finally(() => {
          if (ticket === version) {
            navigationBusy(false);
            c.state(screen);
          }
        });
    } catch {
      navigationBusy(false);
      paint(screen, "fallback");
      c.state("fallback");
    }
  };
  const reset = (screen: "list" | "detail", key: string) => {
    version++;
    transition?.skipTransition();
    navigationBusy(false);
    fallback.checked = key === "fallback";
    reduce.checked = key === "reduced";
    paint(screen, key);
  };
  c = createScenarioController(
    root,
    {
      default: () => reset("list", "list"),
      list: () => reset("list", "list"),
      detail: () => reset("detail", "detail"),
      fallback: () => reset("detail", "fallback"),
      reduced: () => reset("detail", "reduced"),
    },
    preview,
  );
  waveOn(c, root, "[data-w2-transition-open]", "click", () =>
    navigate("detail"),
  );
  waveOn(c, root, "[data-w2-transition-back]", "click", () => navigate("list"));
  c.on(fallback, "change", () => {
    reset(active, fallback.checked ? "fallback" : active);
    c.state(fallback.checked ? "fallback" : active);
  });
  c.on(reduce, "change", () => {
    reset(active, reduce.checked ? "reduced" : active);
    c.state(reduce.checked ? "reduced" : active);
  });
  c.cleanup(() => {
    version++;
    transition?.skipTransition();
  });
  c.set("default");
  c.ready();
  return c;
}
