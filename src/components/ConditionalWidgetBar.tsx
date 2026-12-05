"use client";

import { usePathname } from "next/navigation";
import WidgetBar from "./WidgetBar";

export default function ConditionalWidgetBar() {
  const pathname = usePathname();
  // Hide the widget bar on case studies and on the print-only /deck route.
  if (pathname?.startsWith("/work/") || pathname?.startsWith("/deck")) return null;
  return <WidgetBar />;
}
