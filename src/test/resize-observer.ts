const observers = new Map<Element, ResizeObserverCallback>();

class ResizeObserverStub implements ResizeObserver {
  private observed = new Set<Element>();

  constructor(private callback: ResizeObserverCallback) {}

  observe(target: Element) {
    this.observed.add(target);
    observers.set(target, this.callback);
  }

  unobserve(target: Element) {
    this.observed.delete(target);
    observers.delete(target);
  }

  disconnect() {
    for (const target of this.observed) observers.delete(target);
    this.observed.clear();
  }
}

export function installResizeObserver() {
  observers.clear();
  window.ResizeObserver = ResizeObserverStub;
}

export function paintHeight(target: Element, height: number) {
  const entry = { target, contentRect: { height } } as ResizeObserverEntry;
  const observer = new ResizeObserverStub(() => undefined);

  observers.get(target)?.([entry], observer);
}

export function isObserved(target: Element) {
  return observers.has(target);
}
