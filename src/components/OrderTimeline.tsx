import React from "react";
import { Order, OrderStatus } from "../types";
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  XCircle,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  History,
  Info,
} from "lucide-react";

interface OrderTimelineProps {
  order: Order;
  compact?: boolean;
}

interface Step {
  id: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  isCompleted: boolean;
  isCurrent: boolean;
  timestamp?: string;
  isError?: boolean;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ order, compact = false }) => {
  const status = order.orderStatus;

  // Determine flow archetype
  const isRejected = status === "Rejected";
  const isCancelled = status === "Cancelled";
  const isRefundFlow = status === "Refund Requested" || status === "Refund Processing" || status === "Refunded" || order.refundStatus === "Requested" || order.refundStatus === "Processing" || order.refundStatus === "Refunded" || order.refundStatus === "Approved" || order.refundStatus === "Rejected";

  const getStandardSteps = (): Step[] => {
    const statusOrder: OrderStatus[] = [
      "Pending",
      "Accepted",
      "Processing",
      "Shipped",
      "Out for Delivery",
      "Delivered",
    ];

    // Determine numerical rank of current status
    let currentIdx = statusOrder.indexOf(status);
    if (status === ("Payment Verification" as any) || status === "Pending") currentIdx = 0;
    if (status === "Accepted" || status === ("Confirmed" as any)) currentIdx = 1;
    if (status === "Processing") currentIdx = 2;
    if (status === "Shipped") currentIdx = 3;
    if (status === "Out for Delivery") currentIdx = 4;
    if (status === "Delivered") currentIdx = 5;

    return [
      {
        id: "placed",
        title: "Order Placed",
        subtitle: order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Order received",
        icon: <Clock className="w-4 h-4" />,
        isCompleted: currentIdx >= 0,
        isCurrent: currentIdx === 0,
        timestamp: order.createdAt,
      },
      {
        id: "accepted",
        title: "Order Accepted",
        subtitle: order.acceptedAt
          ? new Date(order.acceptedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : currentIdx >= 1
          ? "Accepted by store"
          : "Awaiting confirmation",
        icon: <CheckCircle2 className="w-4 h-4" />,
        isCompleted: currentIdx >= 1,
        isCurrent: currentIdx === 1,
        timestamp: order.acceptedAt,
      },
      {
        id: "processing",
        title: "Processing",
        subtitle:
          currentIdx >= 2 ? "Items packed & prepared" : "Packaging queued",
        icon: <Package className="w-4 h-4" />,
        isCompleted: currentIdx >= 2,
        isCurrent: currentIdx === 2,
      },
      {
        id: "shipped",
        title: "Shipped",
        subtitle: order.trackingInfo?.courier
          ? `${order.trackingInfo.courier} (${order.trackingInfo.trackingId})`
          : order.shippedAt
          ? new Date(order.shippedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Ready for dispatch",
        icon: <Truck className="w-4 h-4" />,
        isCompleted: currentIdx >= 3,
        isCurrent: currentIdx === 3,
        timestamp: order.shippedAt,
      },
      {
        id: "out_for_delivery",
        title: "Out for Delivery",
        subtitle:
          currentIdx >= 4 ? "Courier on route to destination" : "In transit to hub",
        icon: <MapPin className="w-4 h-4" />,
        isCompleted: currentIdx >= 4,
        isCurrent: currentIdx === 4,
      },
      {
        id: "delivered",
        title: "Delivered",
        subtitle: order.deliveredAt
          ? new Date(order.deliveredAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : currentIdx === 5
          ? "Package received"
          : "Estimated delivery",
        icon: <CheckCircle2 className="w-4 h-4" />,
        isCompleted: currentIdx >= 5,
        isCurrent: currentIdx === 5,
        timestamp: order.deliveredAt,
      },
    ];
  };

  const getRejectedSteps = (): Step[] => {
    return [
      {
        id: "placed",
        title: "Order Placed",
        subtitle: order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : undefined,
        icon: <Clock className="w-4 h-4" />,
        isCompleted: true,
        isCurrent: false,
        timestamp: order.createdAt,
      },
      {
        id: "rejected",
        title: "Order Rejected",
        subtitle: order.rejectedAt
          ? new Date(order.rejectedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Declined by Admin",
        icon: <XCircle className="w-4 h-4 text-red-600" />,
        isCompleted: true,
        isCurrent: true,
        isError: true,
        timestamp: order.rejectedAt,
      },
    ];
  };

  const getCancelledSteps = (): Step[] => {
    return [
      {
        id: "placed",
        title: "Order Placed",
        subtitle: order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : undefined,
        icon: <Clock className="w-4 h-4" />,
        isCompleted: true,
        isCurrent: false,
        timestamp: order.createdAt,
      },
      {
        id: "cancelled",
        title: "Order Cancelled",
        subtitle: order.cancelledAt
          ? new Date(order.cancelledAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Cancelled",
        icon: <XCircle className="w-4 h-4 text-rose-600" />,
        isCompleted: true,
        isCurrent: true,
        isError: true,
        timestamp: order.cancelledAt,
      },
    ];
  };

  const getRefundSteps = (): Step[] => {
    const isRefundDone = status === "Refunded" || order.refundStatus === "Refunded";
    const isRefundProcessing = status === "Refund Processing" || order.refundStatus === "Processing" || order.refundStatus === "Approved";
    const isRefundRejected = order.refundStatus === "Rejected";

    return [
      {
        id: "placed",
        title: "Order Placed",
        subtitle: order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : undefined,
        icon: <Clock className="w-4 h-4" />,
        isCompleted: true,
        isCurrent: false,
        timestamp: order.createdAt,
      },
      {
        id: "refund_requested",
        title: "Refund Requested",
        subtitle: "Request logged",
        icon: <RotateCcw className="w-4 h-4 text-amber-600" />,
        isCompleted: true,
        isCurrent: !isRefundProcessing && !isRefundDone && !isRefundRejected,
      },
      {
        id: "refund_processing",
        title: isRefundRejected ? "Refund Rejected" : "Refund Processing",
        subtitle: isRefundRejected ? "Request declined" : "Admin reviewing transfer",
        icon: isRefundRejected ? <XCircle className="w-4 h-4 text-red-600" /> : <RotateCcw className="w-4 h-4 text-blue-600" />,
        isCompleted: isRefundProcessing || isRefundDone || isRefundRejected,
        isCurrent: isRefundProcessing,
        isError: isRefundRejected,
      },
      {
        id: "refunded",
        title: "Refund Completed",
        subtitle: order.refundedAt
          ? new Date(order.refundedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : isRefundDone
          ? "Amount transferred"
          : "Pending payout",
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
        isCompleted: isRefundDone,
        isCurrent: isRefundDone,
        timestamp: order.refundedAt,
      },
    ];
  };

  const steps = isRejected
    ? getRejectedSteps()
    : isCancelled
    ? getCancelledSteps()
    : isRefundFlow
    ? getRefundSteps()
    : getStandardSteps();

  return (
    <div className="w-full space-y-4">
      {/* Rejection Notice */}
      {isRejected && (
        <div className="p-4 bg-red-50/90 border border-red-200 rounded-xl space-y-1.5 text-xs text-red-900">
          <div className="flex items-center gap-2 font-bold text-red-800 text-sm">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-600" />
            Order Rejection Notice
          </div>
          <p className="pl-6 text-red-700">
            <strong>Reason:</strong> {order.rejectionReason || "Order could not be fulfilled by the seller."}
          </p>
          {order.rejectedAt && (
            <p className="pl-6 text-[11px] text-red-500 font-mono">
              Recorded: {new Date(order.rejectedAt).toLocaleString("en-IN")}
            </p>
          )}
        </div>
      )}

      {/* Cancellation Notice */}
      {isCancelled && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-xs text-rose-900">
          <div className="flex items-center gap-2 font-bold text-rose-800 text-sm">
            <XCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            Order Cancellation Notice
          </div>
          <p className="pl-6 text-rose-800">
            <strong>Cancellation Reason:</strong> {order.cancellationReason || "Cancelled by customer."}
          </p>
          {order.cancelledAt && (
            <p className="pl-6 text-[11px] text-rose-600 font-mono">
              Cancelled On: {new Date(order.cancelledAt).toLocaleString("en-IN")}
            </p>
          )}
          {order.paymentStatus === "PAID" && (
            <p className="pl-6 text-xs text-emerald-800 font-semibold pt-1">
              ✓ Refund requested for ₹{order.totalAmount.toFixed(2)}. Store admin will process the refund to your original payment method.
            </p>
          )}
        </div>
      )}

      {/* Refund Banner */}
      {isRefundFlow && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-bold text-amber-800 text-sm">
            <RotateCcw className="w-4 h-4 flex-shrink-0 text-amber-600" />
            Refund Status: <strong>{order.refundStatus || status}</strong>
          </div>
          <div className="pl-6 space-y-1 text-amber-800">
            {order.refundAmount !== undefined && (
              <p>
                <strong>Refund Amount:</strong> ₹{order.refundAmount.toFixed(2)}
              </p>
            )}
            {order.refundNotes && (
              <p className="italic">
                <strong>Notes:</strong> {order.refundNotes}
              </p>
            )}
            {order.refundedAt && (
              <p className="text-[11px] text-amber-700 font-mono">
                Processed On: {new Date(order.refundedAt).toLocaleString("en-IN")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Visual Timeline Stepper */}
      <div className="relative pl-6 space-y-6 sm:space-y-0 sm:pl-0 sm:grid sm:grid-flow-col sm:auto-cols-fr gap-2 pt-2">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;

          return (
            <div
              key={step.id}
              className="relative flex items-start sm:flex-col sm:items-center text-left sm:text-center group"
            >
              {/* Connecting line (Desktop) */}
              {!isLast && (
                <div
                  className={`hidden sm:block absolute top-4 left-1/2 w-full h-0.5 -z-0 transition-colors ${
                    step.isCompleted && steps[idx + 1]?.isCompleted
                      ? "bg-[#4a3b32]"
                      : "bg-[#e0d6c5]"
                  }`}
                />
              )}

              {/* Connecting line (Mobile) */}
              {!isLast && (
                <div
                  className={`sm:hidden absolute top-8 left-[-16px] w-0.5 h-full -z-0 transition-colors ${
                    step.isCompleted && steps[idx + 1]?.isCompleted
                      ? "bg-[#4a3b32]"
                      : "bg-[#e0d6c5]"
                  }`}
                />
              )}

              {/* Icon Node */}
              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all flex-shrink-0 -ml-10 sm:ml-0 ${
                  step.isError
                    ? "bg-rose-100 text-rose-700 ring-4 ring-rose-50 border border-rose-300"
                    : step.isCurrent
                    ? "bg-[#4a3b32] text-[#fbf9f5] ring-4 ring-[#e8ded0] shadow-sm scale-110"
                    : step.isCompleted
                    ? "bg-[#4a3b32] text-[#fbf9f5]"
                    : "bg-[#f4efe6] text-[#8c7a6b] border border-[#d6c7b2]"
                }`}
              >
                {step.icon}
              </div>

              {/* Step Info */}
              <div className="ml-4 sm:ml-0 sm:mt-3">
                <p
                  className={`text-xs font-bold tracking-tight ${
                    step.isError
                      ? "text-rose-700"
                      : step.isCurrent
                      ? "text-[#4a3b32] font-extrabold underline underline-offset-4 decoration-[#a38044]"
                      : step.isCompleted
                      ? "text-[#211f1c]"
                      : "text-[#8c7a6b]"
                  }`}
                >
                  {step.title}
                </p>
                {step.subtitle && (
                  <p className="text-[11px] text-[#6b5e52] mt-0.5 max-w-[130px] leading-tight sm:mx-auto">
                    {step.subtitle}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Courier & Tracking Details Box */}
      {order.trackingInfo?.trackingId && (
        <div className="mt-4 p-4 bg-[#f4efe6] border border-[#d6c7b2] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#4a3b32]">
              <Truck className="w-4 h-4 text-[#a38044]" />
              <span>Courier Partner: {order.trackingInfo.courier}</span>
            </div>
            <p className="text-[#6b5e52]">
              Tracking Number:{" "}
              <span className="font-mono font-bold text-[#211f1c] bg-white px-2 py-0.5 rounded border border-[#e0d6c5]">
                {order.trackingInfo.trackingId}
              </span>
            </p>
            {order.trackingInfo.shippingDate && (
              <p className="text-[#8c7a6b] text-[11px]">
                Shipment Date: {order.trackingInfo.shippingDate}
              </p>
            )}
            {order.trackingInfo.estimatedDelivery && (
              <p className="text-emerald-800 font-semibold text-[11px]">
                Estimated Delivery: {order.trackingInfo.estimatedDelivery}
              </p>
            )}
          </div>

          {order.trackingInfo.trackingUrl ? (
            <a
              href={order.trackingInfo.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] hover:bg-[#382b24] text-xs font-bold rounded-lg transition-colors shadow-sm"
            >
              <span>Track Live on Courier Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="text-[11px] text-[#8c7a6b] italic">
              Dispatched via {order.trackingInfo.courier}
            </span>
          )}
        </div>
      )}

      {/* Detailed Status History Log Trail */}
      {order.statusHistory && order.statusHistory.length > 0 && !compact && (
        <div className="mt-4 pt-3 border-t border-[#e8ded0] space-y-2">
          <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#8c7a6b] flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[#a38044]" />
            Status History & Activity Log
          </h5>
          <div className="space-y-1.5 text-xs">
            {order.statusHistory.map((item, i) => (
              <div
                key={i}
                className="p-2.5 bg-[#fbf9f5] border border-[#e8ded0] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#a38044]" />
                  <span className="font-bold text-[#211f1c]">{item.status}</span>
                  {item.note && (
                    <span className="text-[#6b5e52] text-[11px]">— {item.note}</span>
                  )}
                </div>
                <span className="text-[10px] text-[#8c7a6b] font-mono whitespace-nowrap pl-4 sm:pl-0">
                  {new Date(item.timestamp).toLocaleString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

