import { redirect } from "next/navigation";
import { CART_ENABLED } from "@/lib/shopConfig";
import OrderHistoryClient from "./OrderHistoryClient";

export default function OrderHistoryPage() {
  if (!CART_ENABLED) redirect("/san-pham");
  return <OrderHistoryClient />;
}
