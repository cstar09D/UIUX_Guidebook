/** Serializes modal navigation with asynchronous browser history traversal. */
export function createCatalogNavigation(browser, onSelect, onClosed) {
  let active = null;
  let closing = false;
  let closingStartedAt = 0;
  let queued = null;
  let disposed = false;
  const { history } = browser;
  const urlFor = (id) => {
    const url = new URL(browser.location.href);
    if (id) url.searchParams.set("term", id);
    else url.searchParams.delete("term");
    return url;
  };
  const baseState = () => {
    const { uiNotes, uiNotesBase, ...rest } = history.state || {};
    return rest;
  };
  const select = (id) => {
    active = id;
    onSelect(id);
  };
  const write = (id, replace = false) => {
    history[replace ? "replaceState" : "pushState"](
      replace
        ? history.state
        : { ...baseState(), uiNotes: true, uiNotesBase: urlFor(null).href },
      "",
      urlFor(id),
    );
    select(id);
  };
  const finishClose = () => {
    closing = false;
    // An older modal entry is a list destination when explicitly closing.
    history.replaceState(baseState(), "", urlFor(null));
    const next = queued;
    queued = null;
    if (next) write(next);
    else {
      select(null);
      onClosed();
    }
  };
  const sync = () => {
    if (disposed) return;
    if (closing) {
      finishClose();
      return;
    }
    const id = new URL(browser.location.href).searchParams.get("term");
    const wasOpen = active !== null;
    select(id);
    if (!id && wasOpen) onClosed();
  };
  browser.addEventListener("popstate", sync);
  return {
    sync,
    open(id) {
      if (disposed) return false;
      // Some embedded browsers can fail to dispatch popstate after back().
      // Let the real link navigate rather than swallow clicks indefinitely.
      if (closing && Date.now() - closingStartedAt >= 1000) {
        queued = null;
        return false;
      }
      if (closing) queued = id;
      else write(id, active !== null);
      return true;
    },
    related(id) {
      if (disposed) return;
      if (closing) queued = id;
      else write(id, true);
    },
    close() {
      if (disposed || closing || active === null) return;
      closing = true;
      closingStartedAt = Date.now();
      select(null);
      if (
        history.state?.uiNotes === true &&
        history.state.uiNotesBase === urlFor(null).href &&
        history.length > 1
      ) {
        history.back();
      } else finishClose();
    },
    destroy() {
      disposed = true;
      queued = null;
      browser.removeEventListener("popstate", sync);
    },
  };
}
