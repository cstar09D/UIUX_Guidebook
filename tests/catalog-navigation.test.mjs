import test from "node:test";
import assert from "node:assert/strict";
import { createCatalogNavigation } from "../src/lib/catalog-navigation.mjs";

function setup(
  url = "https://example.test/?category=all",
  initialState = null,
) {
  const entries = [{ url, state: initialState }];
  const listeners = new Set();
  const pending = [];
  let index = 0,
    backCalls = 0;
  const browser = {
    location: {
      get href() {
        return entries[index].url;
      },
    },
    history: {
      get state() {
        return entries[index].state;
      },
      get length() {
        return entries.length;
      },
      pushState(state, _, url) {
        entries.splice(index + 1);
        entries.push({ state, url: String(url) });
        index++;
      },
      replaceState(state, _, url) {
        entries[index] = { state, url: String(url) };
      },
      back() {
        backCalls++;
        pending.push(() => {
          if (index > 0) {
            index--;
            listeners.forEach((fn) => fn());
          }
        });
      },
    },
    addEventListener(_, fn) {
      listeners.add(fn);
    },
    removeEventListener(_, fn) {
      listeners.delete(fn);
    },
  };
  const changes = [];
  let closed = 0;
  const navigation = createCatalogNavigation(
    browser,
    (id) => changes.push(id),
    () => closed++,
  );
  navigation.sync();
  return {
    navigation,
    browser,
    entries,
    changes,
    pending,
    flush() {
      while (pending.length) pending.shift()();
    },
    forward() {
      if (index < entries.length - 1) {
        index++;
        listeners.forEach((fn) => fn());
      }
    },
    get closed() {
      return closed;
    },
    get backCalls() {
      return backCalls;
    },
  };
}

test("닫기 중 새 상세를 열면 늦은 popstate 뒤 새 항목 하나만 연다", () => {
  const s = setup();
  s.navigation.open("first");
  s.navigation.close();
  s.navigation.open("second");
  assert.equal(s.changes.at(-1), null);
  s.flush();
  assert.equal(s.changes.at(-1), "second");
  assert.equal(
    new URL(s.browser.location.href).searchParams.get("term"),
    "second",
  );
  assert.equal(s.closed, 0);
  s.navigation.close();
  s.flush();
  assert.equal(s.changes.at(-1), null);
  assert.equal(new URL(s.browser.location.href).searchParams.get("term"), null);
  assert.equal(s.closed, 1);
});

test("닫기 중 여러 선택은 마지막 항목을 열고 중복 닫기는 뒤로 가기 한 번만 실행한다", () => {
  const s = setup();
  s.navigation.open("first");
  s.navigation.close();
  s.navigation.close();
  s.navigation.open("second");
  s.navigation.open("third");
  assert.equal(s.backCalls, 1);
  s.flush();
  assert.equal(s.changes.at(-1), "third");
});

test("관련 항목과 중복 열기는 현재 상세 이력을 교체한다", () => {
  const s = setup();
  s.navigation.open("first");
  s.navigation.open("first");
  s.navigation.related("second");
  assert.equal(s.entries.length, 2);
  s.navigation.close();
  s.flush();
  assert.equal(s.changes.at(-1), null);
  s.forward();
  assert.equal(s.changes.at(-1), "second");
  s.browser.history.back();
  s.flush();
  assert.equal(s.changes.at(-1), null);
});

test("직접 링크와 관련 항목 닫기는 현재 경로·다른 쿼리·외부 history 상태를 보존한다", () => {
  const s = setup(
    "https://example.test/admin/preview?category=all&term=first",
    { custom: 7 },
  );
  s.navigation.related("second");
  s.navigation.close();
  assert.equal(s.backCalls, 0);
  assert.equal(
    s.browser.location.href,
    "https://example.test/admin/preview?category=all",
  );
  assert.deepEqual(s.browser.history.state, { custom: 7 });
});

test("이전 구현이 쌓은 모달 이력으로 돌아와도 명시적 닫기는 목록에 머문다", () => {
  const s = setup("https://example.test/?term=old");
  s.browser.history.pushState(
    { uiNotes: true, uiNotesBase: "https://example.test/" },
    "",
    "https://example.test/?term=current",
  );
  s.navigation.sync();
  s.navigation.close();
  s.flush();
  assert.equal(s.changes.at(-1), null);
  assert.equal(s.browser.location.href, "https://example.test/");
});

test("복원된 옛 uiNotes 플래그와 해제 후 popstate가 상세를 되살리지 않는다", () => {
  const s = setup("https://example.test/?term=first", {
    uiNotes: true,
    custom: 1,
  });
  s.navigation.close();
  assert.equal(s.backCalls, 0);
  assert.deepEqual(s.browser.history.state, { custom: 1 });
  s.navigation.open("second");
  s.navigation.close();
  s.navigation.destroy();
  const last = s.changes.length;
  s.flush();
  assert.equal(s.changes.length, last);
});


test("이력 응답이 멈추면 새 상세 클릭을 링크 이동으로 복구할 수 있다", (t) => {
  let now = 10000;
  t.mock.method(Date, "now", () => now);
  const s = setup();
  assert.equal(s.navigation.open("first"), true);
  s.navigation.close();
  now += 400;
  assert.equal(s.navigation.open("second"), true);
  now += 700;
  assert.equal(s.navigation.open("third"), false);
  assert.equal(s.changes.at(-1), null);
  s.navigation.destroy();
  s.flush();
  assert.equal(s.changes.at(-1), null);
});

test("해제된 컨트롤러는 링크 기본 이동을 막지 않는다", () => {
  const s = setup();
  s.navigation.destroy();
  assert.equal(s.navigation.open("first"), false);
});
