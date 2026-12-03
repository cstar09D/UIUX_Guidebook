"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
export const demoViewport = {
  desktop: { width: 1024, height: 720 },
  mobile: { width: 360, height: 760 },
} as const;
/** Browser resizing changes only scale; device selection changes the iframe viewport. */
export default function DemoViewport({
  mobile = false,
  fitContent = true,
  fitHeight = false,
  preserveNativeInStacked = false,
  viewportAttached = false,
  children,
}: {
  mobile?: boolean;
  fitContent?: boolean;
  fitHeight?: boolean;
  preserveNativeInStacked?: boolean;
  viewportAttached?: boolean;
  children: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState<{
    width: number;
    height: number;
    native: boolean;
  } | null>(null);
  const [bounds, setBounds] = useState<{
    viewport: number;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      const frame = host.current?.querySelector("iframe");
      const data = event.data;
      if (
        !frame ||
        event.source !== frame.contentWindow ||
        data?.type !== "demo:bounds"
      )
        return;
      if (
        ![data.viewport, data.x, data.y, data.width, data.height].every(
          Number.isFinite,
        ) ||
        data.width <= 0 ||
        data.height <= 0 ||
        data.x < 0 ||
        data.y < 0
      )
        return;
      setBounds(data);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  const size = mobile
    ? demoViewport.mobile
    : viewportAttached
      ? {
          width: Math.max(768, Math.floor(available?.width || 1024)),
          height: Math.max(320, Math.floor(available?.height || 560)),
        }
      : demoViewport.desktop;
  const content =
    !mobile &&
    !viewportAttached &&
    fitContent &&
    bounds?.viewport === size.width
      ? bounds
      : { x: 0, y: 0, ...size };
  const frameSize = {
    width: content.width + (mobile ? 20 : 0),
    height: content.height + (mobile ? 48 : 0),
  };
  const maxScale = 1;
  const scale =
    available === null || available.native
      ? maxScale
      : Math.min(
          maxScale,
          Math.max(1, available.width) / frameSize.width,
          mobile || fitHeight || viewportAttached
            ? available.height / frameSize.height
            : Infinity,
        );
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const panel = node.closest<HTMLElement>(".term-modal .experience-panel");
    const body = node.closest<HTMLElement>(".detail-body");
    const stage = node.closest<HTMLElement>(".demo-viewport-stage");
    const stacked = matchMedia("(min-width:761px) and (max-width:1599px)");
    const measure = () => {
      let height = Infinity;
      if (panel && body && stage) {
        const style = getComputedStyle(stage);
        const otherContent =
          panel.getBoundingClientRect().height -
          stage.getBoundingClientRect().height;
        const limit =
          getComputedStyle(panel).display === "flex"
            ? panel.clientHeight
            : body.clientHeight;
        height = Math.max(
          1,
          limit -
            otherContent -
            parseFloat(style.paddingTop) -
            parseFloat(style.paddingBottom),
        );
      }
      if ((fitHeight || viewportAttached) && stage) {
        const stageStyle = getComputedStyle(stage);
        const stageHeight =
          stage.clientHeight -
          parseFloat(stageStyle.paddingTop) -
          parseFloat(stageStyle.paddingBottom);
        height = viewportAttached
          ? Math.max(1, stageHeight)
          : Math.min(height, stageHeight);
      }
      if (viewportAttached && stage) {
        stage.scrollLeft = 0;
        stage.scrollTop = 0;
      }
      setAvailable({
        width: node.clientWidth,
        height,
        native:
          !mobile &&
          !viewportAttached &&
          preserveNativeInStacked &&
          stacked.matches,
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (panel) observer.observe(panel);
    if (body) observer.observe(body);
    stacked.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      stacked.removeEventListener("change", measure);
    };
  }, [fitHeight, mobile, preserveNativeInStacked, viewportAttached]);
  return (
    <div
      className={`experience-stage demo-viewport-stage ${mobile ? "mobile-width" : ""}`}
      data-device={mobile ? "mobile" : "desktop"}
      data-viewport-attached={viewportAttached}
      data-sizing={
        viewportAttached
          ? "viewport"
          : mobile || (fitHeight && !preserveNativeInStacked)
            ? "fitted"
            : "native"
      }
      style={{ "--demo-native-width": `${frameSize.width}px` } as CSSProperties}
    >
      <div ref={host} className="demo-viewport-fit">
        <div
          className="demo-viewport-size"
          style={{
            width: frameSize.width * scale,
            height: frameSize.height * scale,
          }}
        >
          <div
            className={`demo-device-frame ${mobile ? "is-phone" : ""}`}
            data-scale={scale}
            style={{
              width: frameSize.width,
              height: frameSize.height,
              transform: `scale(${scale})`,
            }}
          >
            <div
              className="stage-inner demo-viewport-canvas"
              style={{
                width: size.width,
                height: size.height,
                transform: `translate(${-content.x}px, ${-content.y}px)`,
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
