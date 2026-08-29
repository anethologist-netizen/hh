import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle, Clock, AlertCircle, Upload, ArrowLeft, ShoppingBag, Truck, CreditCard } from "lucide-react";
import { api } from "../lib/api";
import { Order } from "../types";

export const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [screenshotPreview, setScreenshotPreview] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrder(id);
    }
  }, [id]);

  const fetchOrder = async (orderId: string) => {
    setLoading(true);
    try {
      const data = await api.getOrder(orderId);
      setOrder(data);
    } catch (err) {
      console.error("Failed to fetch order details", err);
      setError("Order not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !screenshotPreview) return;

    setUploading(true);
    try {
      let uploadedUrl = screenshotPreview;
      if (screenshotPreview.startsWith("data:")) {
        const uploadRes = await api.uploadImage(screenshotPreview);
        uploadedUrl = uploadRes.url;
      }

      const res = await api.uploadPaymentProof(order.id, {
        screenshotUrl: uploadedUrl,
        transactionRef,
        customerName: order.customerInfo.fullName,
        amount: order.totalAmount,
      });

      setOrder(res.order);
      setUploadSuccess(true);
      setScreenshotPreview("");
    } catch (err: any) {
      console.error("Failed to upload proof", err);
      alert(err.message || "Failed to upload screenshot.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#4a3b32] border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm text-[#8c7a6b]">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] py-20 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold text-[#211f1c] mb-2">Order Not Found</h2>
        <p className="text-sm text-[#6b5e52] mb-6">We couldn't locate this order.</p>
        <Link
          to="/shop"
          className="px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const getStatusBadge = () => {
    switch (order.orderStatus) {
      case "Confirmed":
      case "Shipped":
      case "Delivered":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
            <CheckCircle className="w-3.5 h-3.5" /> Order {order.orderStatus}
          </span>
        );
      case "Payment Verification":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Pending Payment Verification
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> {order.orderStatus || "Pending"}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Confirmation Card */}
        <div className="bg-[#f2ebdf]/80 border border-[#e0d6c5] rounded-xl p-8 text-center space-y-4">
          <CheckCircle className="w-12 h-12 text-[#a38044] mx-auto" />
          <span className="text-xs font-semibold uppercase tracking-widest text-[#a38044] block">
            Thank you for your order!
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#211f1c]">
            Order #{order.id}
          </h1>
          <div className="flex items-center justify-center gap-2">
            {getStatusBadge()}
            <span className="text-xs text-[#8c7a6b]">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Payment Verification Banner / Proof Upload */}
        {order.paymentMethod === "UPI" && order.paymentStatus === "UNPAID" && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-700 mt-0.5" />
              <div>
                <h3 className="font-serif font-bold text-amber-900 text-lg">
                  Action Required: Upload UPI Payment Receipt
                </h3>
                <p className="text-xs text-amber-800 mt-1">
                  Please transfer <strong>₹{order.totalAmount.toFixed(2)}</strong> to UPI ID:{" "}
                  <code className="bg-white px-2 py-0.5 rounded font-mono font-bold text-amber-900">
                    thepanditsamir45@oksbi
                  </code>{" "}
                  and upload the screenshot below for Admin approval.
                </p>
              </div>
            </div>

            <form onSubmit={handleUploadProof} className="space-y-4 pt-2 border-t border-amber-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-amber-900 uppercase mb-1">
                    Transaction / UTR ID
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="Enter UTR reference"
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-amber-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-amber-900 uppercase mb-1">
                    Select Screenshot *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={handleScreenshotChange}
                    className="block w-full text-xs text-amber-800 file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-amber-800 file:text-white"
                  />
                </div>
              </div>

              {screenshotPreview && (
                <div className="flex items-center gap-3">
                  <img
                    src={screenshotPreview}
                    alt="Receipt preview"
                    className="w-16 h-16 object-cover rounded border border-amber-300"
                  />
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-5 py-2 bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold uppercase tracking-wider rounded shadow transition-all flex items-center gap-2"
                  >
                    {uploading ? "Submitting..." : "Submit Receipt for Approval"}
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Upload Success message */}
        {uploadSuccess && (
          <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Your payment receipt has been submitted! Admin will verify and confirm your order shortly.
          </div>
        )}

        {/* Order Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Shipping Address */}
          <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl p-6">
            <h3 className="font-serif font-bold text-lg text-[#211f1c] mb-3 flex items-center gap-2 border-b border-[#e8e2d5] pb-2">
              <Truck className="w-4 h-4 text-[#a38044]" /> Shipping Details
            </h3>
            <div className="text-xs text-[#5e5246] space-y-1">
              <p className="font-bold text-[#211f1c] text-sm">{order.customerInfo.fullName}</p>
              <p>Phone: {order.customerInfo.mobileNumber}</p>
              <p>Email: {order.customerInfo.email}</p>
              <p className="pt-2 border-t border-[#f2ebdf]">
                {order.customerInfo.houseFlatNo}, {order.customerInfo.streetArea}
              </p>
              <p>
                {order.customerInfo.city}, {order.customerInfo.state} - {order.customerInfo.pinCode}
              </p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl p-6">
            <h3 className="font-serif font-bold text-lg text-[#211f1c] mb-3 flex items-center gap-2 border-b border-[#e8e2d5] pb-2">
              <CreditCard className="w-4 h-4 text-[#a38044]" /> Payment Information
            </h3>
            <div className="text-xs text-[#5e5246] space-y-2">
              <div className="flex justify-between">
                <span>Method:</span>
                <span className="font-bold text-[#211f1c]">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Status:</span>
                <span className="font-bold text-[#4a3b32]">{order.paymentStatus}</span>
              </div>
              {order.paymentProof && (
                <div className="pt-2 border-t border-[#f2ebdf]">
                  <p className="font-semibold text-[#211f1c] mb-1">Uploaded Proof:</p>
                  <a
                    href={order.paymentProof.screenshotUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#a38044] underline font-medium"
                  >
                    View Submitted Screenshot
                  </a>
                  {order.paymentProof.adminNotes && (
                    <p className="text-red-700 mt-1 italic">Note: {order.paymentProof.adminNotes}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ordered Items Table */}
        <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl p-6">
          <h3 className="font-serif font-bold text-lg text-[#211f1c] mb-4 pb-2 border-b border-[#e8e2d5]">
            Purchased Items
          </h3>

          <div className="divide-y divide-[#e8e2d5]">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-14 object-cover rounded bg-[#e8e2d5]"
                  />
                  <div>
                    <p className="font-bold text-[#211f1c] text-sm">{item.title}</p>
                    <p className="text-[#6b5e52]">Quantity: {item.quantity}</p>
                  </div>
                </div>

                <span className="font-serif text-sm font-bold text-[#211f1c]">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#e8e2d5] text-xs space-y-1 text-right">
            <p className="text-[#6b5e52]">Subtotal: ₹{order.subtotal.toFixed(2)}</p>
            <p className="text-[#6b5e52]">Delivery: ₹{order.deliveryCharge.toFixed(2)}</p>
            <p className="font-serif text-base font-bold text-[#211f1c] pt-1">
              Total Amount: ₹{order.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link
            to={`/orders?id=${order.id}`}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-[#382b24] transition-colors shadow-sm"
          >
            <Truck className="w-4 h-4 text-[#d1b072]" /> Track Order Live
          </Link>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#f4efe6] hover:bg-[#eae1d2] border border-[#d6c7b2] text-[#4a3b32] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
          >
            Go to Customer Profile
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#4a3b32] text-[#4a3b32] hover:bg-[#f2ebdf] text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-[#a38044]" /> Return to Shop
          </Link>
        </div>
      </div>
    </div>
  );
};
