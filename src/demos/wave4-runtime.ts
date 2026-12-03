import { createScenarioController } from "./scenario-core";
import {
  conversationNodes,
  type ConversationMessage,
} from "./conversation-core";
type W4Controller = ReturnType<typeof createScenarioController>;
function w4q<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  selector: string,
): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw Error(`Missing UI element: ${selector}`);
  return el;
}
export function attachWave4ChatWidget(root: HTMLElement, preview = false) {
  let open = false,
    unread = false,
    busy = false,
    serial = 1;
  let messages: ConversationMessage[] = [];
  let c: W4Controller;
  const launch = w4q<HTMLButtonElement>(root, "[data-w4-chat-launch]"),
    panel = w4q(root, "[data-w4-chat-panel]"),
    log = w4q(root, "[data-w4-chat-log]"),
    input = w4q<HTMLTextAreaElement>(root, "[data-w4-chat-input]"),
    send = w4q<HTMLButtonElement>(root, "[data-w4-chat-send]"),
    feedback = w4q(root, "[data-w4-chat-feedback]");
  const fixture = () => {
    messages = [
      {
        id: 1,
        role: "guide",
        text: "안녕하세요. 노트 사용 방법을 물어보세요. 실제 전송 없이 이 화면에서 답변을 보여드려요.",
        state: "sent",
      },
    ];
    serial = 1;
    input.value = "";
    w4q<HTMLInputElement>(root, "[data-w4-chat-fail]").checked = false;
    busy = unread = false;
    feedback.textContent = "";
    input.removeAttribute("aria-invalid");
  };
  const paint = () => {
    const nearBottom = log.scrollHeight - log.clientHeight - log.scrollTop < 40;
    panel.hidden = !open;
    launch.hidden = open;
    launch.setAttribute("aria-expanded", String(open));
    w4q(root, "[data-w4-chat-badge]").hidden = !unread;
    launch.setAttribute(
      "aria-label",
      unread ? "상담 열기 · 새 답변 1개" : "상담 열기",
    );
    log.replaceChildren(
      ...conversationNodes(
        messages,
        busy,
        "data-w4-chat-retry",
        { me: "w4-chat-me", guide: "w4-chat-guide" },
        "안내 가이드",
      ),
    );
    input.disabled = send.disabled = busy;
    if (nearBottom && open) log.scrollTop = log.scrollHeight;
  };
  const deliver = (message: ConversationMessage) => {
    if (busy) return;
    busy = true;
    message.state = "pending";
    const fail = w4q<HTMLInputElement>(root, "[data-w4-chat-fail]").checked;
    feedback.textContent = "답변을 준비하고 있어요.";
    paint();
    c.state("sending");
    c.later(() => {
      busy = false;
      if (fail) {
        message.state = "failed";
        feedback.textContent =
          "전송하지 못했어요. 내용은 남아 있어요. 실패 모의를 해제하고 다시 전송하세요.";
        paint();
        c.state("failed");
        return;
      }
      message.state = "sent";
      messages.push({
        id: ++serial,
        role: "guide",
        text: "노트 목록에서 새 노트를 만든 뒤 제목과 내용을 입력해 보세요. 이 답변은 로컬 예제입니다.",
        state: "sent",
      });
      unread = !open;
      feedback.textContent = "새 답변이 도착했어요.";
      paint();
      c.state(unread ? "unread" : "open");
    }, 900);
  };
  const preset = (state: string) => {
    fixture();
    open = state !== "closed" && state !== "unread";
    unread = state === "unread";
    if (["sending", "failed"].includes(state)) {
      messages.push({
        id: ++serial,
        role: "me",
        text: "새 노트는 어떻게 만드나요?",
        state: state === "failed" ? "failed" : "pending",
      });
      busy = state === "sending";
      feedback.textContent = busy
        ? "답변을 준비하고 있어요."
        : "전송하지 못했어요. 같은 메시지에서 다시 전송할 수 있어요.";
    }
    if (unread)
      messages.push({
        id: ++serial,
        role: "guide",
        text: "새 노트 버튼으로 시작할 수 있어요. 로컬 예제 답변입니다.",
        state: "sent",
      });
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: () => preset("closed"),
      closed: () => preset("closed"),
      open: () => preset("open"),
      sending: () => preset("sending"),
      unread: () => preset("unread"),
      failed: () => preset("failed"),
    },
    preview,
  );
  c.on(launch, "click", () => {
    open = true;
    unread = false;
    paint();
    input.focus();
    log.scrollTop = log.scrollHeight;
    c.state("open");
  });
  const minimize = () => {
    open = false;
    paint();
    launch.focus();
    c.state(unread ? "unread" : "closed");
  };
  c.on(w4q(root, "[data-w4-chat-minimize]"), "click", minimize);
  c.on(panel, "keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      minimize();
    }
  });
  c.on(w4q(root, "[data-w4-chat-form]"), "submit", (event: Event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (busy) return;
    if (!text) {
      input.setAttribute("aria-invalid", "true");
      feedback.textContent = "메시지를 입력해 주세요.";
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    const message: ConversationMessage = {
      id: ++serial,
      role: "me",
      text,
      state: "pending",
    };
    messages.push(message);
    input.value = "";
    deliver(message);
  });
  c.on(input, "keydown", (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      (w4q(root, "[data-w4-chat-form]") as HTMLFormElement).requestSubmit();
    }
  });
  c.on(log, "click", (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>(
      "[data-w4-chat-retry]",
    );
    const message = messages.find(
      (m) => m.id === Number(button?.getAttribute("data-w4-chat-retry")),
    );
    if (message) deliver(message);
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWave4TopAppBar(root: HTMLElement, preview = false) {
  const titles = [
    "이번 주 디자인 기록",
    "모바일에서도 읽기 편한 화면을 위한 접근성과 입력 오류 검토 노트",
  ];
  let selected: number | null = null,
    menu = false,
    search = false,
    help = false;
  let c: W4Controller;
  const back = w4q<HTMLButtonElement>(root, "[data-w4-app-back]"),
    title = w4q(root, "[data-w4-app-title]"),
    more = w4q<HTMLButtonElement>(root, "[data-w4-app-more]"),
    menuPanel = w4q(root, "[data-w4-app-menu]"),
    query = w4q<HTMLInputElement>(root, "[data-w4-app-query]");
  const paint = () => {
    const current = selected === null ? "내 노트" : titles[selected];
    title.textContent = current;
    title.title = current;
    back.hidden = selected === null;
    w4q(root, "[data-w4-app-list]").hidden = selected !== null;
    w4q(root, "[data-w4-app-detail]").hidden = selected === null;
    w4q(root, "[data-w4-app-document-title]").textContent =
      selected === null ? "" : titles[selected];
    menuPanel.hidden = !menu;
    more.setAttribute("aria-expanded", String(menu));
    w4q(root, "[data-w4-app-search-panel]").hidden = !search;
    w4q(root, "[data-w4-app-help]").hidden = !help;
    let matches = 0;
    root
      .querySelectorAll<HTMLElement>("[data-w4-app-note]")
      .forEach((note, i) => {
        const visible = titles[i].includes(query.value.trim());
        note.hidden = !visible;
        if (visible) matches++;
      });
    w4q(root, "[data-w4-app-empty]").hidden = matches > 0;
  };
  const reset = (index: number | null = null) => {
    selected = index;
    menu = search = help = false;
    query.value = "";
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: () => reset(),
      list: () => reset(),
      detail: () => reset(0),
      overflow: () => {
        reset(0);
        menu = true;
        paint();
      },
      "long-title": () => reset(1),
    },
    preview,
  );
  const focusTitle = () => {
    if (!preview) title.focus();
  };
  root.querySelectorAll<HTMLElement>("[data-w4-app-note]").forEach((note, i) =>
    c.on(note, "click", () => {
      selected = i;
      menu = search = help = false;
      paint();
      focusTitle();
      c.state(i === 0 ? "detail" : "long-title");
    }),
  );
  c.on(back, "click", () => {
    const index = selected ?? 0;
    reset();
    w4q<HTMLButtonElement>(root, `[data-w4-app-note="${index}"]`).focus();
    c.state("list");
  });
  c.on(more, "click", () => {
    menu = !menu;
    paint();
    if (menu) menuPanel.querySelector<HTMLButtonElement>("button")?.focus();
    c.state(
      menu
        ? "overflow"
        : selected === null
          ? "list"
          : selected === 0
            ? "detail"
            : "long-title",
    );
  });
  const openSearch = () => {
    search = true;
    menu = false;
    selected = null;
    paint();
    query.focus();
    c.state("list");
  };
  c.on(w4q(root, "[data-w4-app-search]"), "click", openSearch);
  c.on(w4q(root, "[data-w4-app-search-close]"), "click", () => {
    search = false;
    query.value = "";
    paint();
    more.focus();
  });
  c.on(query, "input", paint);
  c.on(menuPanel, "click", (event: MouseEvent) => {
    const item = (event.target as Element).closest<HTMLElement>(
      "[data-w4-app-command]",
    );
    if (!item) return;
    if (item.dataset.w4AppCommand === "search") openSearch();
    else {
      help = true;
      menu = false;
      paint();
      w4q<HTMLButtonElement>(root, "[data-w4-app-help-close]").focus();
      c.state(
        selected === null ? "list" : selected === 0 ? "detail" : "long-title",
      );
    }
  });
  c.on(w4q(root, "[data-w4-app-help-close]"), "click", () => {
    help = false;
    paint();
    more.focus();
  });
  c.on(root, "keydown", (event: KeyboardEvent) => {
    if (menu && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const items = [
          ...menuPanel.querySelectorAll<HTMLButtonElement>("button"),
        ],
        index = items.indexOf(document.activeElement as HTMLButtonElement);
      items[
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? items.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
              items.length
      ].focus();
    }
    if (event.key === "Escape" && (menu || search || help)) {
      event.preventDefault();
      event.stopPropagation();
      menu = search = help = false;
      query.value = "";
      paint();
      more.focus();
    }
  });
  c.on(document, "pointerdown", (event: PointerEvent) => {
    if (
      menu &&
      !menuPanel.contains(event.target as Node) &&
      !more.contains(event.target as Node)
    ) {
      menu = false;
      paint();
      c.state(
        selected === null ? "list" : selected === 0 ? "detail" : "long-title",
      );
    }
  });
  c.set("default");
  c.ready();
  return c;
}
/** Deadline-based arithmetic is shared by the timer and its regression tests. */
export function countdownRemaining(deadline: number, now: number) {
  return Math.max(0, deadline - now);
}
export function attachWave4Countdown(root: HTMLElement, preview = false) {
  let remaining = 10000,
    deadline = 0,
    running = false,
    suspended = false,
    interval: ReturnType<typeof setInterval> | undefined;
  let c: W4Controller;
  const display = w4q(root, "[data-w4-countdown-time]"),
    progress = w4q<HTMLProgressElement>(root, "[data-w4-countdown-progress]"),
    status = w4q(root, "[data-w4-countdown-status]"),
    start = w4q<HTMLButtonElement>(root, "[data-w4-countdown-start]"),
    pause = w4q<HTMLButtonElement>(root, "[data-w4-countdown-pause]");
  const paint = () => {
    const seconds = Math.ceil(remaining / 1000);
    display.textContent = `00:${String(seconds).padStart(2, "0")}`;
    progress.value = remaining / 1000;
    progress.setAttribute("aria-label", `남은 시간 ${seconds}초`);
    start.disabled = running;
    start.textContent =
      remaining === 0 ? "다시 시작" : remaining < 10000 ? "계속" : "시작";
    pause.disabled = !running;
  };
  const stopTicks = () => {
    if (interval !== undefined) clearInterval(interval);
    interval = undefined;
  };
  const tick = () => {
    if (!running) return;
    remaining = countdownRemaining(deadline, Date.now());
    if (remaining === 0) {
      running = false;
      stopTicks();
      status.textContent = "10초가 지났어요. 다시 시작할 수 있어요.";
      c.state("expired");
    }
    paint();
  };
  const schedule = () => {
    stopTicks();
    if (running && !preview && !suspended && !document.hidden)
      interval = setInterval(tick, 100);
  };
  const run = () => {
    if (remaining === 0) remaining = 10000;
    running = true;
    deadline = Date.now() + remaining;
    status.textContent = "카운트다운 진행 중";
    paint();
    schedule();
    c.state("running");
  };
  const reset = () => {
    stopTicks();
    running = false;
    remaining = 10000;
    status.textContent = "준비되면 시작하세요.";
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: reset,
      idle: reset,
      running: () => {
        remaining = 10000;
        run();
      },
      paused: () => {
        reset();
        remaining = 6000;
        status.textContent = "일시 정지 · 남은 시간에서 계속할 수 있어요.";
        paint();
      },
      expired: () => {
        reset();
        remaining = 0;
        status.textContent = "10초가 지났어요. 다시 시작할 수 있어요.";
        paint();
      },
    },
    preview,
  );
  c.on(start, "click", run);
  c.on(pause, "click", () => {
    tick();
    if (!running) return;
    running = false;
    stopTicks();
    status.textContent = "일시 정지 · 남은 시간에서 계속할 수 있어요.";
    paint();
    c.state("paused");
  });
  c.on(w4q(root, "[data-w4-countdown-reset]"), "click", () => {
    reset();
    c.state("idle");
  });
  c.on(document, "visibilitychange", () => {
    tick();
    schedule();
  });
  c.cleanup(stopTicks);
  c.set("default");
  c.ready();
  return {
    ...c,
    setSuspended: (value: boolean) => {
      suspended = value;
      tick();
      schedule();
    },
    previewAt: (time: number) => {
      running = time >= 1000 && time < 11000;
      remaining = time < 1000 ? 10000 : Math.max(0, 11000 - time);
      status.textContent =
        time < 1000
          ? "준비되면 시작하세요."
          : running
            ? "카운트다운 진행 중"
            : "10초가 지났어요. 다시 시작할 수 있어요.";
      paint();
    },
  };
}
export function attachWave4VideoPlayer(root: HTMLElement, preview = false) {
  const video = w4q<HTMLVideoElement>(root, "[data-w4-video]"),
    error = w4q(root, "[data-w4-video-error]"),
    status = w4q(root, "[data-w4-video-status]"),
    source = video.getAttribute("src")!;
  let c: W4Controller,
    previewTime = 0;
  let pose: "poster" | "paused" | "ended" | "media-error" | null = "poster";
  const clearError = () => {
    error.hidden = true;
    video.hidden = false;
  };
  const ensureSource = () => {
    if (video.getAttribute("src") === source) return;
    // Recreate the text track so a decoded cue from the failed source cannot remain painted.
    const track = video.querySelector("track");
    if (track) {
      const mode = track.track.mode;
      const fresh = track.cloneNode(true) as HTMLTrackElement;
      track.track.mode = "disabled";
      track.replaceWith(fresh);
      fresh.track.mode = mode;
    }
    video.src = source;
    video.load();
  };
  const applyPose = () => {
    if (!video.readyState || !Number.isFinite(video.duration)) return;
    if (pose === "poster") video.currentTime = 0;
    if (pose === "paused") video.currentTime = Math.min(3, video.duration / 2);
    if (pose === "ended") video.currentTime = video.duration;
  };
  const restore = () => {
    pose = "poster";
    video.pause();
    clearError();
    ensureSource();
    applyPose();
    status.textContent = "재생 버튼을 눌러 시작하세요.";
  };
  const play = () => {
    pose = null;
    clearError();
    ensureSource();
    video.play().catch(() => {
      status.textContent = "영상의 재생 버튼을 눌러 시작해 주세요.";
    });
  };
  c = createScenarioController(
    root,
    {
      default: restore,
      poster: restore,
      playing: play,
      paused: () => {
        pose = "paused";
        clearError();
        ensureSource();
        video.pause();
        applyPose();
        status.textContent = "일시 정지 · 재생 버튼으로 계속할 수 있어요.";
      },
      ended: () => {
        pose = "ended";
        clearError();
        ensureSource();
        video.pause();
        applyPose();
        status.textContent =
          "영상이 끝났어요. 재생 버튼으로 다시 볼 수 있어요.";
      },
      "media-error": () => {
        pose = "media-error";
        video.pause();
        video.src = "data:video/mp4;base64,AA==";
        video.load();
      },
    },
    preview,
  );
  c.on(video, "loadedmetadata", applyPose);
  c.on(video, "playing", () => {
    pose = null;
    status.textContent =
      "재생 중 · 진행 막대로 원하는 위치를 탐색할 수 있어요.";
    c.state("playing");
  });
  c.on(video, "pause", () => {
    if (
      video.ended ||
      pose === "poster" ||
      pose === "ended" ||
      pose === "media-error"
    )
      return;
    status.textContent = "일시 정지 · 재생 버튼으로 계속할 수 있어요.";
    c.state("paused");
  });
  c.on(video, "ended", () => {
    pose = "ended";
    status.textContent = "영상이 끝났어요. 재생 버튼으로 다시 볼 수 있어요.";
    c.state("ended");
  });
  c.on(video, "error", () => {
    error.hidden = false;
    video.hidden = true;
    status.textContent =
      "영상 파일을 읽을 수 없어요. 다시 불러오기를 눌러 복구하세요.";
    c.state("media-error");
  });
  c.on(w4q(root, "[data-w4-video-retry]"), "click", () => {
    restore();
    c.state("poster");
  });
  const seekPreview = () => {
    if (video.readyState >= 1 && Number.isFinite(video.duration)) {
      const target = Math.min(video.duration - 0.05, previewTime / 1000);
      if (Math.abs(video.currentTime - target) > 0.2)
        video.currentTime = Math.max(0, target);
    }
  };
  if (preview) {
    video.addEventListener("loadedmetadata", seekPreview);
    c.cleanup(() => video.removeEventListener("loadedmetadata", seekPreview));
  }
  c.cleanup(() => video.pause());
  c.set("default");
  c.ready();
  return {
    ...c,
    previewAt: (time: number) => {
      previewTime = time;
      seekPreview();
    },
    setSuspended: (paused: boolean) => {
      if (paused) video.pause();
    },
  };
}
