"use client";

/** Loads the Razorpay Checkout script on demand (once). */
let loaded: Promise<boolean> | null = null;

export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayConstructor {
  new (options: RazorpayCheckoutOptions): { open: () => void };
}

export function loadRazorpayCheckout(): Promise<boolean> {
  if (loaded) return loaded;
  loaded = new Promise<boolean>((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay)
      return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
  return loaded;
}

export function getRazorpay(): RazorpayConstructor | null {
  if (typeof window === "undefined") return null;
  return (
    (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay ?? null
  );
}
