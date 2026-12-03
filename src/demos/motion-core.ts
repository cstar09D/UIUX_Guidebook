/** Shared elapsed-time clock: pause offscreen/hidden; never own the preview timeline. */
export function motionEase(p: number) {
  const n = Math.max(0, Math.min(1, p));
  return n < 0.5 ? 2 * n * n : 1 - (-2 * n + 2) ** 2 / 2;
}
export function createMotionClock(
  root: HTMLElement,
  preview: boolean,
  paint: (time: number, playing: boolean) => void,
) {
  let position = 0,
    limit = 0,
    running = false,
    frame = 0,
    last = 0,
    visible = true,
    destroyed = false;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () =>
    root.dataset.reduced === "true" ||
    media.matches ||
    !!root.querySelector<HTMLInputElement>("[data-w6-reduced]")?.checked;
  const stopFrame = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
  const tick = (now: number) => {
    frame = 0;
    if (!running || !visible || document.hidden || destroyed) return;
    if (last) position = Math.min(limit, position + now - last);
    last = now;
    if (position >= limit) running = false;
    paint(position, running);
    schedule();
  };
  const schedule = () => {
    if (!preview && running && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(tick);
  };
  const visibility = () => {
    stopFrame();
    schedule();
  };
  const reduce = () => {
    if (reduced()) {
      position = limit;
      running = false;
      stopFrame();
      paint(position, false);
    }
  };
  const observer = !preview
    ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        visibility();
      })
    : null;
  observer?.observe(root);
  if (!preview) {
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", reduce);
    root.querySelector("[data-w6-reduced]")?.addEventListener("change", reduce);
  }
  return {
    reduced,
    get time() {
      return position;
    },
    get running() {
      return running;
    },
    run(from: number, to: number) {
      stopFrame();
      position = from;
      limit = to;
      running = !reduced() && from < to;
      if (!running) position = to;
      paint(position, running);
      schedule();
    },
    pause() {
      running = false;
      stopFrame();
      paint(position, false);
    },
    seek(time: number, playing = false) {
      position = time;
      paint(time, playing);
    },
    destroy() {
      destroyed = true;
      stopFrame();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", reduce);
      root
        .querySelector("[data-w6-reduced]")
        ?.removeEventListener("change", reduce);
    },
  };
}
