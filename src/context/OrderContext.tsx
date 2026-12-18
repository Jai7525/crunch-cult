"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Category } from "@/lib/menu-data";
import { BUSINESS } from "@/lib/site-data";
import type { OrderLine } from "@/lib/whatsapp";

type AddableItem = {
  id: string;
  name: string;
  price: number;
  isVeg: boolean;
};

type OrderContextValue = {
  items: OrderLine[];
  totalQty: number;
  subtotal: number;
  hydrated: boolean;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  activeCategory: Category;
  setActiveCategory: (category: Category) => void;
  addItem: (item: AddableItem) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("burgers");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BUSINESS.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (entry): entry is OrderLine =>
              typeof entry === "object" &&
              entry !== null &&
              typeof (entry as OrderLine).id === "string" &&
              typeof (entry as OrderLine).name === "string" &&
              typeof (entry as OrderLine).price === "number" &&
              typeof (entry as OrderLine).qty === "number" &&
              typeof (entry as OrderLine).isVeg === "boolean" &&
              (entry as OrderLine).qty > 0
          );
          setItems(valid);
        }
      }
    } catch {
      // Ignore malformed storage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BUSINESS.storageKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: AddableItem) => {
    setItems((prev) => {
      const existing = prev.find((line) => line.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.id === item.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((id: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) {
        return prev.filter((line) => line.id !== id);
      }
      return prev.map((line) => (line.id === id ? { ...line, qty } : line));
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  const totalQty = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const value = useMemo<OrderContextValue>(
    () => ({
      items,
      totalQty,
      subtotal,
      hydrated,
      isMobileMenuOpen,
      setIsMobileMenuOpen,
      activeCategory,
      setActiveCategory,
      addItem,
      updateQty,
      clear,
    }),
    [
      items,
      totalQty,
      subtotal,
      hydrated,
      isMobileMenuOpen,
      activeCategory,
      addItem,
      updateQty,
      clear,
    ]
  );

  return (
    <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
  );
}

export function useOrder(): OrderContextValue {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error("useOrder must be used within OrderProvider");
  }
  return ctx;
}
