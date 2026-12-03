import { createScenarioController } from "./scenario-core";
type W5Controller = ReturnType<typeof createScenarioController>;
const w5q = <T extends HTMLElement = HTMLElement>(
  root: ParentNode,
  selector: string,
) => root.querySelector<T>(selector)!;
export function attachWave5ErrorPage(root: HTMLElement, preview = false) {
  const view = w5q(root, "[data-w5-error-view]"),
    home = w5q(root, "[data-w5-error-dashboard]"),
    code = w5q(root, "[data-w5-error-code]"),
    title = w5q(root, "[data-w5-error-title]"),
    body = w5q(root, "[data-w5-error-description]"),
    homeButton = w5q<HTMLButtonElement>(root, "[data-w5-error-home]"),
    retry = w5q<HTMLButtonElement>(root, "[data-w5-error-retry]"),
    status = w5q(root, "[data-w5-error-status]");
  const messages: Record<string, string[]> = {
    "not-found": [
      "404",
      "페이지를 찾을 수 없어요",
      "주소가 바뀌었거나 삭제된 페이지예요. 홈에서 필요한 노트를 찾아보세요.",
    ],
    forbidden: [
      "403",
      "이 페이지에 접근할 수 없어요",
      "이 기록을 볼 권한이 없어요. 담당자에게 접근 권한을 확인한 뒤 다시 방문하세요.",
    ],
    "server-error": [
      "500",
      "잠시 연결하지 못했어요",
      "서버에서 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.",
    ],
  };
  let c: W5Controller;
  const paint = (key: string) => {
    const recovered = key === "recovered",
      pending = key === "retrying",
      m = messages[key] || messages["server-error"];
    view.hidden = recovered;
    home.hidden = !recovered;
    code.textContent = m[0];
    title.textContent = pending ? "다시 연결하고 있어요" : m[1];
    body.textContent = pending
      ? "기록을 확인하는 동안 잠시 기다려 주세요."
      : m[2];
    homeButton.hidden = key === "server-error" || pending;
    retry.hidden = !["server-error", "retrying"].includes(key);
    retry.disabled = pending;
    retry.textContent = pending ? "연결 중…" : "다시 시도";
    root
      .querySelectorAll<HTMLButtonElement>("[data-w5-error-preset]")
      .forEach((b) => {
        b.disabled = pending;
        b.setAttribute("aria-pressed", String(b.dataset.w5ErrorPreset === key));
      });
    view.setAttribute("aria-busy", String(pending));
    status.textContent = recovered
      ? "예제 홈으로 돌아왔어요. 바깥 페이지는 이동하지 않습니다."
      : "실제 사이트 연결에는 영향을 주지 않는 예제입니다.";
    if (!preview) (recovered ? w5q(home, "h2") : title).focus();
  };
  const retryRequest = () => {
    paint("retrying");
    c.state("retrying");
    c.later(() => {
      paint("recovered");
      c.state("recovered");
    }, 700);
  };
  c = createScenarioController(
    root,
    {
      default: () => paint("not-found"),
      "not-found": () => paint("not-found"),
      forbidden: () => paint("forbidden"),
      "server-error": () => paint("server-error"),
      retrying: retryRequest,
      recovered: () => paint("recovered"),
    },
    preview,
  );
  root
    .querySelectorAll<HTMLElement>("[data-w5-error-preset]")
    .forEach((b) =>
      c.on(b, "click", () => c.set(b.dataset.w5ErrorPreset!, true)),
    );
  c.on(homeButton, "click", () => c.set("recovered"));
  c.on(retry, "click", retryRequest);
  c.set("default");
  c.ready();
  return c;
}
export function attachWave5Onboarding(root: HTMLElement, preview = false) {
  const titles = [
      "아이디어를 한곳에 모으세요",
      "팀과 같은 기록을 보세요",
      "다음 행동을 함께 정하세요",
    ],
    descriptions = [
      "흩어진 메모와 회의 기록을 노트로 정리하세요.",
      "필요한 노트를 공유하고 맥락을 함께 이어가세요.",
      "해야 할 일과 담당자를 남기고 실행으로 연결하세요.",
    ];
  let step = 0,
    c: W5Controller;
  const title = w5q(root, "[data-w5-onboard-title]"),
    description = w5q(root, "[data-w5-onboard-description]"),
    count = w5q(root, "[data-w5-onboard-count]"),
    status = w5q(root, "[data-w5-onboard-status]"),
    next = w5q<HTMLButtonElement>(root, "[data-w5-onboard-next]"),
    previous = w5q<HTMLButtonElement>(root, "[data-w5-onboard-previous]"),
    skip = w5q(root, "[data-w5-onboard-skip]"),
    reset = w5q(root, "[data-w5-onboard-reset]"),
    progress = w5q(root, ".w5-onboard-progress");
  const paint = (key: string) => {
    const terminal = ["completed", "skipped"].includes(key);
    if (!terminal) step = Number(key.slice(-1)) - 1;
    title.textContent = terminal
      ? key === "completed"
        ? "시작할 준비가 됐어요"
        : "소개를 건너뛰었어요"
      : titles[step];
    description.textContent = terminal
      ? key === "completed"
        ? "세 단계의 소개를 모두 확인했어요. 이제 노트를 시작할 수 있어요."
        : "소개는 나중에 다시 볼 수 있어요. 필요한 순간에 확인하세요."
      : descriptions[step];
    count.textContent = terminal
      ? "시작 안내 결과"
      : `시작 안내 · ${step + 1} / 3`;
    progress.hidden = terminal;
    previous.hidden = next.hidden = skip.hidden = terminal;
    previous.disabled = step === 0;
    reset.hidden = !terminal;
    next.textContent = step === 2 ? "시작하기" : "다음";
    status.textContent = terminal
      ? key === "completed"
        ? "소개 완료 · 실제 계정 설정은 변경하지 않았어요."
        : "건너뛰기 · 완료와 구분해 표시합니다."
      : "";
    root
      .querySelectorAll<HTMLElement>("[data-w5-onboard-art]")
      .forEach(
        (el) =>
          (el.style.display =
            el.dataset.w5OnboardArt === (terminal ? "done" : String(step + 1))
              ? ""
              : "none"),
      );
    progress.querySelectorAll("li").forEach((el, i) => {
      if (i === step) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    if (!preview) title.focus();
  };
  c = createScenarioController(
    root,
    {
      default: () => paint("step-1"),
      "step-1": () => paint("step-1"),
      "step-2": () => paint("step-2"),
      "step-3": () => paint("step-3"),
      completed: () => paint("completed"),
      skipped: () => paint("skipped"),
    },
    preview,
  );
  c.on(next, "click", () =>
    c.set(step === 2 ? "completed" : `step-${step + 2}`, true),
  );
  c.on(previous, "click", () =>
    c.set(`step-${Math.max(0, step - 1) + 1}`, true),
  );
  c.on(skip, "click", () => c.set("skipped"));
  c.on(reset, "click", () => c.set("step-1", true));
  c.set("default");
  c.ready();
  return c;
}
export type RichRun = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
};
export type RichBlock = { kind: "p" | "li"; runs: RichRun[] };
export type RichDoc = RichBlock[];
type RichSelection = {
  start: number;
  end: number;
  startBlock?: number;
  endBlock?: number;
};
export function richSafeUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function richMerge(runs: RichRun[]) {
  const out: RichRun[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const last = out.at(-1);
    if (
      last &&
      !!last.bold === !!run.bold &&
      !!last.italic === !!run.italic &&
      last.href === run.href
    )
      last.text += run.text;
    else out.push({ ...run });
  }
  return out;
}
export function richBase(): RichDoc {
  return [
    { kind: "p", runs: [{ text: "다음 출시를 함께 준비해요." }] },
    { kind: "p", runs: [{ text: "아이디어를 모으고 담당자를 정하세요." }] },
  ];
}
export function richRead(root: HTMLElement): RichDoc {
  const inline = (node: Node, marks: Omit<RichRun, "text"> = {}): RichRun[] => {
    if (node.nodeType === Node.TEXT_NODE)
      return [{ ...marks, text: node.textContent || "" }];
    if (!(node instanceof HTMLElement)) return [];
    if (
      ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "IMG", "SVG"].includes(
        node.tagName,
      )
    )
      return [];
    if (node.tagName === "BR")
      return !node.nextSibling ? [] : [{ ...marks, text: "\n" }];
    const next = { ...marks };
    if (["B", "STRONG"].includes(node.tagName)) next.bold = true;
    if (["I", "EM"].includes(node.tagName)) next.italic = true;
    if (node.tagName === "A") {
      const href = richSafeUrl(node.getAttribute("href") || "");
      if (href) next.href = href;
    }
    return [...node.childNodes].flatMap((n) => inline(n, next));
  };
  const blocks: RichDoc = [];
  let loose: RichRun[] = [];
  const flush = () => {
    if (loose.length) {
      blocks.push({ kind: "p", runs: richMerge(loose) });
      loose = [];
    }
  };
  for (const node of root.childNodes) {
    if (
      node instanceof HTMLElement &&
      ["P", "DIV", "LI", "UL", "OL"].includes(node.tagName)
    ) {
      flush();
      if (["UL", "OL"].includes(node.tagName)) {
        for (const li of node.children)
          if (li.tagName === "LI")
            blocks.push({
              kind: "li",
              runs: richMerge([...li.childNodes].flatMap((n) => inline(n))),
            });
      } else
        blocks.push({
          kind: node.tagName === "LI" ? "li" : "p",
          runs: richMerge([...node.childNodes].flatMap((n) => inline(n))),
        });
    } else loose.push(...inline(node));
  }
  flush();
  return blocks.length ? blocks : [{ kind: "p", runs: [] }];
}
export function richFormat(
  doc: RichDoc,
  selection: RichSelection,
  mark: "bold" | "italic" | "href",
  href?: string,
): RichDoc {
  let offset = 0;
  const chosen = doc
    .flatMap((b) => b.runs)
    .filter((run) => {
      const start = offset;
      offset += run.text.length;
      return offset > selection.start && start < selection.end;
    });
  const enabled = mark === "href" || !chosen.every((r) => r[mark]);
  offset = 0;
  return doc.map((block) => ({
    ...block,
    runs: richMerge(
      block.runs.flatMap((run) => {
        const start = offset;
        offset += run.text.length;
        const a = Math.max(0, selection.start - start),
          b = Math.min(run.text.length, selection.end - start);
        if (a >= b) return [{ ...run }];
        const selected = { ...run, text: run.text.slice(a, b) };
        if (mark === "href") {
          if (href) selected.href = href;
          else delete selected.href;
        } else selected[mark] = enabled;
        return [
          { ...run, text: run.text.slice(0, a) },
          selected,
          { ...run, text: run.text.slice(b) },
        ];
      }),
    ),
  }));
}
export function richParagraph(
  doc: RichDoc,
  selection: RichSelection,
): { doc: RichDoc; selection: RichSelection } {
  const a = Math.max(0, Math.min(selection.startBlock ?? 0, doc.length - 1));
  const b = Math.max(a, Math.min(selection.endBlock ?? a, doc.length - 1));
  const length = (block: RichBlock) =>
    block.runs.reduce((n, run) => n + run.text.length, 0);
  const base = doc.slice(0, a).reduce((n, block) => n + length(block), 0);
  if (a === b && doc[a].kind === "li" && length(doc[a]) === 0)
    return {
      doc: doc.map((block, i) => (i === a ? { kind: "p", runs: [] } : block)),
      selection: { start: base, end: base, startBlock: a, endBlock: a },
    };
  const cut = (runs: RichRun[], from: number, to: number) => {
    let pos = 0;
    return richMerge(
      runs.flatMap((run) => {
        const start = pos;
        pos += run.text.length;
        const left = Math.max(0, from - start),
          right = Math.min(run.text.length, to - start);
        return left < right
          ? [{ ...run, text: run.text.slice(left, right) }]
          : [];
      }),
    );
  };
  const endBase = doc.slice(0, b).reduce((n, block) => n + length(block), 0);
  const left = cut(doc[a].runs, 0, selection.start - base);
  const right = cut(doc[b].runs, selection.end - endBase, length(doc[b]));
  const next = [
    ...doc.slice(0, a),
    { kind: doc[a].kind, runs: left },
    { kind: doc[a].kind, runs: right },
    ...doc.slice(b + 1),
  ];
  const cursor = base + left.reduce((n, run) => n + run.text.length, 0);
  return {
    doc: next,
    selection: {
      start: cursor,
      end: cursor,
      startBlock: a + 1,
      endBlock: a + 1,
    },
  };
}

