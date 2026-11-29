"use client";
import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, X, Eye } from "lucide-react";
import { simulationRegistry } from "@/demos/registry";
import sources from "@/generated/sources.json";
import type { AdminState } from "@/lib/content";
import {
  starterSimulation,
  validateHtmlSimulation,
  type HtmlSimulation,
} from "@/lib/html-simulation";
import { adminRequest } from "./ContentEditor";
import HtmlSimulationFrame from "./HtmlSimulationFrame";
export default function SimulationManager({
  state,
  onChanged,
}: {
  state: AdminState;
  onChanged: () => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<HtmlSimulation | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const library = state.simulations || [];
  const builtins = simulationRegistry.map(
    (d) =>
      ({
        id: d.id,
        name: d.name,
        description: d.description,
        html: sources[d.id].html,
        duration: Math.max(3000, Math.min(30000, d.duration)),
        steps: [],
        revision: 0,
      }) as HtmlSimulation,
  );
  const rows = [
    ...builtins.filter((d) => !library.some((s) => s.id === d.id)),
    ...library,
  ].filter(
    (d) =>
      !d.deleted &&
      `${d.id} ${d.name} ${d.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const remove = async (d: HtmlSimulation) => {
    setBusy(true);
    setError("");
    try {
      await adminRequest(
        "/api/simulations",
        { id: d.id, revision: d.revision },
        "DELETE",
      );
      await onChanged();
      setDeleting(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="studio-page-intro simulation-manager-heading">
        <div>
          <h2>시뮬레이션 관리</h2>
          <p>
            HTML·CSS·JavaScript로 UI를 만들고 용어에 연결하세요. 목록에서는 같은
            화면을 자동 시연합니다.
          </p>
        </div>
        <button
          className="studio-primary"
          onClick={() =>
            setEditing({
              id: "custom-" + crypto.randomUUID(),
              name: "새 시뮬레이션",
              description: "",
              html: starterSimulation,
              duration: 8000,
              steps: [],
              revision: 0,
            })
          }
        >
          <Plus size={16} />
          시뮬레이션 등록
        </button>
      </div>
      <label className="studio-field">
        <span>시뮬레이션 검색</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="이름 또는 ID로 검색"
        />
      </label>
      {error && (
        <p className="studio-error" role="alert">
          {error}
        </p>
      )}
      <div className="studio-registry-grid">
        {rows.map((d) => (
          <section key={d.id} className="studio-panel">
            <span className="studio-eyebrow">{d.id}</span>
            <h3>{d.name}</h3>
            <p>{d.description}</p>
            <p>
              {library.some((s) => s.id === d.id) ? "HTML 편집본" : "기본 제공"}{" "}
              · 연결 용어{" "}
              {
                state.terms.filter((t) => (t.simulationId || t.demoId) === d.id)
                  .length
              }
              개 · {(d.duration / 1000).toFixed(1)}초
            </p>
            <div className="studio-row-actions">
              <button
                className="studio-secondary"
                onClick={() => setEditing(d)}
              >
                <Pencil size={15} />
                편집·미리보기
              </button>
              <button
                className="studio-secondary"
                disabled={busy}
                onClick={() => setDeleting(d.id)}
              >
                <Trash2 size={15} />
                삭제
              </button>
            </div>
            {deleting === d.id && (
              <div className="simulation-delete-confirm">
                <p>
                  이 시뮬레이션을 삭제할까요? 연결된 용어가 있으면 삭제되지
                  않습니다.
                </p>
                <button
                  disabled={busy}
                  className="studio-danger"
                  onClick={() => remove(d)}
                >
                  삭제하기
                </button>
                <button
                  disabled={busy}
                  className="studio-secondary"
                  onClick={() => setDeleting(null)}
                >
                  취소
                </button>
              </div>
            )}
          </section>
        ))}
      </div>
      {!rows.length && <p>조건에 맞는 시뮬레이션이 없습니다.</p>}
      {editing && (
        <SimulationEditor
          key={editing.id}
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            await onChanged();
            setEditing(null);
          }}
        />
      )}
    </>
  );
}
function SimulationEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: HtmlSimulation;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(initial);
  const [steps, setSteps] = useState(JSON.stringify(initial.steps, null, 2));
  const [preview, setPreview] = useState(initial);
  const [mobile, setMobile] = useState(false);
  const [mode, setMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [discard, setDiscard] = useState(false);
  const dirty =
    JSON.stringify(value) !== JSON.stringify(initial) ||
    steps !== JSON.stringify(initial.steps, null, 2);
  useEffect(() => {
    dialog.current?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  const close = () => {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  };
  useEffect(() => {
    const prevent = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);
  const read = () => {
    let parsed;
    try {
      parsed = JSON.parse(steps);
    } catch {
      throw Error("시연 단계 JSON 형식을 확인하세요.");
    }
    return validateHtmlSimulation({ ...value, steps: parsed });
  };
  const show = () => {
    try {
      setPreview(read());
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await adminRequest("/api/simulations", read());
      await onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <dialog
      ref={dialog}
      className="simulation-editor-dialog"
      aria-labelledby="simulation-editor-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <div>
          <h2 id="simulation-editor-title">시뮬레이션 편집</h2>
          <p>{value.id}</p>
        </div>
        <button
          className="admin-icon"
          aria-label="시뮬레이션 편집 닫기"
          onClick={close}
        >
          <X size={20} />
        </button>
      </header>
      <div className="simulation-editor-body">
        <section>
          <label className="studio-field">
            <span>이름</span>
            <input
              value={value.name}
              maxLength={150}
              onChange={(e) => setValue({ ...value, name: e.target.value })}
            />
          </label>
          <label className="studio-field">
            <span>설명</span>
            <textarea
              value={value.description}
              maxLength={1000}
              onChange={(e) =>
                setValue({ ...value, description: e.target.value })
              }
            />
          </label>
          <label className="studio-field">
            <span>상세 체험 HTML·CSS·JavaScript</span>
            <small>
              HTML과 &lt;style&gt;, &lt;script&gt;를 함께 입력하세요. 외부
              라이브러리·이미지 URL 대신 코드를 포함하고 이미지는 data URL을
              사용하세요. 저장 후 용어의 시뮬레이션에서 선택할 수 있습니다.
            </small>
            <textarea
              aria-label="상세 체험 HTML 코드"
              className="simulation-html-editor"
              spellCheck={false}
              value={value.html}
              maxLength={300000}
              onChange={(e) => setValue({ ...value, html: e.target.value })}
            />
          </label>
          <label className="studio-field">
            <span>자동 시연 반복 주기 (초)</span>
            <input
              type="number"
              min={3}
              max={30}
              value={value.duration / 1000}
              onChange={(e) =>
                setValue({ ...value, duration: Number(e.target.value) * 1000 })
              }
            />
          </label>
          <details>
            <summary>자동 시연 순서 보정</summary>
            <p>
              비워두면 입력·선택·버튼을 자동 조작합니다. 특정 순서가 필요하면
              CSS 선택자로 지정하세요. 예: [
              {`{"selector":"#save","action":"click"}`}]. 입력은 action을
              input으로, value를 입력할 값으로 지정합니다. 최대 20단계이며 1.4초
              간격으로 실행합니다.
            </p>
            <label className="studio-field">
              <span>시연 단계 JSON</span>
              <textarea
                spellCheck={false}
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
              />
            </label>
          </details>
        </section>
        <section>
          <div className="studio-row-actions">
            <button className="studio-secondary" onClick={show}>
              <Eye size={15} />
              코드 미리보기 갱신
            </button>
            <button
              className="studio-secondary"
              aria-pressed={!mobile}
              onClick={() => setMobile(false)}
            >
              PC
            </button>
            <button
              className="studio-secondary"
              aria-pressed={mobile}
              onClick={() => setMobile(true)}
            >
              모바일
            </button>
            <button
              className="studio-secondary"
              aria-pressed={mode}
              onClick={() => setMode(!mode)}
            >
              {mode ? "직접 체험으로 전환" : "자동 시연으로 전환"}
            </button>
          </div>
          <div
            className={`simulation-code-preview ${mobile ? "is-mobile" : ""}`}
          >
            <HtmlSimulationFrame
              key={`${preview.html}-${mode}`}
              simulation={preview}
              preview={mode}
            />
          </div>
          <p>
            저장해도 기존 공개 화면은 유지됩니다. 연결된 용어를 게시하면 이
            코드가 반영됩니다. 자동 시연은 주기마다 처음부터 반복합니다.
          </p>
        </section>
      </div>
      {error && (
        <p className="studio-error" role="alert">
          {error}
        </p>
      )}
      {discard && (
        <div className="studio-error">
          <p>저장하지 않은 내용을 닫을까요?</p>
          <button className="studio-secondary" onClick={onClose}>
            저장하지 않고 닫기
          </button>
          <button
            className="studio-secondary"
            onClick={() => setDiscard(false)}
          >
            계속 편집
          </button>
        </div>
      )}
      <footer>
        <button className="studio-secondary" disabled={busy} onClick={close}>
          닫기
        </button>
        <button className="studio-primary" disabled={busy} onClick={save}>
          {busy ? "저장 중…" : "시뮬레이션 저장"}
        </button>
      </footer>
    </dialog>
  );
}
