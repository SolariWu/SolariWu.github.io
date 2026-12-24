/**
 * Plays an animation only while someone can see it: calls `tick` every `everyMs` milliseconds.
 * When the element leaves the screen, or the visitor turns on "reduce motion", it stops and calls
 * `rest`, which shows the finished state.
 */
export function playWhileVisible(element: Element, everyMs: number, tick: () => void, rest = () => {}): void {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer: number | undefined;

  function update() {
    const play = visible && !reduceMotion.matches;
    if (play && timer === undefined) {
      timer = window.setInterval(tick, everyMs);
    } else if (!play && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
      rest();
    }
  }

  reduceMotion.addEventListener('change', update);
  new IntersectionObserver((changes) => {
    visible = changes.at(-1)!.isIntersecting;
    update();
  }).observe(element);
}