export function richHtml(doc: RichDoc) {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const content = (b: RichBlock) =>
    b.runs
      .map((r) => {
        let s = esc(r.text);
        if (r.bold) s = `<strong>${s}</strong>`;
        if (r.italic) s = `<em>${s}</em>`;
        if (r.href && richSafeUrl(r.href))
          s = `<a href="${esc(r.href)}" rel="noopener noreferrer">${s}</a>`;
        return s;
      })
      .join("");
  let list = false,
    result = "";
  for (const block of doc) {
    if (block.kind === "li" && !list) {
      result += "<ul>";
      list = true;
    }
    if (block.kind === "p" && list) {
      result += "</ul>";
      list = false;
    }
    result += `<${block.kind}>${content(block)}</${block.kind}>`;
  }
  return result + (list ? "</ul>" : "");
}
export function attachWave5RichTextEditor(root: HTMLElement, preview = false) {
  const editor = w5q(root, "[data-w5-rich-editor]"),
    output = w5q(root, "[data-w5-rich-output]"),
    count = w5q(root, "[data-w5-rich-count]"),
    status = w5q(root, "[data-w5-rich-status]"),
    form = w5q<HTMLFormElement>(root, "[data-w5-rich-link-form]"),
    url = w5q<HTMLInputElement>(root, "[data-w5-rich-url]"),
    error = w5q(root, "[data-w5-rich-link-error]");
  let doc = richBase(),
    saved: RichSelection = { start: 0, end: 0, startBlock: 0, endBlock: 0 },
    history: RichDoc[] = [],
    at = 0,
    composing = false,
    c: W5Controller;
  const clone = (value: RichDoc): RichDoc => JSON.parse(JSON.stringify(value));
  const blocks = () => [
    ...editor.querySelectorAll<HTMLElement>("[data-rte-block]"),
  ];
  const capture = () => {
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
    const r = sel.getRangeAt(0);
    if (!editor.contains(r.startContainer) || !editor.contains(r.endContainer))
      return;
    const offset = (node: Node, pos: number) => {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.setEnd(node, pos);
      return range.toString().length;
    };
    const block = (
      node: Node,
      offset: number,
      end: boolean,
      position: number,
    ) => {
      if (node === editor) {
        const child =
          editor.childNodes[
            Math.max(
              0,
              Math.min(
                editor.childNodes.length - 1,
                end && position > 0 ? position - 1 : position,
              ),
            )
          ];
        if (child instanceof HTMLElement) {
          const items = child.matches("[data-rte-block]")
            ? [child]
            : [...child.querySelectorAll<HTMLElement>("[data-rte-block]")];
          const target = end ? items.at(-1) : items[0];
          if (target) return Number(target.dataset.rteBlock);
        }
      }
      const element = (
        node instanceof HTMLElement ? node : node.parentElement
      )?.closest<HTMLElement>("[data-rte-block]");
      if (element) return Number(element.dataset.rteBlock);
      const items = blocks();
      let total = 0;
      for (let i = 0; i < items.length; i++) {
        total += items[i].textContent?.length || 0;
        if (offset < total || (end && offset === total)) return i;
      }
      return Math.max(0, items.length - 1);
    };
    const start = offset(r.startContainer, r.startOffset),
      end = offset(r.endContainer, r.endOffset);
    saved = {
      start,
      end,
      startBlock: block(r.startContainer, start, false, r.startOffset),
      endBlock: block(r.endContainer, end, true, r.endOffset),
    };
  };
  const restore = (selection = saved) => {
    if (preview) return;
    editor.focus({ preventScroll: true });
    const range = document.createRange(),
      nodes = blocks();
    const point = (offset: number, preferred?: number): [Node, number] => {
      let i = 0,
        base = 0;
      if (preferred !== undefined) {
        i = Math.min(preferred, doc.length - 1);
        base = doc
          .slice(0, i)
          .reduce(
            (n, b) => n + b.runs.reduce((m, r) => m + r.text.length, 0),
            0,
          );
      } else {
        for (; i < doc.length - 1; i++) {
          const size = doc[i].runs.reduce((n, r) => n + r.text.length, 0);
          if (base + size >= offset) break;
          base += size;
        }
      }
      const block = nodes[i] || editor;
      let left = Math.max(0, offset - base);
      const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walk.nextNode())) {
        if (left <= node.textContent!.length) return [node, left];
        left -= node.textContent!.length;
      }
      return [block, 0];
    };
    const a = point(selection.start, selection.startBlock),
      b = point(selection.end, selection.endBlock);
    range.setStart(...a);
    range.setEnd(...b);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };
  const toolbar = () => {
    for (const key of ["undo", "redo"])
      w5q<HTMLButtonElement>(root, `[data-w5-rich-command="${key}"]`).disabled =
        key === "undo" ? at === 0 : at >= history.length - 1;
    let offset = 0;
    const selected = doc
      .flatMap((b) => b.runs)
      .filter((r) => {
        const start = offset;
        offset += r.text.length;
        return offset > saved.start && start < saved.end;
      });
    for (const key of ["bold", "italic"] as const)
      w5q(root, `[data-w5-rich-command="${key}"]`).setAttribute(
        "aria-pressed",
        String(selected.length > 0 && selected.every((r) => r[key])),
      );
    w5q(root, '[data-w5-rich-command="list"]').setAttribute(
      "aria-pressed",
      String(doc[saved.startBlock || 0]?.kind === "li"),
    );
  };
  const render = () => {
    editor.replaceChildren();
    let list: HTMLUListElement | null = null;
    doc.forEach((block, i) => {
      if (block.kind === "li" && !list) {
        list = document.createElement("ul");
        editor.append(list);
      }
      if (block.kind === "p") list = null;
      const el = document.createElement(block.kind);
      el.dataset.rteBlock = String(i);
      for (const run of block.runs) {
        let leaf: Node = document.createTextNode(run.text);
        for (const [key, tag] of [
          ["bold", "strong"],
          ["italic", "em"],
        ] as const)
          if (run[key]) {
            const wrap = document.createElement(tag);
            wrap.append(leaf);
            leaf = wrap;
          }
        if (run.href && richSafeUrl(run.href)) {
          const a = document.createElement("a");
          a.href = run.href;
          a.rel = "noopener noreferrer";
          a.append(leaf);
          leaf = a;
        }
        el.append(leaf);
      }
      if (!el.childNodes.length) el.append(document.createElement("br"));
      (list || editor).append(el);
    });
    output.textContent = richHtml(doc);
    count.textContent = `${
      Array.from(
        doc
          .flatMap((block) => block.runs)
          .map((run) => run.text)
          .join(""),
      ).length
    }자`;
    toolbar();
  };
  const commit = (next: RichDoc, message: string, selection = saved) => {
    const serialized = JSON.stringify(next);
    if (serialized !== JSON.stringify(doc)) {
      history = history.slice(0, at + 1);
      history.push(clone(next));
      if (history.length > 80) history.shift();
      at = history.length - 1;
    }
    doc = clone(next);
    saved = selection;
    render();
    restore(selection);
    status.textContent = message;
    c.state(
      doc.every((b) => !b.runs.some((r) => r.text)) ? "empty" : "editing",
    );
  };
  const preset = (key: string) => {
    doc = key === "empty" ? [{ kind: "p", runs: [] }] : richBase();
    saved = { start: 0, end: 4, startBlock: 0, endBlock: 0 };
    if (key === "selection") doc = richFormat(doc, saved, "bold");
    if (key === "list") doc = doc.map((b) => ({ ...b, kind: "li" }));
    if (key === "linked")
      doc = richFormat(doc, saved, "href", "https://example.com/guide");
    history = [clone(doc)];
    at = 0;
    form.hidden = true;
    url.removeAttribute("aria-invalid");
    w5q(root, '[data-w5-rich-command="link"]').setAttribute(
      "aria-expanded",
      "false",
    );
    error.textContent = "";
    render();
    status.textContent =
      key === "empty"
        ? "본문을 입력하세요."
        : "문장을 선택해 서식을 적용하세요.";
    if (!preview && key === "selection") restore();
  };
  const changeHistory = (delta: number) => {
    const next = at + delta;
    if (next < 0 || next >= history.length) return;
    at = next;
    doc = clone(history[at]);
    saved = { start: 0, end: 0, startBlock: 0, endBlock: 0 };
    form.hidden = true;
    render();
    restore();
    status.textContent =
      delta < 0
        ? "이전 편집으로 되돌렸어요."
        : "되돌린 편집을 다시 적용했어요.";
    c.state("editing");
  };
  const command = (key: string) => {
    if (composing) return;
    if (key === "undo" || key === "redo") {
      changeHistory(key === "undo" ? -1 : 1);
      return;
    }
    if (key === "list") {
      const start = saved.startBlock || 0,
        end = saved.endBlock ?? start;
      const off = doc.slice(start, end + 1).every((b) => b.kind === "li");
      commit(
        doc.map((b, i) =>
          i >= start && i <= end ? { ...b, kind: off ? "p" : "li" } : b,
        ),
        "목록 서식을 변경했어요.",
      );
      c.state(off ? "editing" : "list");
      return;
    }
    if (saved.start === saved.end) {
      status.textContent = "먼저 서식을 적용할 문장을 선택하세요.";
      restore();
      return;
    }
    if (key === "link") {
      form.hidden = false;
      error.textContent = "";
      w5q(root, '[data-w5-rich-command="link"]').setAttribute(
        "aria-expanded",
        "true",
      );
      url.value = "https://example.com/guide";
      url.focus();
      return;
    }
    commit(
      richFormat(doc, saved, key as "bold" | "italic"),
      "선택한 문장의 서식을 변경했어요.",
    );
    c.state("selection");
  };
  const input = () => {
    if (composing) return;
    capture();
    commit(richRead(editor), "편집 내용이 예제에 반영됐어요.");
  };
  const insert = (text: string, paragraph = false) => {
    capture();
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    const r = selection.getRangeAt(0);
    if (!editor.contains(r.commonAncestorContainer)) return;
    if (paragraph) {
      const next = richParagraph(doc, saved);
      commit(next.doc, "새 문단을 추가했어요.", next.selection);
    } else {
      r.deleteContents();
      const node = document.createTextNode(text);
      r.insertNode(node);
      r.setStartAfter(node);
      r.collapse(true);
      selection.removeAllRanges();
      selection.addRange(r);
      input();
    }
  };
  c = createScenarioController(
    root,
    {
      default: () => preset("editing"),
      editing: () => preset("editing"),
      selection: () => preset("selection"),
      list: () => preset("list"),
      linked: () => preset("linked"),
      empty: () => preset("empty"),
    },
    preview,
  );
  root
    .querySelectorAll<HTMLElement>("[data-w5-rich-command]")
    .forEach((button) => {
      c.on(button, "pointerdown", (e: PointerEvent) => {
        if (e.pointerType === "mouse") {
          capture();
          e.preventDefault();
        }
      });
      c.on(button, "click", () => command(button.dataset.w5RichCommand!));
    });
  c.on(document, "selectionchange", () => {
    capture();
    toolbar();
  });
  c.on(editor, "input", input);
  c.on(editor, "compositionstart", () => (composing = true));
  c.on(editor, "compositionend", () => {
    composing = false;
    input();
  });
  c.on(editor, "beforeinput", (e: InputEvent) => {
    if (composing || e.isComposing) return;
    if (["insertParagraph", "insertLineBreak"].includes(e.inputType)) {
      e.preventDefault();
      insert("\n", e.inputType === "insertParagraph");
    }
    if (e.inputType === "historyUndo" || e.inputType === "historyRedo") {
      e.preventDefault();
      changeHistory(e.inputType === "historyUndo" ? -1 : 1);
    }
    if (e.inputType === "formatBold" || e.inputType === "formatItalic") {
      e.preventDefault();
      capture();
      command(e.inputType === "formatBold" ? "bold" : "italic");
    }
  });
  c.on(editor, "keydown", (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || composing) return;
    const key = e.key.toLowerCase();
    if (["b", "i", "k", "z", "y"].includes(key)) {
      e.preventDefault();
      capture();
      if (key === "z" || key === "y")
        changeHistory(key === "y" || e.shiftKey ? 1 : -1);
      else command(key === "b" ? "bold" : key === "i" ? "italic" : "link");
    }
  });
  c.on(editor, "paste", (e: ClipboardEvent) => {
    e.preventDefault();
    insert(e.clipboardData?.getData("text/plain") || "");
  });
  c.on(editor, "drop", (e: DragEvent) => {
    e.preventDefault();
    insert(e.dataTransfer?.getData("text/plain") || "");
  });
  c.on(editor, "click", (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) {
      e.preventDefault();
      status.textContent =
        "편집 중에는 링크로 이동하지 않습니다. 정리된 HTML에서 주소를 확인하세요.";
    }
  });
  c.on(form, "submit", (e: SubmitEvent) => {
    e.preventDefault();
    const href = richSafeUrl(url.value);
    if (!href) {
      error.textContent =
        "http 또는 https로 시작하는 안전한 주소를 입력하세요.";
      url.setAttribute("aria-invalid", "true");
      return;
    }
    url.removeAttribute("aria-invalid");
    form.hidden = true;
    error.textContent = "";
    w5q(root, '[data-w5-rich-command="link"]').setAttribute(
      "aria-expanded",
      "false",
    );
    commit(
      richFormat(doc, saved, "href", href),
      "선택한 문장에 링크를 적용했어요.",
    );
    c.state("linked");
  });
  c.on(w5q(root, "[data-w5-rich-link-cancel]"), "click", () => {
    form.hidden = true;
    w5q(root, '[data-w5-rich-command="link"]').setAttribute(
      "aria-expanded",
      "false",
    );
    restore();
  });
  c.on(form, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      form.hidden = true;
      restore();
    }
  });
  c.on(w5q(root, "[data-w5-rich-reset]"), "click", () =>
    c.set("editing", true),
  );
  c.set("default");
  c.ready();
  return c;
}
export function attachWave5SocialLogin(root: HTMLElement, preview = false) {
  const start = w5q<HTMLButtonElement>(root, "[data-w5-social-start]"),
    cancel = w5q(root, "[data-w5-social-cancel]"),
    reset = w5q(root, "[data-w5-social-reset]"),
    response = w5q(root, "[data-w5-social-response]"),
    result = w5q<HTMLSelectElement>(root, "[data-w5-social-result]"),
    status = w5q(root, "[data-w5-social-status]");
  let c: W5Controller;
  const paint = (key: string) => {
    const pending = key === "authorizing",
      connected = key === "connected";
    start.disabled = pending || connected;
    cancel.hidden = !pending;
    reset.hidden = !connected;
    response.hidden = connected;
    result.disabled = pending;
    root.setAttribute("aria-busy", String(pending));
    status.dataset.state = key;
    status.textContent =
      key === "authorizing"
        ? "Google 응답을 기다리는 중입니다. (예제)"
        : connected
          ? "예제 연결을 완료했어요. 실제 로그인 세션은 변경하지 않았습니다."
          : key === "cancelled"
            ? "로그인을 취소했어요. 원하면 다시 시작할 수 있어요."
            : key === "failed"
              ? "연결하지 못했어요. 예제 응답을 바꾸고 다시 시도하세요."
              : "로그인 버튼을 눌러 흐름을 체험하세요.";
    if (!preview && !pending && key !== "idle")
      (connected ? reset : start).focus();
  };
  const authorize = () => {
    c.cancel();
    paint("authorizing");
    c.state("authorizing");
    const outcome = result.value;
    c.later(() => {
      paint(outcome);
      c.state(outcome);
    }, 900);
  };
  c = createScenarioController(
    root,
    {
      default: () => paint("idle"),
      idle: () => paint("idle"),
      authorizing: authorize,
      connected: () => paint("connected"),
      cancelled: () => paint("cancelled"),
      failed: () => paint("failed"),
    },
    preview,
  );
  c.on(start, "click", authorize);
  c.on(cancel, "click", () => {
    c.cancel();
    paint("cancelled");
    c.state("cancelled");
  });
  c.on(reset, "click", () => c.set("idle", true));
  c.set("default");
  c.ready();
  return c;
}
