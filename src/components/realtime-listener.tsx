"use client";

import { useEffect, useState } from "react";

type StockUpdate = {
  productId: string;
  stock: number;
  at: string;
};

export function RealtimeListener() {
  const [lastStock, setLastStock] = useState<StockUpdate | null>(null);

  useEffect(() => {
    const source = new EventSource("/api/realtime/stream?type=stock");
    source.addEventListener("update", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as StockUpdate;
      setLastStock(payload);
    });

    return () => source.close();
  }, []);

  if (!lastStock) {
    return null;
  }

  return (
    <p className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs text-emerald-700">
      Live stock update: Product {lastStock.productId.slice(-5)} now has {lastStock.stock} units
    </p>
  );
}
