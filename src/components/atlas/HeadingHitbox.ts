type Point = { x: number; y: number };
type Run = { range: Range; element: HTMLElement; word: string };

const splitWord = ".at-split-word,[data-at-enter-word]";

/** Use rendered text runs, not the heading's block box. Ranges are cached
 * until a SplitText/React DOM edit, but their rectangles are always live. */
export function createHeadingHitbox(root: HTMLElement, selector: string) {
  const cache = new WeakMap<HTMLElement, Run[]>();
  const measure = document.createElement("canvas").getContext("2d");
  const fontMetrics = new Map<string, [number, number]>();
  const changes = new MutationObserver((records) => {
    for (const { target } of records) {
      const element = target instanceof Element ? target : target.parentElement;
      const title = element?.closest<HTMLElement>(selector);
      if (title) cache.delete(title);
    }
  });
  changes.observe(root, { subtree: true, childList: true, characterData: true });
  const resetFonts = () => fontMetrics.clear();
  document.fonts.addEventListener("loadingdone", resetFonts);

  function runs(title: HTMLElement) {
    const previous = cache.get(title);
    if (previous) return previous;
    const list: Run[] = [];
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      if (!element || element.closest("script,style,svg,[hidden],.sr-only")) continue;
      const group = element.closest(splitWord);
      const wordGroup = group && title.contains(group) ? group.textContent?.trim() : "";
      for (const match of (node.textContent ?? "").matchAll(/\S+/gu)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        list.push({ range, element, word: wordGroup || match[0] });
      }
    }
    cache.set(title, list);
    return list;
  }

  function trim(style: CSSStyleDeclaration, word: string): [number, number] {
    if (!measure) return [0, 0];
    const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
    const key = font + "/" + word;
    const cached = fontMetrics.get(key);
    if (cached) return cached;
    measure.font = font;
    const m = measure.measureText(word);
    const height = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    // Use one vertical band for a split word, so unlike letter-specific
    // ink boxes there is no flicker between short and tall neighbouring letters.
    const bounds: [number, number] = height > 0 ? [
      Math.min(.38, Math.max(0, (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / height)),
      Math.min(.30, Math.max(0, (m.fontBoundingBoxDescent - m.actualBoundingBoxDescent) / height)),
    ] : [0, 0];
    if (fontMetrics.size > 384) fontMetrics.clear();
    fontMetrics.set(key, bounds);
    return bounds;
  }

  function visibleAt(point: Point, element: HTMLElement, title: HTMLElement) {
    for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
      const style = getComputedStyle(ancestor);
      if (style.visibility !== "visible" || Number(style.opacity) < .025) return false;
      // SplitText masks use hidden/clip overflow. Don't use the invisible
      // portion of a moving run, even when the same heading wins elementFromPoint.
      const xClip = style.overflowX !== "visible", yClip = style.overflowY !== "visible";
      if (xClip || yClip) {
        const r = ancestor.getBoundingClientRect();
        if (xClip && (point.x < r.left || point.x > r.right)) return false;
        if (yClip && (point.y < r.top || point.y > r.bottom)) return false;
      }
      if (ancestor === title) break;
    }
    return true;
  }

  return {
    hits(title: HTMLElement, point: Point) {
      for (const { range, element, word } of runs(title)) {
        for (const rect of range.getClientRects()) {
          // Subpixel join only: a real inter-word space is not a hit.
          if (rect.width < .15 || rect.height < 1 ||
              point.x < rect.left - .7 || point.x > rect.right + .7 ||
              point.y < rect.top || point.y > rect.bottom) continue;
          const [top, bottom] = trim(getComputedStyle(element), word);
          if (point.y < rect.top + top * rect.height - 1 ||
              point.y > rect.bottom - bottom * rect.height + 1) continue;
          if (visibleAt(point, element, title)) return true;
        }
      }
      return false;
    },
    dispose() { changes.disconnect(); document.fonts.removeEventListener("loadingdone", resetFonts); },
  };
}
