import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Truck, Upload, CheckCircle, ShieldCheck, ArrowLeft, QrCode } from "lucide-react";
import { useCart } from "../context/CartContext";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export const CheckoutPage: React.FC = () => {
  const { cartItems, cartSubtotal, clearCart } = useCart();
  const { user, siteSettings } = useAuth();
  const navigate = useNavigate();

  const deliveryCharge = cartSubtotal > 500 || cartSubtotal === 0 ? 0 : 50;
  const grandTotal = cartSubtotal + deliveryCharge;

  // Form State
  const [fullName, setFullName] = useState(user?.name || "");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [houseFlatNo, setHouseFlatNo] = useState("");
  const [streetArea, setStreetArea] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI">("UPI");
  const [transactionRef, setTransactionRef] = useState("");
  const [screenshotPreview, setScreenshotPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const upiId = siteSettings?.upiId || "thepanditsamir45@oksbi";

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

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartItems.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!fullName || !mobileNumber || !email || !houseFlatNo || !streetArea || !city || !state || !pinCode) {
      setError("Please fill out all required shipping address fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Create order
      const orderPayload = {
        customerInfo: {
          fullName,
          mobileNumber,
          email,
          houseFlatNo,
          streetArea,
          city,
          state,
          pinCode,
        },
        items: cartItems,
        paymentMethod,
      };

      const res = await api.createOrder(orderPayload);
      const createdOrder = res.order;

      // 2. If UPI and screenshot uploaded, upload proof
      if (paymentMethod === "UPI" && screenshotPreview) {
        let uploadedUrl = screenshotPreview;
        if (screenshotPreview.startsWith("data:")) {
          const uploadRes = await api.uploadImage(screenshotPreview);
          uploadedUrl = uploadRes.url;
        }

        await api.uploadPaymentProof(createdOrder.id, {
          screenshotUrl: uploadedUrl,
          transactionRef,
          customerName: fullName,
          amount: grandTotal,
        });
      }

      clearCart();
      navigate(`/orders/${createdOrder.id}`);
    } catch (err: any) {
      console.error("Order creation failed", err);
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems.length) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] py-20 px-4 text-center">
        <h2 className="font-serif text-2xl font-bold text-[#211f1c] mb-4">No Items to Checkout</h2>
        <button
          onClick={() => navigate("/shop")}
          className="px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#a38044]">
              Ink & Pages Store Checkout
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#211f1c] mt-1">
              Complete Your Order
            </h1>
          </div>

          <button
            onClick={() => navigate("/cart")}
            className="text-xs font-medium text-[#6b5e52] hover:text-[#211f1c] flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Delivery & Payment Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Customer Delivery Address */}
            <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-[#211f1c] mb-4 pb-3 border-b border-[#e8e2d5] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#a38044]" /> Shipping Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="For order updates & invoice"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    Flat / House No / Building *
                  </label>
                  <input
                    type="text"
                    required
                    value={houseFlatNo}
                    onChange={(e) => setHouseFlatNo(e.target.value)}
                    placeholder="e.g. Flat 302, Green Apartments"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    Street / Area / Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={streetArea}
                    onChange={(e) => setStreetArea(e.target.value)}
                    placeholder="e.g. Park Street, Near Metro Gate"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="6-digit PIN Code"
                    className="w-full px-3 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Payment Method Options */}
            <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-[#211f1c] mb-4 pb-3 border-b border-[#e8e2d5] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#a38044]" /> Payment Options
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {/* UPI Option */}
                <div
                  onClick={() => setPaymentMethod("UPI")}
                  className={`p-4 border rounded-lg cursor-pointer transition-all flex items-start gap-3 ${
                    paymentMethod === "UPI"
                      ? "border-[#4a3b32] bg-[#f2ebdf]/80 ring-1 ring-[#4a3b32]"
                      : "border-[#e0d6c5] bg-[#fbf9f5] hover:bg-[#f2ebdf]/40"
                  }`}
                >
                  <div className="mt-1">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "UPI"}
                      onChange={() => setPaymentMethod("UPI")}
                      className="text-[#4a3b32] focus:ring-[#4a3b32]"
                    />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm text-[#211f1c]">
                      Direct UPI / QR Transfer
                    </h4>
                    <p className="text-xs text-[#6b5e52] mt-0.5">
                      Pay via GPay, PhonePe, Paytm, BHIM using official Ink & Pages UPI ID.
                    </p>
                  </div>
                </div>

                {/* COD Option */}
                <div
                  onClick={() => setPaymentMethod("COD")}
                  className={`p-4 border rounded-lg cursor-pointer transition-all flex items-start gap-3 ${
                    paymentMethod === "COD"
                      ? "border-[#4a3b32] bg-[#f2ebdf]/80 ring-1 ring-[#4a3b32]"
                      : "border-[#e0d6c5] bg-[#fbf9f5] hover:bg-[#f2ebdf]/40"
                  }`}
                >
                  <div className="mt-1">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="text-[#4a3b32] focus:ring-[#4a3b32]"
                    />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm text-[#211f1c]">
                      Cash on Delivery (COD)
                    </h4>
                    <p className="text-xs text-[#6b5e52] mt-0.5">
                      Pay with cash upon door delivery.
                    </p>
                  </div>
                </div>
              </div>

              {/* UPI Payment Instructions Box */}
              {paymentMethod === "UPI" && (
                <div className="bg-[#f2ebdf] border border-[#e0d6c5] rounded-lg p-5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#e0d6c5]">
                    <div>
                      <span className="text-[11px] font-bold text-[#a38044] uppercase tracking-wider block">
                        Official Store UPI ID
                      </span>
                      <span className="font-mono text-base font-bold text-[#211f1c] select-all">
                        {upiId}
                      </span>
                    </div>

                    <div className="p-2 bg-white rounded border border-[#e0d6c5] text-center">
                      <QrCode className="w-8 h-8 text-[#4a3b32] mx-auto" />
                      <span className="text-[9px] font-bold text-[#8c7a6b] uppercase">Scan & Pay</span>
                    </div>
                  </div>

                  <div className="text-xs text-[#5e5246] space-y-1">
                    <p className="font-semibold text-[#211f1c]">Instructions:</p>
                    <ol className="list-decimal list-inside space-y-1 pl-1">
                      <li>Open GPay / PhonePe / Paytm / BHIM app.</li>
                      <li>Pay exact total amount: <strong className="text-[#211f1c]">₹{grandTotal.toFixed(2)}</strong> to <code className="bg-white px-1 py-0.5 rounded">{upiId}</code></li>
                      <li>Take a screenshot of the completed payment receipt.</li>
                      <li>Upload the screenshot below to get immediate Admin Verification.</li>
                    </ol>
                  </div>

                  <div className="pt-2 border-t border-[#e0d6c5] space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                        Transaction Reference / UTR Number (Optional)
                      </label>
                      <input
                        type="text"
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        placeholder="12-digit UTR or Transaction ID"
                        className="w-full px-3 py-1.5 bg-white border border-[#e0d6c5] rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#5e5246] uppercase mb-1">
                        Upload Payment Screenshot *
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotChange}
                        className="block w-full text-xs text-[#6b5e52] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#4a3b32] file:text-[#fbf9f5] hover:file:bg-[#382b24]"
                      />
                      {screenshotPreview && (
                        <div className="mt-3 flex items-center gap-3">
                          <img
                            src={screenshotPreview}
                            alt="Payment Receipt Preview"
                            className="w-16 h-16 object-cover rounded border border-[#e0d6c5]"
                          />
                          <span className="text-xs text-green-700 font-semibold flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" /> Screenshot attached
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Summary & Submit Button */}
          <div className="lg:col-span-1">
            <div className="bg-[#f2ebdf]/60 border border-[#e0d6c5] rounded-xl p-6 sticky top-24 space-y-6">
              <h2 className="font-serif text-xl font-bold text-[#211f1c] pb-3 border-b border-[#e0d6c5]">
                Order Items ({cartItems.length})
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-14 object-cover rounded bg-[#e0d6c5]"
                    />
                    <div className="flex-1">
                      <p className="font-bold text-[#211f1c] line-clamp-1">{item.title}</p>
                      <p className="text-[#6b5e52]">
                        Qty: {item.quantity} × ₹{item.price.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-bold text-[#211f1c]">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#e0d6c5] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#5e5246]">
                  <span>Subtotal</span>
                  <span>₹{cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#5e5246]">
                  <span>Delivery</span>
                  <span>{deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}</span>
                </div>
                <div className="flex justify-between font-serif text-lg font-bold text-[#211f1c] pt-2 border-t border-[#e0d6c5]">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="p-3 bg-[#e8ded0]/60 rounded-lg text-[11px] text-[#6b5e52] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#a38044] flex-shrink-0" />
                Your purchase is processed directly by Ink & Pages.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md shadow transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>Place Order (₹{grandTotal.toFixed(2)})</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
