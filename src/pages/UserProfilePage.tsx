import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User as UserIcon,
  Shield,
  Bookmark,
  LogOut,
  Package,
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
  RotateCcw,
  XCircle,
  RefreshCw,
  Search,
  Check,
  Copy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { Order } from "../types";
import { OrderTimeline } from "../components/OrderTimeline";

export const UserProfilePage: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  // Active Profile Tab: "orders" | "settings"
  const [activeTab, setActiveTab] = useState<"orders" | "settings">("orders");

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [expandedOrders, setExpandedOrders] = useState<{ [id: string]: boolean }>({});
  const [orderFilter, setOrderFilter] = useState<"all" | "active" | "delivered" | "cancelled">("all");

  // Cancellation Modal State
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState("");

  // Refund Modal State
  const [refundingOrder, setRefundingOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState("");
  const [refundSuccessMsg, setRefundSuccessMsg] = useState("");

  // Account Settings Form State
  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Copied state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      fetchUserOrders();
    }
  }, [user]);

  const fetchUserOrders = async () => {
    setLoadingOrders(true);
    setOrdersError("");
    try {
      const data = await api.getUserOrders();
      setOrders(data);
      // Auto expand the first order if active
      if (data.length > 0 && Object.keys(expandedOrders).length === 0) {
        setExpandedOrders({ [data[0].id]: true });
      }
    } catch (err: any) {
      console.error("Failed to load customer orders:", err);
      setOrdersError("Could not load your orders. Please try again.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Check if order can be cancelled by customer
  const canCancelOrder = (order: Order) => {
    const cancellableStatuses = ["Pending", "Accepted", "Processing", "Payment Verification"];
    return cancellableStatuses.includes(order.orderStatus);
  };

  // Check if order is eligible for refund request
  const canRequestRefund = (order: Order) => {
    if (order.refundStatus === "Requested" || order.refundStatus === "Processing" || order.refundStatus === "Refunded") {
      return false;
    }
    return (order.orderStatus === "Delivered" || order.orderStatus === "Cancelled") && order.paymentStatus === "PAID";
  };

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return;
    setCancelLoading(true);
    setCancelError("");
    try {
      const res = await api.cancelUserOrder(cancellingOrder.id, cancelReason);
      setCancelSuccessMsg(res.message || "Order cancelled successfully.");
      // Update local orders list with exact DB record
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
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

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg("");
    setSettingsError("");

    if (newPassword) {
      if (newPassword.length < 6) {
        setSettingsError("New password must be at least 6 characters long.");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setSettingsError("New passwords do not match. Please re-type your new password.");
        return;
      }
    }

    setSavingSettings(true);

    try {
      await api.updateProfile({
        name: name.trim(),
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      setSettingsMsg("Profile updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      await refreshUser();
    } catch (err: any) {
      setSettingsError(err.message || "Failed to update profile.");
    } finally {
      setSavingSettings(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-[#f2ebdf] border border-[#e0d6c5] flex items-center justify-center mb-4 text-[#4a3b32]">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Authentication Required</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6 max-w-sm">
          Please sign in to view your profile, manage your settings, and track your orders.
        </p>
        <Link
          to="/login"
          className="px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  // Filtered orders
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

  const activeOrdersCount = orders.filter((o) =>
    ["Pending", "Accepted", "Processing", "Shipped", "Out for Delivery", "Payment Verification"].includes(o.orderStatus)
  ).length;

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Profile Banner Card */}
        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#eae1d2] pb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#4a3b32] text-[#fbf9f5] flex items-center justify-center font-serif text-2xl font-bold shadow-sm overflow-hidden border border-[#d6c7b2] shrink-0">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif text-2xl font-bold text-[#211f1c]">{user.name}</h1>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#e8ded0] text-[#4a3b32] uppercase border border-[#d6c7b2]">
                    {user.role}
                  </span>
                  {user.authProvider && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-[#f2ebdf] text-[#8c7a6b] uppercase border border-[#e0d6c5]">
                      {user.authProvider}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#8c7a6b] mt-0.5">{user.email}</p>
                <p className="text-[11px] text-[#a38044] mt-1">
                  Member since {new Date(user.createdAt || Date.now()).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="px-3.5 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {/* Quick Action Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* My Orders / Order Tracking Button */}
            <button
              onClick={() => setActiveTab("orders")}
              className={`p-4 rounded-xl border flex items-center justify-between transition-all text-left ${
                activeTab === "orders"
                  ? "bg-[#4a3b32] text-[#fbf9f5] border-[#4a3b32] shadow-sm"
                  : "bg-[#f2ebdf] hover:bg-[#eae1d2] border-[#e0d6c5] text-[#4a3b32]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    activeTab === "orders" ? "bg-[#382b24] text-[#d1b072]" : "bg-[#e8ded0] text-[#4a3b32]"
                  }`}
                >
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">My Orders</h2>
                  <p className={`text-[11px] ${activeTab === "orders" ? "text-[#cfbfab]" : "text-[#8c7a6b]"}`}>
                    {orders.length} total • {activeOrdersCount} live
                  </p>
                </div>
              </div>
              {activeOrdersCount > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500 text-white animate-pulse">
                  {activeOrdersCount} Active
                </span>
              )}
            </button>

            {/* Saved Poetry Card */}
            <Link
              to="/saved"
              className="p-4 bg-[#f2ebdf] hover:bg-[#eae1d2] border border-[#e0d6c5] rounded-xl flex items-center gap-3 text-xs font-semibold text-[#4a3b32] transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-[#e8ded0] flex items-center justify-center text-[#a38044]">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">Saved Poetry</p>
                <p className="text-[11px] text-[#8c7a6b]">Your saved literary pieces</p>
              </div>
            </Link>

            {/* Admin Dashboard / Account Settings Button */}
            {user.role === "ADMIN" ? (
              <Link
                to="/admin"
                className="p-4 bg-[#f2ebdf] hover:bg-[#eae1d2] border border-[#e0d6c5] rounded-xl flex items-center gap-3 text-xs font-semibold text-[#4a3b32] transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-[#e8ded0] flex items-center justify-center text-[#a38044]">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">Admin Panel</p>
                  <p className="text-[11px] text-[#8c7a6b]">Store and content control</p>
                </div>
              </Link>
            ) : (
              <button
                onClick={() => setActiveTab("settings")}
                className={`p-4 rounded-xl border flex items-center gap-3 transition-all text-left ${
                  activeTab === "settings"
                    ? "bg-[#4a3b32] text-[#fbf9f5] border-[#4a3b32] shadow-sm"
                    : "bg-[#f2ebdf] hover:bg-[#eae1d2] border-[#e0d6c5] text-[#4a3b32]"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    activeTab === "settings" ? "bg-[#382b24] text-[#d1b072]" : "bg-[#e8ded0] text-[#4a3b32]"
                  }`}
                >
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider">Account Settings</h2>
                  <p className={`text-[11px] ${activeTab === "settings" ? "text-[#cfbfab]" : "text-[#8c7a6b]"}`}>
                    Update profile & password
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: MY ORDERS & ORDER TRACKING */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Section Header with Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0d6c5] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#211f1c] flex items-center gap-2">
                  <Package className="w-6 h-6 text-[#a38044]" />
                  My Orders & Live Tracking
                </h2>
                <p className="text-xs text-[#6b5e52] mt-0.5">
                  Real-time status updates, shipment tracking timeline, and order history.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchUserOrders}
                  className="px-3 py-1.5 bg-[#f4efe6] hover:bg-[#eae1d2] border border-[#e0d6c5] rounded-lg text-xs font-semibold text-[#4a3b32] flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
                <Link
                  to="/my-orders"
                  className="px-3.5 py-1.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <Search className="w-3.5 h-3.5 text-[#d1b072]" /> Lookup Order
                </Link>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: `All Orders (${orders.length})` },
                { key: "active", label: `Active / In Transit (${activeOrdersCount})` },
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

            {/* Orders Feed */}
            {loadingOrders ? (
              <div className="p-12 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl">
                <div className="animate-spin w-8 h-8 border-2 border-[#4a3b32] border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-xs text-[#8c7a6b]">Loading your live order data...</p>
              </div>
            ) : ordersError ? (
              <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{ordersError}</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl space-y-4">
                <Package className="w-12 h-12 text-[#a38044] mx-auto opacity-70" />
                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-bold text-[#211f1c]">No Orders in this view</h3>
                  <p className="text-xs text-[#6b5e52] max-w-md mx-auto">
                    {orderFilter === "all"
                      ? "You have not placed any orders yet. Discover our collection of books and poetry editions."
                      : `No orders found matching the '${orderFilter}' filter.`}
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-[#d1b072]" /> Browse Literary Shop
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrders[order.id] ?? false;
                  const isCancellable = canCancelOrder(order);
                  const isRefundEligible = canRequestRefund(order);

                  return (
                    <div
                      key={order.id}
                      className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl overflow-hidden shadow-sm transition-all hover:border-[#cfbfab]"
                    >
                      {/* Order Card Header */}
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
                              <button
                                onClick={() => handleCopy(order.id, order.id)}
                                title="Copy Order ID"
                                className="text-[#8c7a6b] hover:text-[#211f1c] p-0.5"
                              >
                                {copiedId === order.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="h-6 w-px bg-[#e0d6c5] hidden sm:block" />

                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
                              Placed On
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

                        {/* Status Pills and Expand Action */}
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                          {/* Live Status Badge */}
                          <span
                            className={`px-3 py-1 text-xs font-bold rounded-full border ${
                              order.orderStatus === "Delivered"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : order.orderStatus === "Shipped" || order.orderStatus === "Out for Delivery"
                                ? "bg-sky-100 text-sky-800 border-sky-300"
                                : order.orderStatus === "Accepted" || order.orderStatus === "Processing"
                                ? "bg-blue-100 text-blue-800 border-blue-300"
                                : order.orderStatus === "Cancelled" || order.orderStatus === "Rejected"
                                ? "bg-rose-100 text-rose-800 border-rose-300"
                                : order.orderStatus.includes("Refund")
                                ? "bg-amber-100 text-amber-800 border-amber-300"
                                : "bg-[#f2ebdf] text-[#4a3b32] border-[#e0d6c5]"
                            }`}
                          >
                            {order.orderStatus}
                          </span>

                          <button
                            onClick={() => toggleOrderExpand(order.id)}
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

                      {/* Live Visual Timeline Section (Collapsible) */}
                      {isExpanded && (
                        <div className="p-5 sm:p-6 bg-[#fbf9f5] border-b border-[#e0d6c5] space-y-4 animate-fadeIn">
                          <div className="flex items-center justify-between border-b border-[#eae1d2] pb-3">
                            <h4 className="font-serif font-bold text-sm text-[#211f1c] flex items-center gap-1.5">
                              <Truck className="w-4 h-4 text-[#a38044]" />
                              Live Order Timeline & Shipping Tracking
                            </h4>
                            <span className="text-[11px] text-[#8c7a6b]">
                              Live sync: <strong>{order.orderStatus}</strong>
                            </span>
                          </div>

                          {/* Render Full Timeline with Steps and Logs */}
                          <OrderTimeline order={order} />
                        </div>
                      )}

                      {/* Order Details Body */}
                      <div className="p-5 sm:p-6 space-y-6">
                        {/* Ordered Products List */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#4a3b32]">
                            Ordered Products ({order.items.length})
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
                                      <p className="font-bold text-[#211f1c] text-sm">{itemTitle}</p>
                                      <p className="text-[#6b5e52]">
                                        Quantity: <strong>{item.quantity}</strong> × ₹{item.price.toFixed(2)}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right font-serif font-bold text-sm text-[#211f1c]">
                                    ₹{(item.price * item.quantity).toFixed(2)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Delivery Address & Price Breakdown Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          {/* Delivery Address */}
                          <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
                            <h5 className="font-serif font-bold text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#a38044]" /> Delivery Address
                            </h5>
                            <div className="text-[#5e5246] space-y-0.5 leading-relaxed">
                              <p className="font-bold text-[#211f1c]">{order.customerInfo.fullName}</p>
                              <p>Mobile: {order.customerInfo.mobileNumber}</p>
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
                              {order.customerInfo.deliveryInstructions && (
                                <p className="text-[11px] text-[#8c7a6b] italic">
                                  Instructions: {order.customerInfo.deliveryInstructions}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Payment and Charges Breakdown */}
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
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                                    order.paymentStatus === "PAID"
                                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                      : order.paymentStatus === "PENDING_VERIFICATION"
                                      ? "bg-amber-100 text-amber-800 border-amber-200"
                                      : "bg-gray-100 text-gray-800 border-gray-200"
                                  }`}
                                >
                                  {order.paymentStatus}
                                </span>
                              </div>
                              <div className="flex justify-between pt-1 border-t border-[#eae1d2]">
                                <span>Subtotal:</span>
                                <span>₹{order.subtotal.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Delivery Fee:</span>
                                <span>
                                  {order.deliveryCharge === 0 ? "FREE" : `₹${order.deliveryCharge.toFixed(2)}`}
                                </span>
                              </div>
                              {order.discount ? (
                                <div className="flex justify-between text-emerald-700">
                                  <span>Coupon Discount:</span>
                                  <span>-₹{order.discount.toFixed(2)}</span>
                                </div>
                              ) : null}
                              <div className="flex justify-between font-serif font-bold text-sm text-[#211f1c] pt-1.5 border-t border-[#eae1d2]">
                                <span>Total Amount:</span>
                                <span>₹{order.totalAmount.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Customer Actions: Cancel Order & Request Refund */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e8ded0]">
                          <div className="flex items-center gap-2">
                            {isCancellable && (
                              <button
                                onClick={() => {
                                  setCancellingOrder(order);
                                  setCancelReason("");
                                  setCancelError("");
                                }}
                                className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                              >
                                <XCircle className="w-4 h-4 text-rose-600" /> Cancel Order
                              </button>
                            )}

                            {isRefundEligible && (
                              <button
                                onClick={() => {
                                  setRefundingOrder(order);
                                  setRefundReason("");
                                  setRefundError("");
                                }}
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
                            ) : isCancellable ? (
                              <span>Order can be cancelled before dispatch</span>
                            ) : (
                              <span>Order is in dispatch and cannot be cancelled</span>
                            )}
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ACCOUNT SETTINGS */}
        {activeTab === "settings" && (
          <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-[#eae1d2] pb-4">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Account Settings</h2>
              <p className="text-xs text-[#6b5e52] mt-0.5">
                Manage your verified customer credentials, name, and security password.
              </p>
            </div>

            {/* Permanent Account Identity Card */}
            <div className="p-4 bg-[#f2ebdf] border border-[#e0d6c5] rounded-xl space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b]">
                    Permanent Customer ID
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-xs font-bold text-[#211f1c] bg-white px-2 py-0.5 rounded border border-[#d6cbba]">
                      {user.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(user.id, "userId")}
                      className="p-1 text-[#8c7a6b] hover:text-[#4a3b32] transition-colors"
                      title="Copy Customer ID"
                    >
                      {copiedId === "userId" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b]">
                    Account Status
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-semibold text-[#4a3b32]">
                      Persistent & Synchronized
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {settingsMsg && (
                <p className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {settingsMsg}
                </p>
              )}
              {settingsError && (
                <p className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600" /> {settingsError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full p-2.5 bg-[#eae1d2] border border-[#d6cbba] rounded-xl text-sm text-[#5e5246] opacity-80 cursor-not-allowed"
                />
                <p className="text-[10px] text-[#8c7a6b] mt-1">
                  Email is permanently tied to your customer orders and reading history.
                </p>
              </div>

              <div className="pt-3 border-t border-[#eae1d2]">
                <h3 className="font-serif font-bold text-sm text-[#211f1c] mb-1">Change Account Password</h3>
                <p className="text-[11px] text-[#8c7a6b] mb-3">
                  Leave password fields blank if you only wish to update your display name.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        placeholder="At least 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        placeholder="Re-type new password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-semibold uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50 shadow-xs"
                >
                  {savingSettings ? "Saving..." : "Save Profile Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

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
