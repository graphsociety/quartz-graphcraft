/* eslint-disable no-restricted-syntax -- listeners are on elements removed with their dialog */
// Reorder rows in place so focus and pointer capture survive movement.
export function wireInquiryDrag(
  list: HTMLUListElement,
  scroller: HTMLElement,
  commit: (group: string, ids: string[], id: string, offset: number) => void,
  reset: () => void,
) {
  let drag:
    | {
        pointer: number;
        row: HTMLElement;
        group: string;
        start: number;
        y: number;
        grab: number;
        started: boolean;
      }
    | undefined;
  let frame = 0;
  let suppressClick = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const dialog = scroller.closest("dialog");
  dialog?.addEventListener(
    "pointerdown",
    () => {
      suppressClick = false;
    },
    true,
  );
  // A release can become a click on the dialog itself after the row is redrawn.
  dialog?.addEventListener(
    "click",
    (event) => {
      if (!suppressClick || event.detail === 0) return;
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
  const siblings = (group: string) =>
    Array.from(list.children).filter(
      (row): row is HTMLElement => row instanceof HTMLElement && row.dataset.orderGroup === group,
    );

  const update = () => {
    if (!drag?.started) return;
    const { row, group, y, grab } = drag;
    const viewport = scroller.getBoundingClientRect();
    const edge = 36;
    if (y < viewport.top + edge) scroller.scrollTop -= Math.min(14, (viewport.top + edge - y) / 3);
    else if (y > viewport.bottom - edge)
      scroller.scrollTop += Math.min(14, (y - viewport.bottom + edge) / 3);

    const peers = siblings(group);
    const top = list.getBoundingClientRect().top;
    const leadingEdge = y - grab;
    const center = leadingEdge + row.offsetHeight / 2;
    const others = peers.filter((peer) => peer !== row);
    const before =
      others.find((peer) => center < top + peer.offsetTop + peer.offsetHeight / 2) ??
      others.at(-1)?.nextElementSibling ??
      null;

    if (before !== row && before !== row.nextElementSibling && others.length) {
      const positions = others.map((peer) => peer.getBoundingClientRect().top);
      list.insertBefore(row, before);
      if (!motion.matches)
        others.forEach((peer, i) => {
          peer.getAnimations().forEach((animation) => animation.cancel());
          const dy = positions[i] - peer.getBoundingClientRect().top;
          if (Math.abs(dy) > 1)
            peer.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], {
              duration: 200,
              easing: "cubic-bezier(.2,.75,.25,1)",
            });
        });
    }
    row.style.translate = `0 ${leadingEdge - top - row.offsetTop}px`;
    frame = requestAnimationFrame(update);
  };

  const finish = (cancel: boolean) => {
    if (!drag) return false;
    const { pointer, row, group, started } = drag;
    const offset =
      row.getBoundingClientRect().top - list.getBoundingClientRect().top - row.offsetTop;
    drag = undefined;
    cancelAnimationFrame(frame);
    if (list.hasPointerCapture(pointer)) list.releasePointerCapture(pointer);
    if (started) {
      suppressClick = !cancel;
      list.classList.remove("dragging");
      row.classList.remove("lifted");
      row.style.translate = "";
      if (cancel) reset();
      else
        commit(
          group,
          siblings(group).map((peer) => peer.dataset.inquiryRow!),
          row.dataset.inquiryRow!,
          offset,
        );
    }
    return started;
  };

  list.addEventListener("pointerdown", (event) => {
    const handle = (event.target as Element).closest<HTMLButtonElement>("[data-inquiry-grip]");
    const row = handle?.closest<HTMLElement>("[data-inquiry-row]");
    if (!row?.dataset.orderGroup || !event.isPrimary || event.button !== 0 || drag) return;
    drag = {
      pointer: event.pointerId,
      row,
      group: row.dataset.orderGroup,
      start: event.clientY,
      y: event.clientY,
      grab: event.clientY - row.getBoundingClientRect().top,
      started: false,
    };
    list.setPointerCapture(event.pointerId);
  });
  list.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.y = event.clientY;
    if (drag.started || Math.abs(drag.y - drag.start) < 4) return;
    drag.started = true;
    list.classList.add("dragging");
    drag.row.classList.add("lifted");
    update();
  });
  list.addEventListener("pointerup", (event) => {
    if (drag?.pointer !== event.pointerId) return;
    drag.y = event.clientY;
    cancelAnimationFrame(frame);
    update();
    finish(false);
  });
  list.addEventListener("pointercancel", (event) => {
    if (drag?.pointer === event.pointerId) finish(true);
  });
  list.addEventListener("lostpointercapture", (event) => {
    if (drag?.pointer === event.pointerId) finish(true);
  });

  return {
    get active() {
      return !!drag;
    },
    cancel: () => finish(true),
  };
}
