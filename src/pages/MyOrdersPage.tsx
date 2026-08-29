import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Package,
  Search,
  Truck,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  MapPin,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  XCircle,
  RotateCcw,
  Copy,
  Check,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { Order } from "../types";
import { OrderTimeline } from "../components/OrderTimeline";

export const MyOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearchId = searchParams.get("id") || "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderFilter, setOrderFilter] = useState<"all" | "active" | "delivered" | "cancelled">("all");

  // Search by order ID state
  const [searchOrderId, setSearchOrderId] = useState(initialSearchId);
  const [searchContact, setSearchContact] = useState("");
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Expanded tracking accordions
  const [expandedTracking, setExpandedTracking] = useState<{ [key: string]: boolean }>({});

  // Cancellation Modal
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState("");

  // Refund Modal
  const [refundingOrder, setRefundingOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState("");
  const [refundSuccessMsg, setRefundSuccessMsg] = useState("");

  // Copied state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleTracking = (orderId: string) => {
    setExpandedTracking((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (initialSearchId) {
      handleDirectSearch(initialSearchId);
    }
  }, [initialSearchId]);

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      if (user) {
        const userOrders = await api.getUserOrders();
        setOrders(userOrders);
        if (userOrders.length > 0) {
          setExpandedTracking({ [userOrders[0].id]: true });
        }
      } else {
        setOrders([]);
      }
    } catch (err: any) {
      console.error("Failed to load user orders", err);
      setError("Unable to load orders at this time.");
    } finally {
      setLoading(false);
    }
  };

  const handleDirectSearch = async (orderId: string) => {
    if (!orderId.trim()) return;
    setSearchLoading(true);
    setSearchError("");
    try {
      const ord = await api.trackOrder(orderId.trim(), searchContact.trim());
      setSearchedOrder(ord);
      setExpandedTracking((prev) => ({ ...prev, [ord.id]: true }));
    } catch (err: any) {
      setSearchError(err.message || "No order found matching this Order ID.");
      setSearchedOrder(null);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchOrderId.trim()) return;
    handleDirectSearch(searchOrderId);
  };

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return;
    setCancelLoading(true);
    setCancelError("");
    try {
      const res = await api.cancelUserOrder(cancellingOrder.id, cancelReason);
      setCancelSuccessMsg(res.message || "Order cancelled successfully.");
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      if (searchedOrder && searchedOrder.id === res.order.id) {
        setSearchedOrder(res.order);
      }
      setTimeout(() => {
        setCancellingOrder(null);
        setCancelReason("");
        setCancelSuccessMsg("");
      }, 1500);
    } catch (err: any) {
      setCancelError(err.message || "Failed to cancel order.");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundingOrder) return;
    if (!refundReason.trim()) {
      setRefundError("Please provide a reason for the refund.");
      return;
    }
    setRefundLoading(true);
    setRefundError("");
    try {
      const res = await api.requestOrderRefund(refundingOrder.id, refundReason);
      setRefundSuccessMsg(res.message || "Refund request submitted.");
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      if (searchedOrder && searchedOrder.id === res.order.id) {
        setSearchedOrder(res.order);
      }
      setTimeout(() => {
        setRefundingOrder(null);
        setRefundReason("");
        setRefundSuccessMsg("");
      }, 1500);
    } catch (err: any) {
      setRefundError(err.message || "Failed to submit refund request.");
    } finally {
      setRefundLoading(false);
    }
  };

  const filteredOrders = orders.filter((ord) => {
    if (orderFilter === "active") {
      return ["Pending", "Accepted", "Processing", "Shipped", "Out for Delivery", "Payment Verification"].includes(
        ord.orderStatus
      );
    }
    if (orderFilter === "delivered") {
      return ord.orderStatus === "Delivered";
    }
    if (orderFilter === "cancelled") {
      return (
        ord.orderStatus === "Cancelled" ||
        ord.orderStatus === "Rejected" ||
        ord.orderStatus === "Refunded" ||
        ord.orderStatus === "Refund Requested" ||
        ord.orderStatus === "Refund Processing"
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#fbf9f5] py-12 text-[#211f1c]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#e0d6c5] pb-6">
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#a38044]">
              Customer Portal
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#211f1c] mt-1">
              My Orders & Live Order Tracking
            </h1>
            <p className="text-xs text-[#6b5e52] mt-1">
              Track real-time shipment progress, access courier tracking, and review past purchases.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchOrders}
              className="px-3.5 py-2 bg-[#f4efe6] hover:bg-[#eae1d2] border border-[#e0d6c5] rounded-lg text-xs font-semibold text-[#4a3b32] flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Orders
            </button>
            {user && (
              <Link
                to="/profile"
                className="px-3.5 py-2 bg-[#f4efe6] hover:bg-[#eae1d2] border border-[#e0d6c5] rounded-lg text-xs font-semibold text-[#4a3b32] flex items-center gap-1.5 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#a38044]" /> My Profile
              </Link>
            )}
            <Link
              to="/shop"
              className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#d1b072]" /> Visit Shop
            </Link>
          </div>
        </div>

        {/* Quick Order Lookup Form (For all users & guests) */}
        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-[#a38044]" />
            <h2 className="font-serif text-lg font-bold text-[#211f1c]">
              Quick Track Any Order
            </h2>
          </div>
          <p className="text-xs text-[#6b5e52]">
            Enter your Order ID (e.g. <code>ORD-682910</code>) and optional email or phone number to check live shipment status.
          </p>

          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4a3b32] mb-1">
                Order ID *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. ORD-682910"
                value={searchOrderId}
                onChange={(e) => setSearchOrderId(e.target.value)}
                className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6c7b2] rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4a3b32] mb-1">
                Email / Phone (Optional)
              </label>
              <input
                type="text"
                placeholder="Email or Mobile"
                value={searchContact}
                onChange={(e) => setSearchContact(e.target.value)}
                className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6c7b2] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={searchLoading}
                className="w-full py-2 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors disabled:opacity-50"
              >
                {searchLoading ? "Locating..." : "Track"}
              </button>
            </div>
          </form>

          {searchError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{searchError}</span>
            </div>
          )}

          {/* Searched Order Result Card */}
          {searchedOrder && (
            <div className="mt-4 pt-4 border-t border-[#e0d6c5] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  ✓ Order Found
                </span>
                <span className="text-xs text-[#8c7a6b]">
                  ID: <strong className="font-mono text-[#211f1c]">{searchedOrder.id}</strong>
                </span>
              </div>

              <OrderCard
                order={searchedOrder}
                isExpanded={expandedTracking[searchedOrder.id] ?? true}
                onToggle={() => toggleTracking(searchedOrder.id)}
                onCancelClick={(ord) => {
                  setCancellingOrder(ord);
                  setCancelReason("");
                  setCancelError("");
                }}
                onRefundClick={(ord) => {
                  setRefundingOrder(ord);
                  setRefundReason("");
                  setRefundError("");
                }}
                onCopyId={handleCopy}
                copiedId={copiedId}
                canCancel={["Pending", "Accepted", "Processing", "Payment Verification"].includes(searchedOrder.orderStatus)}
                canRefund={
                  searchedOrder.paymentStatus === "PAID" &&
                  (searchedOrder.orderStatus === "Delivered" || searchedOrder.orderStatus === "Cancelled") &&
                  !["Requested", "Processing", "Refunded"].includes(searchedOrder.refundStatus || "")
                }
              />
            </div>
          )}
        </div>

        {/* User's Order History Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">
              {user ? `Your Orders (${orders.length})` : "Recent Orders"}
            </h2>
            {!user && (
              <p className="text-xs text-[#8c7a6b]">
                <Link to="/login" className="text-[#a38044] underline font-bold">Sign in</Link> to view all orders permanently linked to your profile.
              </p>
            )}
          </div>

          {/* Filter Tabs */}
          {user && orders.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { key: "all", label: `All Orders (${orders.length})` },
                {
                  key: "active",
                  label: `Active / In Transit (${
                    orders.filter((o) =>
                      ["Pending", "Accepted", "Processing", "Shipped", "Out for Delivery", "Payment Verification"].includes(
                        o.orderStatus
                      )
                    ).length
                  })`,
                },
                {
                  key: "delivered",
                  label: `Delivered (${orders.filter((o) => o.orderStatus === "Delivered").length})`,
                },
                {
                  key: "cancelled",
                  label: `Cancelled / Refunded (${
                    orders.filter((o) =>
                      [
                        "Cancelled",
                        "Rejected",
                        "Refunded",
                        "Refund Requested",
                        "Refund Processing",
                      ].includes(o.orderStatus)
                    ).length
                  })`,
                },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setOrderFilter(tab.key as any)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border ${
                    orderFilter === tab.key
                      ? "bg-[#4a3b32] text-[#fbf9f5] border-[#4a3b32]"
                      : "bg-[#f8f5ee] text-[#5e5246] border-[#e0d6c5] hover:bg-[#f2ebdf]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl">
              <div className="animate-spin w-8 h-8 border-2 border-[#4a3b32] border-t-transparent rounded-full mx-auto mb-3" />
              <p className="text-xs text-[#8c7a6b]">Loading your orders...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800">
              {error}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl space-y-4">
              <Package className="w-12 h-12 text-[#a38044] mx-auto opacity-70" />
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-[#211f1c]">No Orders Placed Yet</h3>
                <p className="text-xs text-[#6b5e52] max-w-md mx-auto">
                  Browse our literary collection of poetry chapbooks, prose anthologies, and artistic merchandise.
                </p>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
              >
                Browse Shop <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((ord) => {
                const canCancel = ["Pending", "Accepted", "Processing", "Payment Verification"].includes(ord.orderStatus);
                const canRefund =
                  ord.paymentStatus === "PAID" &&
                  (ord.orderStatus === "Delivered" || ord.orderStatus === "Cancelled") &&
                  !["Requested", "Processing", "Refunded"].includes(ord.refundStatus || "");

                return (
                  <OrderCard
                    key={ord.id}
                    order={ord}
                    isExpanded={expandedTracking[ord.id] ?? false}
                    onToggle={() => toggleTracking(ord.id)}
                    onCancelClick={(orderToCancel) => {
                      setCancellingOrder(orderToCancel);
                      setCancelReason("");
                      setCancelError("");
                    }}
                    onRefundClick={(orderToRefund) => {
                      setRefundingOrder(orderToRefund);
                      setRefundReason("");
                      setRefundError("");
                    }}
                    onCopyId={handleCopy}
                    copiedId={copiedId}
                    canCancel={canCancel}
                    canRefund={canRefund}
                  />
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* CANCELLATION MODAL */}
      {cancellingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-scaleUp">
            <div className="flex items-center gap-3 border-b border-[#e0d6c5] pb-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-[#211f1c]">Cancel Order #{cancellingOrder.id}</h3>
                <p className="text-xs text-[#8c7a6b]">Are you sure you want to cancel this order?</p>
              </div>
            </div>

            {cancelError && (
              <p className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {cancelError}
              </p>
            )}
            {cancelSuccessMsg && (
              <p className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                {cancelSuccessMsg}
              </p>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3b32]">
                Reason for Cancellation *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Changed my mind, ordered duplicate item, or incorrect address..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 bg-white border border-[#d6c7b2] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
              />
            </div>

            {cancellingOrder.paymentStatus === "PAID" && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                ℹ️ Since you completed payment of <strong>₹{cancellingOrder.totalAmount.toFixed(2)}</strong>, an automatic refund request will be filed with the store admin.
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e0d6c5]">
              <button
                type="button"
                onClick={() => setCancellingOrder(null)}
                className="px-4 py-2 border border-[#d6c7b2] text-[#5e5246] hover:bg-[#f2ebdf] rounded-lg text-xs font-semibold"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelLoading || !cancelReason.trim()}
                onClick={handleConfirmCancel}
                className="px-4 py-2 bg-rose-700 text-white hover:bg-rose-800 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                {cancelLoading ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REFUND MODAL */}
      {refundingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-scaleUp">
            <div className="flex items-center gap-3 border-b border-[#e0d6c5] pb-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-[#211f1c]">Request Refund</h3>
                <p className="text-xs text-[#8c7a6b]">Order #{refundingOrder.id} (₹{refundingOrder.totalAmount.toFixed(2)})</p>
              </div>
            </div>

            {refundError && (
              <p className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {refundError}
              </p>
            )}
            {refundSuccessMsg && (
              <p className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                {refundSuccessMsg}
              </p>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3b32]">
                Reason for Refund Request *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Damaged book received, wrong edition, or quality issue..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="w-full p-2.5 bg-white border border-[#d6c7b2] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#e0d6c5]">
              <button
                type="button"
                onClick={() => setRefundingOrder(null)}
                className="px-4 py-2 border border-[#d6c7b2] text-[#5e5246] hover:bg-[#f2ebdf] rounded-lg text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                disabled={refundLoading || !refundReason.trim()}
                onClick={handleConfirmRefund}
                className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] rounded-lg text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
              >
                {refundLoading ? "Submitting..." : "Submit Refund Request"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

interface OrderCardProps {
  order: Order;
  isExpanded: boolean;
  onToggle: () => void;
  onCancelClick?: (order: Order) => void;
  onRefundClick?: (order: Order) => void;
  onCopyId?: (text: string, id: string) => void;
  copiedId?: string | null;
  canCancel?: boolean;
  canRefund?: boolean;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  isExpanded,
  onToggle,
  onCancelClick,
  onRefundClick,
  onCopyId,
  copiedId,
  canCancel = false,
  canRefund = false,
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Shipped":
      case "Out for Delivery":
        return "bg-sky-100 text-sky-800 border-sky-300";
      case "Accepted":
      case "Processing":
      case "Confirmed":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "Rejected":
      case "Cancelled":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "Refund Processing":
      case "Refund Requested":
      case "Refunded":
        return "bg-amber-100 text-amber-800 border-amber-300";
      default:
        return "bg-[#f2ebdf] text-[#4a3b32] border-[#e0d6c5]";
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-100 text-green-800 border-green-200";
      case "PENDING_VERIFICATION":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl overflow-hidden shadow-sm transition-all hover:border-[#cfbfab]">
      {/* Top Banner */}
      <div className="bg-[#f4efe6] p-4 sm:p-5 border-b border-[#e0d6c5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
              Order ID
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-sm text-[#211f1c]">
                #{order.id}
              </span>
              {onCopyId && (
                <button
                  onClick={() => onCopyId(order.id, order.id)}
                  title="Copy Order ID"
                  className="text-[#8c7a6b] hover:text-[#211f1c] p-0.5"
                >
                  {copiedId === order.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="h-6 w-px bg-[#e0d6c5] hidden sm:block" />

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
              Date Placed
            </span>
            <span className="text-xs font-semibold text-[#211f1c]">
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <div className="h-6 w-px bg-[#e0d6c5] hidden sm:block" />

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
              Total Amount
            </span>
            <span className="font-serif font-bold text-sm text-[#211f1c]">
              ₹{order.totalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Status Pills and Action */}
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadge(
              order.orderStatus
            )}`}
          >
            {order.orderStatus}
          </span>

          <button
            onClick={onToggle}
            className="px-3.5 py-1.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>{isExpanded ? "Hide Tracking" : "Track Order"}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 ml-0.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Visual Tracking Timeline Section (Expanded) */}
      {isExpanded && (
        <div className="p-5 sm:p-6 bg-[#fbf9f5] border-b border-[#e0d6c5] space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#eae1d2] pb-3">
            <h4 className="font-serif font-bold text-sm text-[#211f1c] flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#a38044]" />
              Visual Order Timeline & Tracking Status
            </h4>
            <span className="text-[11px] text-[#8c7a6b]">
              Current Status: <strong>{order.orderStatus}</strong>
            </span>
          </div>

          {/* Render Timeline Component */}
          <OrderTimeline order={order} />
        </div>
      )}

      {/* Main Order Details Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Products List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#4a3b32]">
            Ordered Items ({order.items.length})
          </h4>
          <div className="divide-y divide-[#e8ded0] border border-[#e8ded0] rounded-xl overflow-hidden bg-[#fbf9f5]">
            {order.items.map((item, idx) => {
              const itemTitle = item.title || item.productName || "Product Item";
              return (
                <div
                  key={idx}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={
                        item.image ||
                        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80"
                      }
                      alt={itemTitle}
                      className="w-12 h-14 object-cover rounded bg-[#e8ded0] border border-[#d6c7b2]"
                    />
                    <div className="space-y-0.5">
                      <p className="font-bold text-[#211f1c] text-sm">
                        {itemTitle}
                      </p>
                      <p className="text-[#6b5e52]">
                        Qty: <strong>{item.quantity}</strong> × ₹{item.price.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right sm:text-right font-serif font-bold text-sm text-[#211f1c]">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Shipping & Payment Two-Column Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Shipping Address */}
          <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
            <h5 className="font-serif font-bold text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#a38044]" /> Shipping Destination
            </h5>
            <div className="text-[#5e5246] space-y-0.5 leading-relaxed">
              <p className="font-bold text-[#211f1c]">{order.customerInfo.fullName}</p>
              <p>Phone: {order.customerInfo.mobileNumber}</p>
              <p>Email: {order.customerInfo.email}</p>
              <p className="pt-1 text-[#211f1c]">
                {order.customerInfo.houseFlatNo}, {order.customerInfo.streetArea}
              </p>
              <p className="text-[#211f1c]">
                {order.customerInfo.city}, {order.customerInfo.state} -{" "}
                <span className="font-bold">{order.customerInfo.pinCode}</span>
              </p>
              {order.customerInfo.landmark && (
                <p className="text-[11px] text-[#8c7a6b]">
                  Landmark: {order.customerInfo.landmark}
                </p>
              )}
            </div>
          </div>

          {/* Payment & Charges Breakdown */}
          <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
            <h5 className="font-serif font-bold text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#a38044]" /> Payment & Price Breakdown
            </h5>
            <div className="space-y-1.5 text-[#5e5246]">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold text-[#211f1c]">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Payment Status:</span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded border ${getPaymentStatusBadge(
                    order.paymentStatus
                  )}`}
                >
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#eae1d2]">
                <span>Subtotal:</span>
                <span>₹{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Charge:</span>
                <span>
                  {order.deliveryCharge === 0 ? "FREE" : `₹${order.deliveryCharge.toFixed(2)}`}
                </span>
              </div>
              {order.discount ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-serif font-bold text-sm text-[#211f1c] pt-1.5 border-t border-[#eae1d2]">
                <span>Final Amount:</span>
                <span>₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Courier tracking summary link if tracking active */}
        {order.trackingInfo?.trackingId && (
          <div className="p-3.5 bg-[#f4efe6] border border-[#d6c7b2] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#a38044]" />
              <span>
                Courier Partner: <strong>{order.trackingInfo.courier}</strong> • Tracking ID:{" "}
                <strong className="font-mono bg-white px-2 py-0.5 rounded border border-[#e0d6c5]">{order.trackingInfo.trackingId}</strong>
              </span>
            </div>
            {order.trackingInfo.trackingUrl && (
              <a
                href={order.trackingInfo.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a38044] hover:underline font-bold flex items-center gap-1"
              >
                Open Courier Tracking ↗
              </a>
            )}
          </div>
        )}

        {/* Customer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e8ded0]">
          <div className="flex items-center gap-2">
            {canCancel && onCancelClick && (
              <button
                onClick={() => onCancelClick(order)}
                className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4 text-rose-600" /> Cancel Order
              </button>
            )}

            {canRefund && onRefundClick && (
              <button
                onClick={() => onRefundClick(order)}
                className="px-4 py-2 border border-amber-300 text-amber-800 hover:bg-amber-50 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 text-amber-600" /> Request Refund
              </button>
            )}
          </div>

          <div className="text-[11px] text-[#8c7a6b]">
            {order.orderStatus === "Cancelled" ? (
              <span className="text-rose-700 font-semibold">
                Order cancelled on {new Date(order.cancelledAt || order.updatedAt).toLocaleDateString("en-IN")}
              </span>
            ) : order.orderStatus === "Delivered" ? (
              <span className="text-emerald-700 font-semibold">
                ✓ Package delivered successfully
              </span>
            ) : canCancel ? (
              <span>Order can be cancelled before dispatch</span>
            ) : (
              <span>Order is in dispatch and cannot be cancelled</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
