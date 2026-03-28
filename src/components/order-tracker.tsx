"use client";

import { useEffect, useMemo, useState } from "react";

type Event = {
  orderId: string;
  status: string;
  paymentStatus: string;
  at: string;
};

type Props = {
  orderId: string;
  initialStatus: string;
  initialPaymentStatus: string;
};

export function OrderTracker({ orderId, initialStatus, initialPaymentStatus }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const source = new EventSource("/api/realtime/stream?type=order");
    source.addEventListener("update", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as Event;
      if (payload.orderId === orderId) {
        setStatus(payload.status);
        setPaymentStatus(payload.paymentStatus);
        setUpdatedAt(payload.at);
      }
    });

    return () => source.close();
  }, [orderId]);

  const statusClass = useMemo(() => {
    if (status === "delivered") {
      return "bg-emerald-100 text-emerald-800";
    }
    if (status === "cancelled") {
      return "bg-red-100 text-red-800";
    }
    return "bg-blue-100 text-blue-800";
  }, [status]);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className={`rounded-full px-2 py-1 font-medium ${statusClass}`}>Order: {status}</span>
      <span className="rounded-full bg-neutral-100 px-2 py-1 font-medium text-neutral-700">
        Payment: {paymentStatus}
      </span>
      {updatedAt ? <span className="text-neutral-500">Updated {new Date(updatedAt).toLocaleString()}</span> : null}
    </div>
  );
}
