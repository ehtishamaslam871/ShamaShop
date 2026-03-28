import { EventEmitter } from "events";

type EventType = "stock" | "order";

declare global {
  var shopEventBus: EventEmitter | undefined;
}

const bus = global.shopEventBus ?? new EventEmitter();
bus.setMaxListeners(100);

if (!global.shopEventBus) {
  global.shopEventBus = bus;
}

export function publishRealtime(type: EventType, payload: unknown) {
  bus.emit(type, payload);
}

export function subscribeRealtime(type: EventType, listener: (payload: unknown) => void) {
  bus.on(type, listener);
  return () => bus.off(type, listener);
}
