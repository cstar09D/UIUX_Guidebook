/** The same controller and initial tree power React, plain HTML and the thumbnail. */
export function createScenarioController(
  root: HTMLElement,
  presets: Record<string, () => void>,
  preview = false,
) {
  const removers: (() => void)[] = [],
    timers = new Set<ReturnType<typeof setTimeout>>();
  let current = "default",
    initialized = false,
    ready = false;
  const config = (
    window as unknown as { __DEMO__?: { id?: string; nonce?: string } }
  ).__DEMO__;
  const send = (type: string, state?: string) => {
    if (
      !preview &&
      ready &&
      config?.nonce &&
      config.id === root.dataset.expansion
    )
      parent.postMessage(
        { type, nonce: config.nonce, id: config.id, state },
        "*",
      );
  };
  const cancel = () => {
    timers.forEach(clearTimeout);
    timers.clear();
  };
  const controller = {
    on(
      target: EventTarget,
      type: string,
      handler: (event: any) => void,
      options?: AddEventListenerOptions,
    ) {
      if (preview) return;
      target.addEventListener(type, handler, options);
      removers.push(() => target.removeEventListener(type, handler, options));
    },
    later(fn: () => void, ms: number) {
      if (preview) return;
      const timer = setTimeout(() => {
        timers.delete(timer);
        fn();
      }, ms);
      timers.add(timer);
    },
    cancel,
    cleanup(fn: () => void) {
      removers.push(fn);
    },
    state(key: string) {
      if (Object.hasOwn(presets, key)) {
        current = key;
        send("demo:state", key);
      }
    },
    set(key: string, force = false) {
      if (!Object.hasOwn(presets, key)) return false;
      if (initialized && current === key && !force) return true;
      cancel();
      presets[key]();
      current = key;
      initialized = true;
      send("demo:state", key);
      return true;
    },
    ready() {
      ready = true;
      send("demo:ready");
    },
    destroy() {
      cancel();
      removers.forEach((fn) => fn());
    },
  };
  controller.on(window, "message", (event: MessageEvent) => {
    if (
      !config?.nonce ||
      config.id !== root.dataset.expansion ||
      event.source !== parent ||
      event.data?.nonce !== config.nonce ||
      event.data?.id !== config.id
    )
      return;
    if (event.data.command === "hello") send("demo:ready");
    if (
      event.data.command === "scenario" &&
      typeof event.data.value === "string"
    )
      controller.set(event.data.value);
  });
  return controller;
}
