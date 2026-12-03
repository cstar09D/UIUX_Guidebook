import { conversationNodes, type ConversationMessage } from "./conversation-core";
import { createScenarioController } from "./scenario-core";
import { formatTextMetrics, limitText } from "./input-metrics.mjs";
type W3Control = ReturnType<typeof createScenarioController>;
function q<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  selector: string,
) {
  const el = root.querySelector<T>(selector);
  if (!el) throw Error(`Missing demo element: ${selector}`);
  return el;
}
function status(root: HTMLElement, text: string) {
  q(root, "[data-w3-status]").textContent = text;
}
function on(
  c: W3Control,
  root: HTMLElement,
  selector: string,
  event: string,
  handler: (e: any) => void,
) {
  c.on(q(root, selector), event, handler);
}
function pressed(root: HTMLElement, selector: string, value: string) {
  root
    .querySelectorAll<HTMLElement>(selector)
    .forEach((el) =>
      el.setAttribute("aria-pressed", String(el.dataset.value === value)),
    );
}
function item(tag: string, text: string, cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function metrics(
  root: HTMLElement,
  input: HTMLInputElement | HTMLTextAreaElement,
  selector: string,
  max?: number,
) {
  q(root, selector).textContent = formatTextMetrics(input.value, max);
}
const dashboardTasks = [
  { name: "화면 설계", owner: "나", done: true },
  { name: "입력 검토", owner: "나", done: false },
  { name: "상태 정의", owner: "팀", done: true },
  { name: "키보드 확인", owner: "나", done: false },
];
export function summarizeTasks(tasks: { done: boolean }[]) {
  const done = tasks.filter((t) => t.done).length;
  return {
    total: tasks.length,
    done,
    remaining: tasks.length - done,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
}
export function attachWave3Dashboard(root: HTMLElement, preview = false) {
  let owner = "all",
    view = "overview",
    empty = false,
    error = false;
  let c: W3Control;
  const paint = () => {
    const rows = empty
      ? []
      : dashboardTasks.filter((t) => owner === "all" || t.owner === "나");
    const sum = summarizeTasks(rows);
    root.dataset.view = view;
    pressed(root, "[data-w3-dash-tab]", view);
    q<HTMLSelectElement>(root, "[data-w3-owner]").value = owner;
    q<HTMLInputElement>(root, "[data-w3-dash-empty]").checked = empty;
    q<HTMLInputElement>(root, "[data-w3-dash-fail]").checked = error;
    q(root, "[data-w3-dash-content]").hidden = error;
    q(root, "[data-w3-dash-error]").hidden = !error;
    q(root, "[data-w3-total]").textContent = String(sum.total);
    q(root, "[data-w3-done]").textContent = String(sum.done);
    q(root, "[data-w3-remain]").textContent = String(sum.remaining);
    q(root, "[data-w3-percent]").textContent = rows.length
      ? sum.percent + "%"
      : "—";
    q(root, "[data-w3-meter]").style.width = sum.percent + "%";
    q(root, "[data-w3-dash-empty-note]").hidden = !!rows.length;
    const list = q(root, "[data-w3-tasks]");
    list.replaceChildren(
      ...rows.map((t) => {
        const li = item("li", "");
        li.append(
          item("span", t.name),
          item("small", `${t.owner} · ${t.done ? "완료" : "진행 중"}`),
        );
        return li;
      }),
    );
    root
      .querySelectorAll<HTMLElement>("[data-w3-dash-panel]")
      .forEach((el) => (el.hidden = el.dataset.w3DashPanel !== view));
    status(
      root,
      error
        ? "현황을 불러오지 못했어요. 필터를 보존하고 다시 조회하세요."
        : rows.length
          ? `${owner === "mine" ? "내 담당" : "전체"} ${sum.total}개 · 완료 ${sum.done}개 · 진행 ${sum.remaining}개`
          : "조건에 맞는 작업이 없어요. 필터나 빈 결과 모의를 해제하세요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        owner = "all";
        view = "overview";
        empty = error = false;
        paint();
      },
      overview: () => {
        owner = "all";
        empty = error = false;
        view = "overview";
        paint();
      },
      filtered: () => {
        owner = "mine";
        empty = error = false;
        paint();
      },
      empty: () => {
        empty = true;
        error = false;
        paint();
      },
      error: () => {
        error = true;
        paint();
      },
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w3-dash-tab]").forEach((el) =>
    c.on(el, "click", () => {
      view = el.dataset.value!;
      paint();
    }),
  );
  on(c, root, "[data-w3-owner]", "change", (e: Event) => {
    owner = (e.target as HTMLSelectElement).value;
    paint();
    c.state(
      error
        ? "error"
        : empty
          ? "empty"
          : owner === "mine"
            ? "filtered"
            : "overview",
    );
  });
  on(c, root, "[data-w3-dash-empty]", "change", (e: Event) => {
    empty = (e.target as HTMLInputElement).checked;
    paint();
    c.state(
      error
        ? "error"
        : empty
          ? "empty"
          : owner === "mine"
            ? "filtered"
            : "overview",
    );
  });
  on(c, root, "[data-w3-dash-fail]", "change", (e: Event) => {
    error = (e.target as HTMLInputElement).checked;
    paint();
    c.state(error ? "error" : "overview");
  });
  on(c, root, "[data-w3-dash-retry]", "click", () => {
    error = false;
    paint();
    c.state(
      error
        ? "error"
        : empty
          ? "empty"
          : owner === "mine"
            ? "filtered"
            : "overview",
    );
  });
  c.set("default");
  c.ready();
  return c;
}
export function chartSummary(values: number[]) {
  const total = values.reduce((sum, n) => sum + n, 0);
  return {
    total,
    max: Math.max(1, ...values),
    share: total ? Math.round((values[0] / total) * 100) : 0,
  };
}
export function attachWave3Charts(root: HTMLElement, preview = false) {
  let mode = "bar",
    period = "week",
    empty = false,
    error = false;
  let c: W3Control;
  const labels = ["월", "화", "수"];
  const plot = q(root, "[data-w3-chart-plot]"),
    tooltip = q(root, "[data-w3-chart-tooltip]");
  let activePoint: Element | null = null,
    pinned = false;
  const dismiss = () => {
    activePoint?.removeAttribute("aria-describedby");
    activePoint = null;
    pinned = false;
    tooltip.hidden = true;
  };
  const positionTooltip = () => {
    if (!activePoint || tooltip.hidden) return;
    const bounds = plot.getBoundingClientRect(),
      target = (
        activePoint.querySelector("i") ?? activePoint
      ).getBoundingClientRect(),
      // Layout coordinates remain correct inside a scaled demo iframe.
      scaleX = bounds.width / plot.offsetWidth || 1,
      scaleY = bounds.height / plot.offsetHeight || 1,
      width = tooltip.offsetWidth,
      height = tooltip.offsetHeight,
      x = (target.left + target.width / 2 - bounds.left) / scaleX,
      y = (target.top - bounds.top) / scaleY;
    if (activePoint.hasAttribute("data-w3-donut-point")) {
      tooltip.style.left =
        Math.max(4, Math.min(plot.clientWidth - width - 4, x - width / 2)) +
        "px";
      tooltip.style.top = (target.top - bounds.top) / scaleY + 8 + "px";
      return;
    }
    tooltip.style.left =
      Math.max(4, Math.min(plot.clientWidth - width - 4, x - width / 2)) + "px";
    tooltip.style.top =
      (y >= height + 8
        ? y - height - 8
        : (target.bottom - bounds.top) / scaleY + 8) + "px";
  };
  const showPoint = (point: Element) => {
    if (error || empty) return;
    dismiss();
    activePoint = point;
    const index = point.hasAttribute("data-w3-donut-point")
        ? 0
        : point.hasAttribute("data-w3-line-point")
          ? Number(point.getAttribute("data-index"))
          : Array.from(root.querySelectorAll("[data-w3-bar]")).indexOf(point),
      values = period === "week" ? [12, 18, 30] : [48, 72, 120],
      share = point.hasAttribute("data-w3-donut-point")
        ? ` · ${chartSummary(values).share}%`
        : "";
    tooltip.textContent = `${labels[index]}요일 · ${values[index]}건${share} · ${period === "week" ? "이번 주" : "지난 주"}`;
    tooltip.hidden = false;
    point.setAttribute("aria-describedby", tooltip.id);
    positionTooltip();
  };
  const paint = () => {
    dismiss();
    const values = empty
      ? [0, 0, 0]
      : period === "week"
        ? [12, 18, 30]
        : [48, 72, 120];
    const summary = chartSummary(values);
    root.dataset.chart = mode;
    q<HTMLSelectElement>(root, "[data-w3-chart-period]").value = period;
    pressed(root, "[data-w3-chart-mode]", mode);
    root
      .querySelectorAll<HTMLElement>("[data-w3-chart-panel]")
      .forEach((el) => (el.hidden = el.dataset.w3ChartPanel !== mode));
    q(root, "[data-w3-chart-content]").hidden = error;
    q(root, "[data-w3-chart-error]").hidden = !error;
    q(root, "[data-w3-chart-total]").textContent = summary.total + "건";
    q(root, "[data-w3-chart-empty-note]").hidden = !empty;
    q<HTMLInputElement>(root, "[data-w3-chart-zero]").checked = empty;
    q<HTMLInputElement>(root, "[data-w3-chart-fail]").checked = error;
    root.querySelectorAll<HTMLElement>("[data-w3-bar]").forEach((el, i) => {
      el.style.setProperty(
        "--bar",
        String((values[i] / summary.max) * 100) + "%",
      );
      el.setAttribute("aria-label", `${labels[i]} ${values[i]}건`);
      q(el, "strong").textContent = String(values[i]);
    });
    root.querySelectorAll("[data-w3-line-point]").forEach((point, i) => {
      point.setAttribute("cy", String(125 - (values[i] / summary.max) * 100));
      point.setAttribute("aria-label", `${labels[i]} ${values[i]}건`);
    });
    q(root, "[data-w3-donut-point]").setAttribute(
      "aria-label",
      `월요일 ${values[0]}건 · ${summary.share}%`,
    );
    q(root, "[data-w3-line]").setAttribute(
      "points",
      values
        .map((v, i) => `${25 + i * 100},${125 - (v / summary.max) * 100}`)
        .join(" "),
    );
    q(root, "[data-w3-donut]").style.strokeDasharray =
      `${summary.share} ${100 - summary.share}`;
    q(root, "[data-w3-share]").textContent = summary.total
      ? summary.share + "%"
      : "—";
    q(root, "[data-w3-chart-rows]").replaceChildren(
      ...labels.map((name, i) => {
        const tr = document.createElement("tr");
        const th = item("th", name);
        th.setAttribute("scope", "row");
        tr.append(th, item("td", String(values[i])));
        return tr;
      }),
    );
    q(root, "[data-w3-chart-caption]").textContent =
      `${period === "week" ? "이번 주" : "지난 주"} 완료 작업 (월~수) · ${labels.map((s, i) => s + " " + values[i] + "건").join(", ")}. 도넛은 전체 중 월요일의 비중입니다.`;
    status(
      root,
      error
        ? "집계 조회 실패 · 0건으로 표시하지 않아요. 다시 조회하세요."
        : empty
          ? "집계는 성공했지만 모든 값이 0이에요. 비율은 계산하지 않습니다."
          : "",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        mode = "bar";
        period = "week";
        empty = error = false;
        paint();
      },
      bar: () => {
        mode = "bar";
        empty = error = false;
        paint();
      },
      line: () => {
        mode = "line";
        empty = error = false;
        paint();
      },
      donut: () => {
        mode = "donut";
        empty = error = false;
        paint();
      },
      empty: () => {
        empty = true;
        error = false;
        paint();
      },
      error: () => {
        error = true;
        paint();
      },
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w3-chart-mode]").forEach((el) =>
    c.on(el, "click", () => {
      mode = el.dataset.value!;
      paint();
      c.state(error ? "error" : empty ? "empty" : mode);
    }),
  );
  on(c, root, "[data-w3-chart-period]", "change", (e: Event) => {
    period = (e.target as HTMLSelectElement).value;
    paint();
  });
  on(c, root, "[data-w3-chart-zero]", "change", (e: Event) => {
    empty = (e.target as HTMLInputElement).checked;
    paint();
    c.state(error ? "error" : empty ? "empty" : mode);
  });
  on(c, root, "[data-w3-chart-fail]", "change", (e: Event) => {
    error = (e.target as HTMLInputElement).checked;
    paint();
    c.state(error ? "error" : empty ? "empty" : mode);
  });
  on(c, root, "[data-w3-chart-retry]", "click", () => {
    error = false;
    paint();
    c.state(error ? "error" : empty ? "empty" : mode);
  });
  root.querySelectorAll<Element>("[data-w3-chart-point]").forEach((point) => {
    c.on(point, "pointerenter", () => {
      if (!pinned) showPoint(point);
    });
    c.on(point, "focus", () => showPoint(point));
    c.on(point, "click", () => {
      showPoint(point);
      pinned = true;
    });
    if (point.hasAttribute("data-w3-line-point")) {
      c.on(point, "keydown", (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showPoint(point);
          pinned = true;
        }
      });
    }
  });
  c.on(plot, "pointerleave", () => {
    if (!pinned && !plot.contains(document.activeElement)) dismiss();
  });
  c.on(plot, "focusout", (e: FocusEvent) => {
    if (!pinned && !plot.contains(e.relatedTarget as Node | null)) dismiss();
  });
  c.on(document, "pointerdown", (e: PointerEvent) => {
    if (
      !(e.target as Element).closest(
        "[data-w3-chart-point], [data-w3-chart-tooltip]",
      )
    )
      dismiss();
  });
  c.on(root, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape" && !tooltip.hidden) {
      e.preventDefault();
      e.stopPropagation();
      dismiss();
    }
  });
  c.on(window, "resize", positionTooltip);
  c.set("default");
  c.ready();
  return c;
}
export function calendarCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1)),
    last = new Date(Date.UTC(year, month + 1, 0));
  return Array.from({ length: 42 }, (_, i) => {
    const day = i - first.getUTCDay() + 1;
    return day > 0 && day <= last.getUTCDate() ? day : null;
  });
}
export function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function moveCalendarDate(
  year: number,
  month: number,
  day: number,
  delta: number,
) {
  const next = new Date(Date.UTC(year, month, day + delta));
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth(),
    day: next.getUTCDate(),
  };
}
export function attachWave3Calendar(root: HTMLElement, preview = false) {
  let year = 2026,
    month = 10,
    selected: number | null = null,
    focusDay = 1,
    empty = false,
    error = false,
    serial = 0;
  const events = new Map<string, { id: number; title: string }[]>();
  let c: W3Control;
  const seed = () => {
    events.clear();
    [5, 12, 19, 26].forEach((day, i) =>
      events.set(dateKey(2026, 10, day), [
        {
          id: ++serial,
          title: [
            "요구사항 검토",
            "팀 디자인 리뷰",
            "개발 진행 공유",
            "키보드 QA",
          ][i],
        },
      ]),
    );
  };
  seed();
  const paint = () => {
    q(root, "[data-w3-month]").textContent = `${year}년 ${month + 1}월`;
    q(root, "[data-w3-calendar-content]").hidden = error;
    q(root, "[data-w3-calendar-error]").hidden = !error;
    q<HTMLInputElement>(root, "[data-w3-calendar-empty]").checked = empty;
    q<HTMLInputElement>(root, "[data-w3-calendar-fail]").checked = error;
    const cells = calendarCells(year, month);
    const rows = [];
    for (let row = 0; row < 6; row++) {
      const tr = document.createElement("tr");
      tr.setAttribute("role", "row");
      for (let col = 0; col < 7; col++) {
        const td = document.createElement("td");
        td.setAttribute("role", "gridcell");
        const day = cells[row * 7 + col];
        td.setAttribute(
          "aria-selected",
          String(day !== null && day === selected),
        );
        if (day !== null) {
          const button = item("button", String(day)) as HTMLButtonElement;
          button.type = "button";
          button.dataset.w3Day = String(day);
          button.tabIndex = day === focusDay ? 0 : -1;
          const count = empty
            ? 0
            : (events.get(dateKey(year, month, day)) || []).length;
          button.setAttribute(
            "aria-label",
            `${month + 1}월 ${day}일${count ? " · 일정 " + count + "개" : ""}`,
          );
          if (count) button.dataset.hasEvents = "true";
          td.append(button);
        }
        tr.append(td);
      }
      rows.push(tr);
    }
    q(root, "[data-w3-calendar-body]").replaceChildren(...rows);
    const entries =
      selected && !empty
        ? events.get(dateKey(year, month, selected)) || []
        : [];
    q(root, "[data-w3-selected-day]").textContent = selected
      ? `${month + 1}월 ${selected}일`
      : "날짜를 선택하세요";
    q(root, "[data-w3-events]").replaceChildren(
      ...(entries.length
        ? entries.map((e) => {
            const li = item("li", "");
            li.append(item("span", e.title));
            const b = item("button", "삭제") as HTMLButtonElement;
            b.type = "button";
            b.dataset.w3EventDelete = String(e.id);
            b.setAttribute("aria-label", e.title + " 일정 삭제");
            li.append(b);
            return li;
          })
        : [
            item(
              "li",
              selected
                ? "등록된 일정이 없어요."
                : "날짜별 일정을 확인할 수 있어요.",
            ),
          ]),
    );
    q<HTMLInputElement>(root, "[data-w3-event-name]").disabled =
      selected === null || error || empty;
    q<HTMLButtonElement>(root, "[data-w3-event-add]").disabled =
      selected === null || error || empty;
    status(
      root,
      error
        ? "일정을 조회하지 못했어요. 빈 일정으로 단정하지 않고 다시 조회합니다."
        : empty
          ? "빈 일정 모의 · 선택한 달은 유지합니다. 모의를 해제하면 원래 일정이 돌아와요."
          : selected
            ? `${dateKey(year, month, selected)} · 일정 ${entries.length}개`
            : "날짜를 누르거나 방향키로 이동한 뒤 Enter로 선택하세요.",
    );
  };
  const moveMonth = (delta: number) => {
    const date = new Date(Date.UTC(year, month + delta, 1));
    year = date.getUTCFullYear();
    month = date.getUTCMonth();
    focusDay = Math.min(
      focusDay,
      new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
    );
    selected = null;
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        year = 2026;
        month = 10;
        selected = null;
        focusDay = 1;
        empty = error = false;
        paint();
      },
      month: () => {
        year = 2026;
        month = 10;
        selected = null;
        focusDay = 1;
        empty = error = false;
        paint();
      },
      selected: () => {
        year = 2026;
        month = 10;
        selected = focusDay = 12;
        empty = error = false;
        paint();
      },
      empty: () => {
        empty = true;
        error = false;
        paint();
      },
      error: () => {
        error = true;
        paint();
      },
    },
    preview,
  );
  on(c, root, "[data-w3-month-prev]", "click", () => {
    moveMonth(-1);
    c.state("month");
  });
  on(c, root, "[data-w3-month-next]", "click", () => {
    moveMonth(1);
    c.state("month");
  });
  on(c, root, "[data-w3-month-reset]", "click", () => c.set("month", true));
  c.on(q(root, "[data-w3-calendar-body]"), "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-w3-day]");
    if (!b) return;
    selected = focusDay = Number(b.dataset.w3Day);
    paint();
    q(root, `[data-w3-day="${focusDay}"]`).focus();
    c.state("selected");
  });
  c.on(q(root, "[data-w3-calendar-body]"), "keydown", (e: KeyboardEvent) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-w3-day]");
    if (!b) return;
    const day = Number(b.dataset.w3Day);
    let delta = (
      { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<
        string,
        number
      >
    )[e.key];
    if (e.key === "Home")
      delta = -new Date(Date.UTC(year, month, day)).getUTCDay();
    if (e.key === "End")
      delta = 6 - new Date(Date.UTC(year, month, day)).getUTCDay();
    if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      moveMonth(e.key === "PageUp" ? -1 : 1);
    } else if (delta !== undefined) {
      e.preventDefault();
      const next = moveCalendarDate(year, month, day, delta);
      if (year !== next.year || month !== next.month) selected = null;
      year = next.year;
      month = next.month;
      focusDay = next.day;
      paint();
    } else return;
    q(root, `[data-w3-day="${focusDay}"]`).focus();
  });
  c.on(q(root, "[data-w3-events]"), "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>(
      "[data-w3-event-delete]",
    );
    if (!b || !selected) return;
    const key = dateKey(year, month, selected);
    events.set(
      key,
      (events.get(key) || []).filter(
        (e) => e.id !== Number(b.dataset.w3EventDelete),
      ),
    );
    paint();
  });
  const input = q<HTMLInputElement>(root, "[data-w3-event-name]");
  c.on(input, "input", () => {
    input.value = limitText(input.value, 40);
    metrics(root, input, "[data-w3-event-metrics]", 40);
  });
  on(c, root, "[data-w3-event-add]", "click", () => {
    if (!selected) return;
    if (input.value.trim().length < 2) {
      status(root, "일정 이름을 2자 이상 입력하세요. 예: 팀 리뷰");
      input.focus();
      return;
    }
    const key = dateKey(year, month, selected);
    events.set(key, [
      ...(events.get(key) || []),
      { id: ++serial, title: input.value.trim() },
    ]);
    input.value = "";
    metrics(root, input, "[data-w3-event-metrics]", 40);
    paint();
    c.state("selected");
  });
  on(c, root, "[data-w3-calendar-empty]", "change", (e: Event) => {
    empty = (e.target as HTMLInputElement).checked;
    paint();
    c.state(empty ? "empty" : "month");
  });
  on(c, root, "[data-w3-calendar-fail]", "change", (e: Event) => {
    error = (e.target as HTMLInputElement).checked;
    paint();
    c.state(error ? "error" : "month");
  });
  on(c, root, "[data-w3-calendar-retry]", "click", () => {
    error = false;
    paint();
    c.state("month");
  });
  metrics(root, input, "[data-w3-event-metrics]", 40);
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Timeline(root: HTMLElement, preview = false) {
  let reverse = false,
    opened = -1,
    failed = false,
    retried = false;
  let c: W3Control;
  const rows = [
    [
      "09:00",
      "요구사항 확정",
      "기획·디자인·개발이 범위와 제외 사항을 확인했어요.",
    ],
    ["11:30", "화면 검토", "입력 오류와 작은 화면의 대체안을 비교했어요."],
    [
      "15:00",
      "검수 자료 전달",
      "동작 예시와 코드, 상태별 복구 정책을 전달해요.",
    ],
  ];
  const paint = () => {
    pressed(
      root,
      "[data-w3-timeline-order]",
      reverse ? "reverse" : "chronological",
    );
    const ordered = rows.map((r, i) => ({ r, i }));
    if (reverse) ordered.reverse();
    q(root, "[data-w3-timeline-list]").replaceChildren(
      ...ordered.map(({ r, i }) => {
        const li = item("li", "");
        li.dataset.step =
          failed && i === 2
            ? "failed"
            : i === 2 && !retried
              ? "pending"
              : "done";
        li.append(item("time", r[0]), item("strong", r[1]));
        const b = item(
          "button",
          opened === i ? "접기" : "자세히",
        ) as HTMLButtonElement;
        b.type = "button";
        b.dataset.w3TimelineDetail = String(i);
        b.setAttribute("aria-expanded", String(opened === i));
        li.append(b);
        const state =
          failed && i === 2
            ? "전달 실패"
            : i === 2 && !retried
              ? "전달 예정"
              : "완료";
        li.append(item("span", state, "w3-pill"));
        const p = item("p", r[2]);
        p.hidden = opened !== i;
        li.append(p);
        if (failed && i === 2) {
          const retry = item("button", "전달 다시 시도") as HTMLButtonElement;
          retry.type = "button";
          retry.dataset.w3TimelineRetry = "true";
          li.append(retry);
        }
        return li;
      }),
    );
    status(
      root,
      failed
        ? "15:00 전달 실패 · 앞선 완료 기록과 원래 순서를 보존해요."
        : retried
          ? "전달 재시도 완료 · 앞선 기록을 새 작업처럼 중복 추가하지 않아요."
          : reverse
            ? "최근 기록부터 읽고 있어요. 원래 시간 값은 바꾸지 않습니다."
            : "시간 순서대로 진행 경로를 확인하세요. 예정과 완료는 구분합니다.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        reverse = failed = retried = false;
        opened = -1;
        paint();
      },
      chronological: () => {
        reverse = failed = retried = false;
        opened = -1;
        paint();
      },
      reverse: () => {
        reverse = true;
        paint();
      },
      detail: () => {
        opened = 1;
        paint();
      },
      failed: () => {
        failed = true;
        retried = false;
        paint();
      },
    },
    preview,
  );
  root.querySelectorAll<HTMLElement>("[data-w3-timeline-order]").forEach((b) =>
    c.on(b, "click", () => {
      reverse = b.dataset.value === "reverse";
      paint();
      c.state(reverse ? "reverse" : "chronological");
    }),
  );
  c.on(q(root, "[data-w3-timeline-list]"), "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>(
      "[data-w3-timeline-detail]",
    );
    if (b) {
      const id = Number(b.dataset.w3TimelineDetail);
      opened = opened === id ? -1 : id;
      paint();
      q(root, `[data-w3-timeline-detail="${id}"]`).focus();
      c.state("detail");
    }
    if ((e.target as Element).closest("[data-w3-timeline-retry]")) {
      failed = false;
      retried = true;
      paint();
      c.state(reverse ? "reverse" : "chronological");
    }
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Comments(root: HTMLElement, preview = false) {
  type Comment = {
    id: number;
    parent: number | null;
    body: string;
    owner: string;
    deleted?: boolean;
  };
  let rows: Comment[] = [],
    drafts = new Map<string, string>(),
    reply: number | null = null,
    busy = false,
    serial = 2,
    removed: { row: Comment; index: number } | null = null;
  let c: W3Control;
  const input = q<HTMLTextAreaElement>(root, "[data-w3-comment-input]"),
    fail = q<HTMLInputElement>(root, "[data-w3-comment-fail]");
  const fixture = () => {
    serial = 2;
    rows = [
      {
        id: 1,
        parent: null,
        body: "실패했을 때 입력이 남는지 함께 확인해요.",
        owner: "민지",
      },
      {
        id: 2,
        parent: 1,
        body: "작은 화면에서도 재시도 버튼을 확인할게요.",
        owner: "지훈",
      },
    ];
    drafts.clear();
    reply = null;
    busy = false;
    removed = null;
    input.value = "";
  };
  const paint = () => {
    q(root, "[data-w3-comment-label]").textContent = reply
      ? "선택한 댓글에 답글"
      : "새 의견";
    q(root, "[data-w3-comment-target]").textContent = reply
      ? `답글 대상: ${rows.find((r) => r.id === reply)?.owner || "댓글"}`
      : "예: 입력 오류 안내를 더 구체적으로 제안해 주세요.";
    q(root, "[data-w3-comment-cancel]").hidden = reply === null;
    q<HTMLButtonElement>(root, "[data-w3-comment-send]").disabled = busy;
    input.disabled = busy;
    q(root, "[data-w3-comment-undo]").hidden = !removed;
    metrics(root, input, "[data-w3-comment-metrics]", 200);
    q(root, "[data-w3-comment-list]").replaceChildren(
      ...rows.map((r) => {
        const li = item("li", "", r.parent ? "w3-reply" : "");
        li.append(
          item(
            "strong",
            (r.deleted ? "삭제된 의견" : r.owner) + (r.parent ? " · 답글" : ""),
          ),
          item("p", r.deleted ? "작성자가 삭제한 의견입니다." : r.body),
        );
        const button = item("button", "답글") as HTMLButtonElement;
        button.type = "button";
        button.dataset.w3Reply = String(r.id);
        button.disabled = busy || !!r.deleted;
        li.append(button);
        if (r.owner === "나" && !r.deleted) {
          const remove = item("button", "삭제") as HTMLButtonElement;
          remove.type = "button";
          remove.dataset.w3CommentDelete = String(r.id);
          remove.disabled = busy;
          li.append(remove);
        }
        return li;
      }),
    );
  };
  const replyTo = (id: number | null) => {
    drafts.set(String(reply), input.value);
    reply = id;
    input.value = drafts.get(String(id)) || "";
    paint();
    if (!preview) input.focus();
  };
  const pending = () => {
    busy = true;
    paint();
    status(
      root,
      "댓글을 전송하는 중이에요. 중복 전송을 막고 대상과 내용을 유지합니다.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        fixture();
        paint();
        status(
          root,
          "의견을 쓰거나 댓글의 답글을 눌러 보세요. 외부에 전송하지 않습니다.",
        );
      },
      reading: () => {
        fixture();
        paint();
        status(root, "댓글 두 개를 읽고 답글 대상을 선택할 수 있어요.");
      },
      replying: () => {
        fixture();
        replyTo(1);
        input.value = "오류 문구에 해결 방법을 함께 적으면 좋아요.";
        paint();
        status(root, "민지의 댓글에 답글을 작성하고 있어요.");
      },
      pending: () => {
        fixture();
        input.value = "키보드 검수 결과를 공유합니다.";
        pending();
      },
      error: () => {
        fixture();
        input.value = "실패해도 보존할 검토 의견입니다.";
        paint();
        status(
          root,
          "전송 실패 · 대상과 작성한 내용은 그대로 남아 있어요. 실패 모의를 해제하고 다시 전송하세요.",
        );
      },
      sent: () => {
        fixture();
        rows.push({
          id: ++serial,
          parent: 1,
          body: "상태별 복구 흐름을 추가로 확인했어요.",
          owner: "나",
        });
        paint();
        status(
          root,
          "답글을 추가했어요. 본인 의견은 삭제 후 취소할 수 있어요.",
        );
      },
    },
    preview,
  );
  c.on(input, "input", (e: InputEvent) => {
    if (e.isComposing) return;
    input.value = limitText(input.value, 200);
    drafts.set(String(reply), input.value);
    metrics(root, input, "[data-w3-comment-metrics]", 200);
  });
  c.on(input, "compositionend", () =>
    input.dispatchEvent(new Event("input", { bubbles: true })),
  );
  on(c, root, "[data-w3-comment-send]", "click", () => {
    if (busy) return;
    const body = input.value.trim();
    if (body.length < 3) {
      status(
        root,
        "의견을 3자 이상 입력하세요. 예: 오류 안내를 개선해 주세요.",
      );
      input.focus();
      return;
    }
    const target = reply,
      shouldFail = fail.checked;
    pending();
    c.state("pending");
    c.later(() => {
      busy = false;
      if (shouldFail) {
        paint();
        status(
          root,
          "전송하지 못했어요. 답글 대상과 원고를 보존했으니 다시 전송할 수 있어요.",
        );
        c.state("error");
        return;
      }
      rows.push({ id: ++serial, parent: target, body, owner: "나" });
      drafts.delete(String(target));
      input.value = "";
      reply = null;
      paint();
      status(root, "의견을 추가했어요. 페이지를 초기화하면 예제로 돌아갑니다.");
      c.state("sent");
    }, 600);
  });
  on(c, root, "[data-w3-comment-cancel]", "click", () => {
    if (!busy) {
      replyTo(null);
      c.state("reading");
    }
  });
  c.on(q(root, "[data-w3-comment-list]"), "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-w3-reply]");
    if (b && !busy) {
      replyTo(Number(b.dataset.w3Reply));
      c.state("replying");
    }
    const d = (e.target as Element).closest<HTMLElement>(
      "[data-w3-comment-delete]",
    );
    if (d && !busy) {
      const index = rows.findIndex(
        (r) => r.id === Number(d.dataset.w3CommentDelete) && r.owner === "나",
      );
      if (index < 0) return;
      removed = { row: rows[index], index };
      if (rows.some((row) => row.parent === removed!.row.id))
        rows[index] = { ...rows[index], deleted: true };
      else rows.splice(index, 1);
      if (reply === removed.row.id) replyTo(null);
      paint();
      status(
        root,
        "내 의견을 삭제했어요. 삭제 취소로 원래 위치에 복원할 수 있어요.",
      );
    }
  });
  on(c, root, "[data-w3-comment-undo]", "click", () => {
    if (!removed) return;
    if (rows[removed.index]?.id === removed.row.id)
      rows[removed.index] = removed.row;
    else rows.splice(removed.index, 0, removed.row);
    removed = null;
    paint();
    status(root, "삭제한 의견을 원래 위치에 복원했어요.");
  });
  c.set("default");
  c.ready();
  return c;
}
const exampleAddresses = [
  {
    id: "s1",
    city: "서울",
    zip: "00001",
    street: "서울시 예시구 가이드로 12",
    old: "예시동 1-2",
  },
  {
    id: "s2",
    city: "서울",
    zip: "00002",
    street: "서울시 예시구 디자인길 8",
    old: "예시동 3-4",
  },
  {
    id: "b1",
    city: "부산",
    zip: "00003",
    street: "부산시 샘플구 가이드로 20",
    old: "샘플동 5-6",
  },
  {
    id: "j1",
    city: "제주",
    zip: "00004",
    street: "제주시 샘플로 40",
    old: "샘플동 7-8",
  },
];
export function searchExampleAddresses(query: string) {
  const term = query.trim().toLocaleLowerCase().replace(/\s+/g, " ");
  return term
    ? exampleAddresses.filter((a) =>
        `${a.city} ${a.street} ${a.old} ${a.zip}`
          .toLocaleLowerCase()
          .includes(term),
      )
    : [];
}
export function attachWave3Address(root: HTMLElement, preview = false) {
  const input = q<HTMLInputElement>(root, "[data-w3-address-query]"),
    detail = q<HTMLInputElement>(root, "[data-w3-address-detail]");
  let selected: (typeof exampleAddresses)[number] | null = null,
    results: typeof exampleAddresses = [],
    error = false;
  let c: W3Control;
  const paint = () => {
    input.setAttribute("aria-invalid", "false");
    detail.setAttribute("aria-invalid", "false");
    q(root, "[data-w3-address-selection]").hidden = !selected;
    q(root, "[data-w3-address-chosen]").textContent = selected
      ? `[${selected.zip}] ${selected.street}`
      : "";
    q(root, "[data-w3-address-error]").hidden = !error;
    q(root, "[data-w3-address-results]").hidden = error;
    metrics(root, input, "[data-w3-address-query-metrics]", 60);
    metrics(root, detail, "[data-w3-address-detail-metrics]", 80);
    q(root, "[data-w3-address-results]").replaceChildren(
      ...results.map((a) => {
        const li = item("li", "");
        const b = item("button", "") as HTMLButtonElement;
        b.type = "button";
        b.dataset.w3AddressPick = a.id;
        b.append(
          item("strong", `[${a.zip}] ${a.street}`),
          item("small", "지번: " + a.old),
        );
        li.append(b);
        return li;
      }),
    );
  };
  const search = () => {
    selected = null;
    detail.value = "";
    if (input.value.trim().length < 2) {
      results = [];
      error = false;
      paint();
      input.setAttribute("aria-invalid", "true");
      status(
        root,
        "지역이나 도로명을 2자 이상 입력하세요. 예: 서울, 부산, 제주, 가이드로",
      );
      return;
    }
    input.setAttribute("aria-invalid", "false");
    error = q<HTMLInputElement>(root, "[data-w3-address-fail]").checked;
    results = error ? [] : searchExampleAddresses(input.value);
    paint();
    status(
      root,
      error
        ? "주소 조회 실패 · 검색어를 유지했어요. 실패 모의를 해제하고 다시 검색하세요."
        : results.length
          ? `예시 주소 ${results.length}개 · 원하는 주소를 선택하세요.`
          : "일치하는 예시 주소가 없어요. 서울·부산·제주 또는 가이드로를 검색하세요.",
    );
    c.state(error ? "error" : results.length ? "results" : "empty");
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        input.value = "";
        detail.value = "";
        selected = null;
        results = [];
        error = false;
        paint();
        status(
          root,
          "예시 검색어: 서울, 부산, 제주, 가이드로. 주소는 모두 체험용이며 실제 배송에 사용하지 마세요.",
        );
      },
      ready: () => {
        input.value = "";
        selected = null;
        results = [];
        error = false;
        paint();
        status(
          root,
          "서울을 검색하면 서울의 예시 주소 두 개만 나옵니다. 실제 주소 API는 조회하지 않습니다.",
        );
      },
      results: () => {
        input.value = "서울";
        selected = null;
        error = false;
        results = searchExampleAddresses("서울");
        paint();
        status(
          root,
          "서울 예시 주소 2개 · Tab으로 이동한 뒤 Enter로 선택하세요.",
        );
      },
      empty: () => {
        input.value = "없는주소";
        selected = null;
        error = false;
        results = [];
        paint();
        status(root, "일치하는 주소가 없어요. 검색어를 바꿔보세요.");
      },
      selected: () => {
        input.value = "서울";
        selected = exampleAddresses[0];
        results = [];
        error = false;
        detail.value = "예시 101호";
        paint();
        status(root, "도로명 주소를 골랐어요. 상세 주소와 함께 적용하세요.");
      },
      error: () => {
        input.value = "서울";
        selected = null;
        results = [];
        error = true;
        paint();
        status(
          root,
          "주소 조회 실패 · 검색어가 사라지지 않아요. 다시 검색할 수 있습니다.",
        );
      },
    },
    preview,
  );
  c.on(input, "input", (e: InputEvent) => {
    if (e.isComposing) return;
    input.value = limitText(input.value, 60);
    selected = null;
    results = [];
    error = false;
    paint();
    c.state("ready");
  });
  c.on(input, "compositionend", () =>
    input.dispatchEvent(new Event("input", { bubbles: true })),
  );
  c.on(detail, "input", () => {
    detail.value = limitText(detail.value, 80);
    metrics(root, detail, "[data-w3-address-detail-metrics]", 80);
  });
  on(c, root, "[data-w3-address-form]", "submit", (e: Event) => {
    e.preventDefault();
    search();
  });
  on(c, root, "[data-w3-address-retry]", "click", search);
  c.on(q(root, "[data-w3-address-results]"), "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>(
      "[data-w3-address-pick]",
    );
    if (!b) return;
    selected =
      exampleAddresses.find((a) => a.id === b.dataset.w3AddressPick) || null;
    results = [];
    paint();
    detail.focus();
    status(root, "예시 주소를 선택했어요. 동·호수처럼 상세 주소를 입력하세요.");
    c.state("selected");
  });
  on(c, root, "[data-w3-address-apply]", "click", () => {
    if (!selected) return;
    if (!detail.value.trim()) {
      detail.setAttribute("aria-invalid", "true");
      detail.focus();
      status(root, "상세 주소를 입력하세요. 예: 예시 101호");
      return;
    }
    detail.setAttribute("aria-invalid", "false");
    status(
      root,
      `예제에 적용: ${selected.street} ${detail.value.trim()} · 실제 주소 검증이나 배송은 하지 않아요.`,
    );
  });
  on(c, root, "[data-w3-address-change]", "click", () => {
    selected = null;
    detail.value = "";
    paint();
    input.focus();
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Footer(root: HTMLElement, preview = false) {
  const c = createScenarioController(root, { default: () => {} }, preview);
  c.set("default");
  c.ready();
  return c;
}
export function validDemoEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
export function attachWave3Contact(root: HTMLElement, preview = false) {
  const name = q<HTMLInputElement>(root, "[data-w3-contact-name]"),
    email = q<HTMLInputElement>(root, "[data-w3-contact-email]"),
    body = q<HTMLTextAreaElement>(root, "[data-w3-contact-body]"),
    consent = q<HTMLInputElement>(root, "[data-w3-contact-consent]");
  let busy = false,
    composing = false,
    request = 0;
  let c: W3Control;
  const paint = () => {
    metrics(root, name, "[data-w3-contact-name-metrics]", 30);
    metrics(root, email, "[data-w3-contact-email-metrics]", 100);
    metrics(root, body, "[data-w3-contact-body-metrics]", 200);
    [
      name,
      email,
      body,
      consent,
      q<HTMLButtonElement>(root, "[data-w3-contact-submit]"),
    ].forEach((el) => (el.disabled = busy));
    q(root, "[data-w3-contact-submit]").textContent = busy
      ? "전송 중…"
      : "예제 문의 보내기";
  };
  const errors = (validate = false) => {
    const checks: [
      [HTMLInputElement | HTMLTextAreaElement, string, string],
      ...Array<[HTMLInputElement | HTMLTextAreaElement, string, string]>,
    ] = [
      [
        name,
        "name",
        name.value.trim().length < 2 ? "이름을 2자 이상 입력하세요." : "",
      ],
      [
        email,
        "email",
        validDemoEmail(email.value)
          ? ""
          : "이메일 형식을 확인하세요. 예: team@example.com",
      ],
      [
        body,
        "body",
        body.value.trim().length < 10
          ? "문의 내용을 10자 이상 입력하세요."
          : "",
      ],
      [
        consent,
        "consent",
        consent.checked ? "" : "예제 문의 처리 동의를 선택하세요.",
      ],
    ];
    let first: HTMLElement | null = null;
    for (const [field, key, error] of checks) {
      field.setAttribute("aria-invalid", String(validate && !!error));
      q(root, `[data-w3-contact-error="${key}"]`).textContent = validate
        ? error
        : "";
      if (error && !first) first = field;
    }
    return first;
  };
  const reset = () => {
    request++;
    busy = false;
    name.value = email.value = body.value = "";
    consent.checked = false;
    q(root, "[data-w3-contact-form]").hidden = false;
    q(root, "[data-w3-contact-success]").hidden = true;
    errors();
    paint();
  };
  const fixture = () => {
    reset();
    name.value = "디자인 팀";
    email.value = "team@example.com";
    body.value = "입력 오류의 복구 흐름을 함께 검토하고 싶어요.";
    consent.checked = true;
    paint();
  };
  const success = () => {
    busy = false;
    paint();
    q(root, "[data-w3-contact-form]").hidden = true;
    q(root, "[data-w3-contact-success]").hidden = false;
    q(root, "[data-w3-contact-summary]").textContent =
      `${name.value} · ${email.value} · ${body.value}`;
    status(
      root,
      "예제 문의 접수 완료 · 실제 서버나 이메일로 전송하지 않았어요.",
    );
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        reset();
        status(
          root,
          "이름·이메일·문의 내용을 작성하세요. 예제 데이터만 처리합니다.",
        );
      },
      ready: () => {
        reset();
        status(
          root,
          "예: 디자인 팀 / team@example.com / 화면 검토를 요청합니다.",
        );
      },
      invalid: () => {
        reset();
        name.value = "가";
        email.value = "team@";
        body.value = "짧음";
        errors(true);
        paint();
        status(
          root,
          "입력 오류를 각 필드 아래에 표시했어요. 원고를 지우지 않고 수정합니다.",
        );
      },
      pending: () => {
        fixture();
        busy = true;
        paint();
        status(
          root,
          "예제 문의를 전송하는 중이에요. 입력과 중복 제출을 잠시 막아요.",
        );
      },
      error: () => {
        fixture();
        status(
          root,
          "전송 실패 · 입력한 문의는 남아 있어요. 실패 모의를 끄고 다시 보내세요.",
        );
      },
      success: () => {
        fixture();
        success();
      },
    },
    preview,
  );
  [name, email, body].forEach((field, i) => {
    c.on(field, "compositionstart", () => (composing = true));
    c.on(field, "compositionend", () => {
      composing = false;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    c.on(field, "input", (e: InputEvent) => {
      if (e.isComposing) return;
      field.value = limitText(field.value, [30, 100, 200][i]);
      paint();
    });
  });
  on(c, root, "[data-w3-contact-form]", "submit", (e: Event) => {
    e.preventDefault();
    if (busy || composing) return;
    const first = errors(true);
    if (first) {
      status(
        root,
        "입력 오류를 확인하세요. 처음 오류가 있는 필드로 이동합니다.",
      );
      first.focus();
      c.state("invalid");
      return;
    }
    const ticket = ++request,
      fail = q<HTMLInputElement>(root, "[data-w3-contact-fail]").checked;
    busy = true;
    paint();
    status(root, "예제 문의 전송 중…");
    c.state("pending");
    c.later(() => {
      if (ticket !== request) return;
      busy = false;
      paint();
      if (fail) {
        status(
          root,
          "전송 실패 · 이름·이메일·문의·동의를 보존했어요. 실패 모의를 해제한 뒤 다시 보내세요.",
        );
        c.state("error");
      } else {
        success();
        c.state("success");
      }
    }, 650);
  });
  on(c, root, "[data-w3-contact-edit]", "click", () => {
    q(root, "[data-w3-contact-form]").hidden = false;
    q(root, "[data-w3-contact-success]").hidden = true;
    status(root, "내용을 유지한 채 다시 수정할 수 있어요.");
    name.focus();
    c.state("ready");
  });
  on(c, root, "[data-w3-contact-reset]", "click", () => {
    c.cancel();
    reset();
    status(root, "새 문의를 위해 입력값을 비웠어요.");
    c.state("ready");
  });
  c.cleanup(() => request++);
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Newsletter(root: HTMLElement, preview = false) {
  const input = q<HTMLInputElement>(root, "[data-w3-news-email]"),
    consent = q<HTMLInputElement>(root, "[data-w3-news-consent]"),
    addresses = new Set<string>();
  let busy = false,
    subscribed = "";
  let c: W3Control;
  const paint = (key = "ready") => {
    metrics(root, input, "[data-w3-news-metrics]", 100);
    input.disabled = consent.disabled = busy;
    q<HTMLButtonElement>(root, "[data-w3-news-submit]").disabled = busy;
    q(root, "[data-w3-news-submit]").textContent = busy
      ? "등록 중…"
      : "예제 소식 받기";
    q(root, "[data-w3-news-unsubscribe]").hidden = !subscribed;
    q(root, "[data-w3-news-count]").textContent =
      `이 체험의 등록 이메일 ${addresses.size}개`;
    root.dataset.news = key;
  };
  const fill = () => {
    input.value = "team@example.com";
    consent.checked = true;
  };
  const reset = () => {
    busy = false;
    subscribed = "";
    input.value = "";
    consent.checked = false;
    input.setAttribute("aria-invalid", "false");
    consent.setAttribute("aria-invalid", "false");
    q(root, "[data-w3-news-error]").textContent = "";
    paint();
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        addresses.clear();
        reset();
        status(
          root,
          "예: team@example.com · 실제 이메일 등록이나 발송은 하지 않아요.",
        );
      },
      ready: () => {
        reset();
        status(root, "이메일과 예제 수신 동의를 입력해 등록해 보세요.");
      },
      invalid: () => {
        reset();
        input.value = "team@";
        input.setAttribute("aria-invalid", "true");
        q(root, "[data-w3-news-error]").textContent =
          "이메일 형식과 예제 수신 동의를 확인하세요.";
        paint("invalid");
        status(root, "입력은 그대로 두고 필드 아래에서 고칠 방법을 알려줘요.");
      },
      pending: () => {
        fill();
        busy = true;
        paint("pending");
        status(root, "등록 중 · 같은 주소의 중복 제출을 막아요.");
      },
      subscribed: () => {
        fill();
        busy = false;
        addresses.add("team@example.com");
        subscribed = "team@example.com";
        paint("subscribed");
        status(
          root,
          "예제 소식 받기 등록 완료 · 취소하면 이 메모리 목록에서 제거돼요.",
        );
      },
      duplicate: () => {
        fill();
        busy = false;
        addresses.add("team@example.com");
        subscribed = "team@example.com";
        paint("duplicate");
        status(
          root,
          "이 이메일은 이미 예제 목록에 있어요. 같은 주소를 중복 추가하지 않아요.",
        );
      },
    },
    preview,
  );
  c.on(input, "input", (e: InputEvent) => {
    if (e.isComposing) return;
    input.value = limitText(input.value, 100);
    metrics(root, input, "[data-w3-news-metrics]", 100);
  });
  c.on(input, "compositionend", () =>
    input.dispatchEvent(new Event("input", { bubbles: true })),
  );
  on(c, root, "[data-w3-news-form]", "submit", (e: Event) => {
    e.preventDefault();
    if (busy) return;
    const email = input.value.trim().toLowerCase();
    if (!validDemoEmail(email) || !consent.checked) {
      input.setAttribute("aria-invalid", String(!validDemoEmail(email)));
      consent.setAttribute("aria-invalid", String(!consent.checked));
      q(root, "[data-w3-news-error]").textContent = !validDemoEmail(email)
        ? "이메일 형식을 확인하세요. 예: team@example.com"
        : "예제 수신 동의를 선택하세요.";
      status(root, "이메일과 동의를 확인한 뒤 다시 등록하세요.");
      (!validDemoEmail(email) ? input : consent).focus();
      c.state("invalid");
      return;
    }
    input.setAttribute("aria-invalid", "false");
    consent.setAttribute("aria-invalid", "false");
    q(root, "[data-w3-news-error]").textContent = "";
    if (addresses.has(email)) {
      subscribed = email;
      paint("duplicate");
      status(
        root,
        "이미 예제 목록에 등록된 이메일이에요. 목록 수는 늘리지 않았어요.",
      );
      c.state("duplicate");
      return;
    }
    busy = true;
    paint("pending");
    status(root, "등록 중… 실제 서버에는 전송하지 않습니다.");
    c.state("pending");
    c.later(() => {
      busy = false;
      addresses.add(email);
      subscribed = email;
      paint("subscribed");
      status(
        root,
        "예제 등록을 완료했어요. 수신 취소로 이 주소를 제거할 수 있어요.",
      );
      c.state("subscribed");
    }, 600);
  });
  on(c, root, "[data-w3-news-unsubscribe]", "click", () => {
    addresses.delete(subscribed);
    subscribed = "";
    paint();
    status(
      root,
      "예제 목록에서 제거했어요. 실제 메일 서비스의 등록은 바꾸지 않았어요.",
    );
    c.state("ready");
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Chat(root: HTMLElement, preview = false) {
  type Message = ConversationMessage;
  let rows: Message[] = [],
    typing = false,
    busy = false,
    serial = 1;
  let c: W3Control;
  const input = q<HTMLTextAreaElement>(root, "[data-w3-chat-input]"),
    view = q(root, "[data-w3-chat-log]");
  let unseen = false;
  const fixture = () => {
    rows = [
      {
        id: 1,
        role: "guide",
        text: "안녕하세요. UI 예제에서 궁금한 점을 적어 보세요.",
        state: "sent",
      },
      {
        id: 2,
        role: "me",
        text: "오류가 생겼을 때 어떻게 안내하나요?",
        state: "sent",
      },
      {
        id: 3,
        role: "guide",
        text: "작성한 내용을 남겨두고 실패 이유와 다시 시도할 행동을 알려주세요. 아래에서 전송 실패도 비교할 수 있어요.",
        state: "sent",
      },
    ];
    serial = 3;
    typing = busy = unseen = false;
    input.value = "";
  };
  const paint = (forceScroll = false) => {
    const atBottom =
      view.scrollHeight - view.clientHeight - view.scrollTop < 40;
    view.replaceChildren(...conversationNodes(rows, busy, "data-w3-chat-retry", {me:"w3-chat-me", guide:"w3-chat-guide"}));
    q(root, "[data-w3-chat-typing]").hidden = !typing;
    q<HTMLButtonElement>(root, "[data-w3-chat-send]").disabled = busy;
    input.disabled = busy;
    metrics(root, input, "[data-w3-chat-metrics]", 200);
    if (atBottom || forceScroll) {
      view.scrollTop = view.scrollHeight;
      unseen = false;
    } else unseen = true;
    q(root, "[data-w3-chat-new]").hidden = !unseen;
  };
  const deliver = (message: Message) => {
    c.cancel();
    busy = true;
    typing = false;
    message.state = "pending";
    const fail = q<HTMLInputElement>(root, "[data-w3-chat-fail]").checked;
    paint(true);
    status(root, "메시지 전송 중 · 같은 메시지를 중복 추가하지 않아요.");
    c.state("typing");
    c.later(() => {
      busy = false;
      if (fail) {
        message.state = "failed";
        paint();
        status(
          root,
          "메시지 전송 실패 · 작성한 메시지는 남아 있어요. 실패 모의를 해제한 뒤 같은 말풍선에서 다시 전송하세요.",
        );
        c.state("failed");
        return;
      }
      message.state = "sent";
      typing = true;
      paint();
      status(
        root,
        "메시지를 보냈어요. 로컬 예제 가이드가 답변을 준비하고 있어요.",
      );
      c.later(() => {
        typing = false;
        rows.push({
          id: ++serial,
          role: "guide",
          text: "예제 답변: 목록에서 UI를 고른 다음 직접 체험과 오류·복구 상태를 비교해 보세요.",
          state: "sent",
        });
        paint();
        status(
          root,
          "예제 답변이 도착했어요. 실제 상담원이나 AI 서비스와 연결하지 않았어요.",
        );
        c.state("replied");
      }, 700);
    }, 600);
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        fixture();
        paint(true);
        status(
          root,
          "Enter로 전송 · Shift+Enter로 줄바꿈 · 한글 조합 중 Enter는 전송하지 않아요.",
        );
      },
      conversation: () => {
        fixture();
        paint(true);
        status(root, "로컬 대화 예제 · 실제 상담 메시지는 보내지 않습니다.");
      },
      typing: () => {
        fixture();
        rows.push({
          id: ++serial,
          role: "me",
          text: "입력 보존을 확인하고 싶어요.",
          state: "sent",
        });
        typing = true;
        paint(true);
        status(
          root,
          "예제 답변 작성 중 · 이 상태 선택은 대기 화면을 고정해 보여줍니다.",
        );
      },
      failed: () => {
        fixture();
        rows.push({
          id: ++serial,
          role: "me",
          text: "실패해도 이 메시지를 다시 보낼 수 있나요?",
          state: "failed",
        });
        paint(true);
        status(root, "전송 실패 · 같은 말풍선의 다시 전송을 사용하세요.");
      },
      replied: () => {
        fixture();
        rows.push({
          id: ++serial,
          role: "guide",
          text: "예제 답변: 오류 뒤에도 원고를 남기고 재시도 버튼을 제공하세요.",
          state: "sent",
        });
        paint(true);
        status(root, "예제 답변이 도착했어요.");
      },
    },
    preview,
  );
  const send = () => {
    if (busy) return;
    const text = input.value.trim();
    if (!text) {
      status(root, "메시지를 입력하세요. 예: 오류를 어떻게 안내하나요?");
      input.focus();
      return;
    }
    rows.push({ id: ++serial, role: "me", text, state: "pending" });
    input.value = "";
    deliver(rows[rows.length - 1]);
  };
  let composing = false;
  c.on(input, "compositionstart", () => (composing = true));
  c.on(input, "compositionend", () => {
    composing = false;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  c.on(input, "input", (e: InputEvent) => {
    if (e.isComposing) return;
    input.value = limitText(input.value, 200);
    metrics(root, input, "[data-w3-chat-metrics]", 200);
  });
  c.on(input, "keydown", (e: KeyboardEvent) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.isComposing &&
      !composing &&
      e.keyCode !== 229
    ) {
      e.preventDefault();
      send();
    }
  });
  on(c, root, "[data-w3-chat-send]", "click", send);
  c.on(view, "click", (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>(
      "[data-w3-chat-retry]",
    );
    if (!b || busy) return;
    const message = rows.find((m) => m.id === Number(b.dataset.w3ChatRetry));
    if (message) deliver(message);
  });
  on(c, root, "[data-w3-chat-new]", "click", () => {
    view.scrollTop = view.scrollHeight;
    unseen = false;
    q(root, "[data-w3-chat-new]").hidden = true;
  });
  c.set("default");
  c.ready();
  return c;
}
export function attachWave3Consent(root: HTMLElement, preview = false) {
  let open = true,
    details = false,
    analytics = false,
    ads = false,
    saved: { analytics: boolean; ads: boolean } | null = null;
  let c: W3Control;
  const paint = () => {
    q(root, "[data-w3-consent-banner]").hidden = !open;
    q(root, "[data-w3-consent-reopen]").setAttribute(
      "aria-expanded",
      String(open),
    );
    q(root, "[data-w3-consent-options]").hidden = !details;
    q<HTMLInputElement>(root, "[data-w3-consent-analytics]").checked =
      analytics;
    q<HTMLInputElement>(root, "[data-w3-consent-ads]").checked = ads;
    q(root, "[data-w3-consent-details]").setAttribute(
      "aria-expanded",
      String(details),
    );
    q(root, "[data-w3-consent-details]").textContent = details
      ? "설정 접기"
      : "선택 항목 설정";
    q(root, "[data-w3-consent-summary]").textContent = saved
      ? `저장된 선택 · 필수 유지 · 분석 ${saved.analytics ? "허용" : "거부"} · 광고 ${saved.ads ? "허용" : "거부"}`
      : "아직 선택하지 않았어요. 필수 항목과 선택 항목을 구분해 결정하세요.";
  };
  const save = (all: boolean | null) => {
    if (all !== null) analytics = ads = all;
    saved = { analytics, ads };
    open = false;
    paint();
    status(root, "");
    if (!preview) q(root, "[data-w3-consent-reopen]").focus();
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        open = true;
        details = false;
        analytics = ads = false;
        saved = null;
        paint();
        status(root, "");
      },
      prompt: () => {
        open = true;
        details = false;
        analytics = ads = false;
        saved = null;
        paint();
        status(root, "");
      },
      settings: () => {
        open = details = true;
        analytics = true;
        ads = false;
        paint();
        status(root, "");
      },
      accepted: () => save(true),
      essential: () => save(false),
    },
    preview,
  );
  on(c, root, "[data-w3-consent-details]", "click", () => {
    details = !details;
    paint();
    c.state("settings");
  });
  on(c, root, "[data-w3-consent-reject]", "click", () => {
    save(false);
    c.state("essential");
  });
  on(c, root, "[data-w3-consent-all]", "click", () => {
    save(true);
    c.state("accepted");
  });
  on(c, root, "[data-w3-consent-save]", "click", () => {
    save(null);
    c.state(analytics || ads ? "accepted" : "essential");
  });
  on(
    c,
    root,
    "[data-w3-consent-analytics]",
    "change",
    (e: Event) => (analytics = (e.target as HTMLInputElement).checked),
  );
  on(
    c,
    root,
    "[data-w3-consent-ads]",
    "change",
    (e: Event) => (ads = (e.target as HTMLInputElement).checked),
  );
  on(c, root, "[data-w3-consent-reopen]", "click", () => {
    if (saved) {
      analytics = saved.analytics;
      ads = saved.ads;
    }
    open = details = true;
    paint();
    status(root, "");
    if (!preview) q(root, "[data-w3-consent-heading]").focus();
    c.state("settings");
  });
  c.set("default");
  c.ready();
  return c;
}
export function demoCartPrice(option: string, quantity: number) {
  if (!["basic", "gift"].includes(option)) return null;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) return null;
  return (option === "gift" ? 15000 : 12000) * quantity;
}
export function attachWave3BottomBar(root: HTMLElement, preview = false) {
  const select = q<HTMLSelectElement>(root, "[data-w3-shop-option]"),
    quantity = q<HTMLInputElement>(root, "[data-w3-shop-qty]");
  let busy = false,
    cart = 0;
  let c: W3Control;
  const paint = () => {
    const total = demoCartPrice(select.value, Number(quantity.value));
    q(root, "[data-w3-shop-total]").textContent =
      total === null ? "수량 확인" : total.toLocaleString("ko-KR") + "원";
    q(root, "[data-w3-shop-cart]").textContent = String(cart);
    q<HTMLButtonElement>(root, "[data-w3-shop-add]").disabled =
      busy || total === null;
    select.disabled = quantity.disabled = busy;
    q(root, "[data-w3-shop-add]").textContent = busy
      ? "담는 중…"
      : "예제에 담기";
    quantity.setAttribute("aria-invalid", String(total === null));
  };
  c = createScenarioController(
    root,
    {
      default: () => {
        busy = false;
        cart = 0;
        select.value = "basic";
        quantity.value = "1";
        paint();
        status(
          root,
          "옵션과 수량을 바꾸고 안쪽 문서를 스크롤하세요. 하단 실행 영역은 계속 보입니다.",
        );
      },
      ready: () => {
        busy = false;
        select.value = "basic";
        quantity.value = "1";
        paint();
        status(
          root,
          "기본 1개 · 12,000원. 실제 장바구니나 결제와 연결하지 않았어요.",
        );
      },
      configured: () => {
        busy = false;
        select.value = "gift";
        quantity.value = "2";
        paint();
        status(root, "선물 포장 2개 · 합계 30,000원으로 함께 바뀌어요.");
      },
      pending: () => {
        busy = true;
        paint();
        status(root, "예제에 담는 중 · 중복 실행을 막아요.");
      },
      error: () => {
        busy = false;
        paint();
        status(
          root,
          "담기 실패 · 옵션과 수량을 보존했어요. 실패 모의를 해제하고 다시 담으세요.",
        );
      },
      added: () => {
        busy = false;
        cart = 2;
        paint();
        status(root, "예제 장바구니 2개 · 선택은 그대로 유지해요.");
      },
    },
    preview,
  );
  c.on(select, "change", () => {
    paint();
    status(root, "선택한 옵션과 수량의 합계를 확인한 뒤 담으세요.");
    c.state("configured");
  });
  c.on(quantity, "input", () => {
    paint();
    status(
      root,
      demoCartPrice(select.value, Number(quantity.value)) === null
        ? "수량은 1~5 사이의 정수로 입력하세요."
        : "수량과 합계를 함께 갱신했어요.",
    );
    c.state("configured");
  });
  on(c, root, "[data-w3-shop-add]", "click", () => {
    if (busy || demoCartPrice(select.value, Number(quantity.value)) === null)
      return;
    const count = Number(quantity.value),
      fail = q<HTMLInputElement>(root, "[data-w3-shop-fail]").checked;
    busy = true;
    paint();
    status(root, "예제에 담는 중…");
    c.state("pending");
    c.later(() => {
      busy = false;
      if (fail) {
        paint();
        status(
          root,
          "담지 못했어요. 옵션·수량은 그대로 있으니 다시 시도하세요.",
        );
        c.state("error");
      } else {
        cart += count;
        paint();
        q(root, "[data-w3-shop-add]").textContent = "담기 완료";
        status(
          root,
          `예제 장바구니 ${cart}개 · 실제 주문이나 결제는 하지 않았어요.`,
        );
        c.state("added");
        c.later(() => {
          q(root, "[data-w3-shop-add]").textContent = "예제에 담기";
        }, 1200);
      }
    }, 650);
  });
  c.set("default");
  c.ready();
  return c;
}
