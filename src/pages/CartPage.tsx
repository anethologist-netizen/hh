import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";

export const CartPage: React.FC = () => {
  const { cartItems, cartSubtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const deliveryCharge = cartSubtotal > 500 || cartSubtotal === 0 ? 0 : 50;
  const grandTotal = cartSubtotal + deliveryCharge;

  return (
    <div className="min-h-screen bg-[#fbf9f5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#a38044]">
              Shopping Basket
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#211f1c] mt-1">
              Your Ink & Pages Cart
            </h1>
          </div>

          <Link
            to="/shop"
            className="text-xs font-medium text-[#6b5e52] hover:text-[#211f1c] flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-[#f2ebdf]/50 border border-[#e8e2d5] rounded-xl p-12 text-center my-8">
            <ShoppingBag className="w-12 h-12 text-[#a38044] mx-auto mb-4 opacity-80" />
            <h3 className="font-serif text-2xl font-semibold text-[#211f1c] mb-2">
              Your cart is currently empty
            </h3>
            <p className="text-sm text-[#6b5e52] mb-6">
              Browse our literary collection to add books, poetry journals, or literary products.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#382b24] transition-colors"
            >
              Explore Shop Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl overflow-hidden divide-y divide-[#e8e2d5]">
                {cartItems.map((item) => (
                  <div key={item.productId} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={item.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"}
                      alt={item.title}
                      className="w-20 h-24 object-cover rounded bg-[#e8e2d5] flex-shrink-0"
                    />

                    <div className="flex-1 text-center sm:text-left">
                      <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                        {item.title}
                      </h3>
                      <p className="text-sm font-semibold text-[#a38044] mt-1">
                        ₹{item.price.toFixed(2)}
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-[#e0d6c5] rounded-md bg-[#f2ebdf] overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-[#5e5246] hover:bg-[#e0d6c5] transition-colors"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-[#211f1c]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1.5 text-[#5e5246] hover:bg-[#e0d6c5] transition-colors"
                          title="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right sm:w-24">
                      <span className="font-serif text-base font-bold text-[#211f1c]">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center px-2">
                <button
                  onClick={clearCart}
                  className="text-xs text-red-600 hover:underline font-medium"
                >
                  Clear Shopping Cart
                </button>
                <span className="text-xs text-[#8c7a6b]">
                  {cartItems.length} item{cartItems.length > 1 ? "s" : ""} in cart
                </span>
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-[#f2ebdf]/60 border border-[#e0d6c5] rounded-xl p-6 sticky top-24">
                <h2 className="font-serif text-xl font-bold text-[#211f1c] mb-4 pb-3 border-b border-[#e0d6c5]">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between text-[#5e5246]">
                    <span>Items Subtotal</span>
                    <span className="font-medium text-[#211f1c]">₹{cartSubtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-[#5e5246]">
                    <span>Standard Shipping</span>
                    <span>
                      {deliveryCharge === 0 ? (
                        <span className="text-green-700 font-semibold">FREE</span>
                      ) : (
                        `₹${deliveryCharge.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  {cartSubtotal > 0 && cartSubtotal < 500 && (
                    <p className="text-[11px] text-[#a38044] italic">
                      Add ₹{(500 - cartSubtotal).toFixed(2)} more for FREE Delivery!
                    </p>
                  )}

                  <div className="pt-3 border-t border-[#e0d6c5] flex justify-between font-serif text-lg font-bold text-[#211f1c]">
                    <span>Total Amount</span>
                    <span>₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate("/checkout")}
                  className="w-full py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4 text-[#d1b072]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
