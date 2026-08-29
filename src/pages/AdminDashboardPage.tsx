import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  Users,
  Feather,
  Compass,
  BookOpen,
  Heart,
  Bookmark,
  MessageSquare,
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  ExternalLink,
  BarChart3,
  Sparkles,
  Layers,
  Tag as TagIcon,
  Upload,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Truck,
  AlertTriangle,
  RotateCcw,
  Eye,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Package,
  Clock,
  XCircle,
  AlertCircle,
  RefreshCw,
  CreditCard,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Author, Poem, Story, Book, User, Comment, Category, Tag, SiteSettings, AdminAnalytics, Product, Order, OrderStatus, PaymentStatus, RefundStatus } from "../types";
import { ShoppingBag, ShoppingCart, CreditCard as PaymentIcon } from "lucide-react";
import { OrderTimeline } from "../components/OrderTimeline";

export const AdminDashboardPage: React.FC = () => {
  const { user, siteSettings, refreshSiteSettings } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "orders"
    | "payments"
    | "products"
    | "poems"
    | "stories"
    | "books"
    | "authors"
    | "users"
    | "comments"
    | "categories"
    | "tags"
    | "settings"
    | "analytics"
  >("dashboard");

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [poems, setPoems] = useState<Poem[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Order[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminComments, setAdminComments] = useState<Comment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [siteSettingsForm, setSiteSettingsForm] = useState<Partial<SiteSettings>>(siteSettings || {});

  useEffect(() => {
    if (siteSettings && Object.keys(siteSettings).length > 0) {
      setSiteSettingsForm((prev) => ({ ...siteSettings, ...prev }));
    }
  }, [siteSettings]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  // Modals / Forms State
  const [editingAuthor, setEditingAuthor] = useState<Partial<Author> | null>(null);
  const [editingPoem, setEditingPoem] = useState<Partial<Poem> | null>(null);
  const [editingStory, setEditingStory] = useState<Partial<Story> | null>(null);
  const [editingBook, setEditingBook] = useState<Partial<Book> | null>(null);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTagName, setNewTagName] = useState("");

  // Order Management Filter & Search States
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<string>("ALL");
  const [orderViewMode, setOrderViewMode] = useState<"cards" | "table">("cards");
  const [expandedOrderTimelines, setExpandedOrderTimelines] = useState<{ [key: string]: boolean }>({});

  // Order Action Modals State
  const [rejectModalOrder, setRejectModalOrder] = useState<Order | null>(null);
  const [rejectReasonText, setRejectReasonText] = useState("");
  const [rejectingInProgress, setRejectingInProgress] = useState(false);

  const [trackingModalOrder, setTrackingModalOrder] = useState<Order | null>(null);
  const [trackingForm, setTrackingForm] = useState({
    trackingId: "",
    courier: "India Post",
    customCourier: "",
    trackingUrl: "",
    shippingDate: new Date().toISOString().split("T")[0],
    estimatedDelivery: "",
    updateStatusToShipped: true,
  });
  const [savingTrackingInProgress, setSavingTrackingInProgress] = useState(false);

  const [refundModalOrder, setRefundModalOrder] = useState<Order | null>(null);
  const [refundForm, setRefundForm] = useState({
    refundAmount: 0,
    refundNotes: "",
    refundStatus: "Refund Processing" as RefundStatus,
    isCompleted: false,
  });
  const [refundingInProgress, setRefundingInProgress] = useState(false);

  const [statusModalOrder, setStatusModalOrder] = useState<Order | null>(null);
  const [statusForm, setStatusForm] = useState({
    orderStatus: "Pending" as OrderStatus,
    paymentStatus: "UNPAID" as PaymentStatus,
    notes: "",
  });
  const [updatingStatusInProgress, setUpdatingStatusInProgress] = useState(false);

  // Upload & Image Management States
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [uploadingAuthorImage, setUploadingAuthorImage] = useState(false);
  const [authorImageError, setAuthorImageError] = useState(false);
  const [showCustomAuthorUrlInput, setShowCustomAuthorUrlInput] = useState(false);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showCustomLogoUrlInput, setShowCustomLogoUrlInput] = useState(false);

  const logoFileInputRef = React.useRef<HTMLInputElement>(null);
  const authorFileInputRef = React.useRef<HTMLInputElement>(null);
  const poemFileInputRef = React.useRef<HTMLInputElement>(null);

  const [uploadingPoemCover, setUploadingPoemCover] = useState(false);
  const [poemCoverError, setPoemCoverError] = useState(false);

  // Poetry Cover Image File Upload Handler
  const handlePoemCoverFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WEBP, GIF, SVG, etc.)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Cover image file size must be less than 10MB");
      return;
    }

    setUploadingPoemCover(true);
    setPoemCoverError(false);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          // Upload to durable cloud/backend storage
          const res = await api.uploadImage(base64);
          const permanentUrl = res.url;

          setEditingPoem((prev) => {
            if (!prev) return null;
            const updated = { ...prev, coverImage: permanentUrl };
            if (prev.id) {
              // Update database only after upload succeeds
              api.updatePoem(prev.id, updated).then(() => {
                loadAdminData();
              }).catch(console.error);
            }
            return updated;
          });
          setMsg("Poetry cover image uploaded and permanently saved to the database!");
        } catch (err: any) {
          console.error("Poetry cover image upload error:", err);
          alert(err.message || "Failed to upload poetry cover image. Please try again.");
          setPoemCoverError(true);
        } finally {
          setUploadingPoemCover(false);
          if (poemFileInputRef.current) {
            poemFileInputRef.current.value = "";
          }
        }
      };
      reader.onerror = () => {
        alert("Failed to read image file from device");
        setUploadingPoemCover(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      alert("Upload failed. Please try again.");
      setUploadingPoemCover(false);
    }
  };

  // Logo File Upload Handler
  const handleLogoFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WEBP, SVG, GIF)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image file size must be less than 5MB");
      return;
    }

    setUploadingLogo(true);
    setLogoImageError(false);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const res = await api.uploadImage(base64);
          const updatedSettings = { ...siteSettingsForm, logoUrl: res.url };
          setSiteSettingsForm(updatedSettings);
          // Automatically commit new logo to backend and Firestore immediately
          await api.updateAdminSettings(updatedSettings);
          await refreshSiteSettings();
          setMsg("Website logo image uploaded and permanently saved to the database!");
        } catch (err: any) {
          console.error("Logo upload error:", err);
          alert(err.message || "Failed to upload website logo image");
        } finally {
          setUploadingLogo(false);
        }
      };
      reader.onerror = () => {
        alert("Failed to read image file");
        setUploadingLogo(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      alert("Upload failed");
      setUploadingLogo(false);
    }
  };

  // Author Image File Upload Handler
  const handleAuthorFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WEBP, GIF, etc.)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image file size must be less than 5MB");
      return;
    }

    setUploadingAuthorImage(true);
    setAuthorImageError(false);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const res = await api.uploadImage(base64);
          setEditingAuthor((prev) => {
            if (!prev) return null;
            const updated = { ...prev, profileImage: res.url };
            if (prev.id) {
              api.updateAuthor(prev.id, updated).then(() => {
                loadAdminData();
              }).catch(console.error);
            }
            return updated;
          });
          setMsg("Author profile photo uploaded and permanently saved to the database!");
        } catch (err: any) {
          console.error("Author image upload error:", err);
          alert(err.message || "Failed to upload author photo");
        } finally {
          setUploadingAuthorImage(false);
        }
      };
      reader.onerror = () => {
        alert("Failed to read image file");
        setUploadingAuthorImage(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      alert("Upload failed");
      setUploadingAuthorImage(false);
    }
  };

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [
        aStats,
        aList,
        pList,
        sList,
        bList,
        prodList,
        ordList,
        payList,
        uList,
        cList,
        catList,
        tagList,
        settingsData
      ] = await Promise.all([
        api.getAdminAnalytics(),
        api.getAuthors(),
        api.getPoems(),
        api.getStories(),
        api.getBooks(),
        api.getProducts(),
        api.getAdminOrders(),
        api.getAdminPayments(),
        api.getAdminUsers(),
        api.getAdminComments(),
        api.getCategories(),
        api.getTags(),
        api.getSiteSettings()
      ]);

      setAnalytics(aStats);
      setAuthors(aList);
      setPoems(pList);
      setStories(sList);
      setBooks(bList);
      setProducts(prodList || []);
      setOrders(ordList || []);
      setPayments(payList || []);
      setAdminUsers(uList);
      setAdminComments(cList);
      setCategories(catList);
      setTags(tagList);
      setSiteSettingsForm(settingsData);
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "ADMIN") {
      loadAdminData();
    }
  }, [user, navigate]);

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <Shield className="w-12 h-12 text-red-600 mb-3" />
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Admin Access Restricted</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">You must be logged in as an Administrator to access this area.</p>
        <Link to="/login" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Sign In
        </Link>
      </div>
    );
  }

  // Author Save Handler
  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAuthor) return;
    if (!editingAuthor.fullName || !editingAuthor.fullName.trim()) {
      alert("Author full name is required.");
      return;
    }
    setSavingAuthor(true);
    setMsg("");
    try {
      if (editingAuthor.id) {
        await api.updateAuthor(editingAuthor.id, editingAuthor);
        setMsg(`Author "${editingAuthor.fullName}" saved successfully.`);
      } else {
        await api.createAuthor(editingAuthor);
        setMsg(`Author "${editingAuthor.fullName}" created successfully.`);
      }
      setEditingAuthor(null);
      await loadAdminData();
    } catch (err: any) {
      console.error("Failed to save author:", err);
      alert(err.message || "Could not save author. Please try again.");
    } finally {
      setSavingAuthor(false);
    }
  };

  // Poem Save Handler
  const handleSavePoem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPoem) return;
    try {
      if (editingPoem.id) {
        await api.updatePoem(editingPoem.id, editingPoem);
      } else {
        await api.createPoem(editingPoem);
      }
      setEditingPoem(null);
      setMsg("Poem saved successfully");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to save poem");
    }
  };

  // Story Save Handler
  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;
    try {
      if (editingStory.id) {
        await api.updateStory(editingStory.id, editingStory);
      } else {
        await api.createStory(editingStory);
      }
      setEditingStory(null);
      setMsg("Story saved successfully");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to save story");
    }
  };

  // Product Save Handler
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      if (editingProduct.id) {
        await api.updateProduct(editingProduct.id, editingProduct);
      } else {
        await api.createProduct(editingProduct);
      }
      setEditingProduct(null);
      setMsg("Product saved successfully");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to save product");
    }
  };

  // Book Save Handler
  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    try {
      if (editingBook.id) {
        await api.updateBook(editingBook.id, editingBook);
      } else {
        await api.createBook(editingBook);
      }
      setEditingBook(null);
      setMsg("Book saved successfully");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to save book");
    }
  };

  // Order Action Handlers
  const handleAcceptOrder = async (order: Order) => {
    if (!confirm(`Are you sure you want to ACCEPT order #${order.id} for ${order.customerInfo.fullName}?`)) return;
    try {
      const res = await api.acceptOrder(order.id);
      setMsg(res.message || `Order #${order.id} has been accepted.`);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to accept order");
    }
  };

  const handleOpenRejectModal = (order: Order) => {
    setRejectModalOrder(order);
    setRejectReasonText("");
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalOrder) return;
    if (!rejectReasonText.trim()) {
      alert("Please provide a reason for rejecting this order.");
      return;
    }
    setRejectingInProgress(true);
    try {
      const res = await api.rejectOrder(rejectModalOrder.id, rejectReasonText.trim());
      setMsg(res.message || `Order #${rejectModalOrder.id} has been rejected.`);
      setRejectModalOrder(null);
      setRejectReasonText("");
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to reject order");
    } finally {
      setRejectingInProgress(false);
    }
  };

  const handleOpenTrackingModal = (order: Order) => {
    setTrackingModalOrder(order);
    const existingCourier = order.trackingInfo?.courier || "India Post";
    const knownCouriers = ["India Post", "Blue Dart", "Delhivery", "DTDC", "Shadowfax", "Xpressbees", "Ekart"];
    const isKnown = knownCouriers.includes(existingCourier);
    
    setTrackingForm({
      trackingId: order.trackingInfo?.trackingId || "",
      courier: isKnown ? existingCourier : "Other",
      customCourier: isKnown ? "" : existingCourier,
      trackingUrl: order.trackingInfo?.trackingUrl || "",
      shippingDate: order.trackingInfo?.shippingDate || new Date().toISOString().split("T")[0],
      estimatedDelivery: order.trackingInfo?.estimatedDelivery || "",
      updateStatusToShipped: order.orderStatus !== "Delivered",
    });
  };

  const handleConfirmTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingModalOrder) return;
    if (!trackingForm.trackingId.trim()) {
      alert("Tracking ID is required.");
      return;
    }

    const chosenCourier = trackingForm.courier === "Other"
      ? (trackingForm.customCourier.trim() || "Courier")
      : trackingForm.courier;

    setSavingTrackingInProgress(true);
    try {
      const res = await api.saveTracking(trackingModalOrder.id, {
        trackingId: trackingForm.trackingId.trim(),
        courier: chosenCourier,
        trackingUrl: trackingForm.trackingUrl.trim() || undefined,
        shippingDate: trackingForm.shippingDate || undefined,
        estimatedDelivery: trackingForm.estimatedDelivery.trim() || undefined,
        updateStatusToShipped: trackingForm.updateStatusToShipped,
      });
      setMsg(res.message || `Tracking details saved for Order #${trackingModalOrder.id}`);
      setTrackingModalOrder(null);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to save tracking details");
    } finally {
      setSavingTrackingInProgress(false);
    }
  };

  const handleOpenRefundModal = (order: Order) => {
    setRefundModalOrder(order);
    setRefundForm({
      refundAmount: order.refundAmount || order.totalAmount,
      refundNotes: order.refundNotes || `Refund for order #${order.id}`,
      refundStatus: (order.refundStatus === "Refunded" ? "Refunded" : "Refund Processing") as RefundStatus,
      isCompleted: order.refundStatus === "Refunded",
    });
  };

  const handleConfirmRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundModalOrder) return;
    if (refundForm.refundAmount <= 0) {
      alert("Please enter a valid refund amount.");
      return;
    }

    setRefundingInProgress(true);
    try {
      const res = await api.processRefund(refundModalOrder.id, {
        refundAmount: Number(refundForm.refundAmount),
        refundNotes: refundForm.refundNotes.trim(),
        refundStatus: refundForm.isCompleted ? "Refunded" : "Refund Processing",
        isCompleted: refundForm.isCompleted,
      });
      setMsg(res.message || `Refund recorded for Order #${refundModalOrder.id}`);
      setRefundModalOrder(null);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to process refund");
    } finally {
      setRefundingInProgress(false);
    }
  };

  const handleOpenStatusModal = (order: Order) => {
    setStatusModalOrder(order);
    setStatusForm({
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      notes: "",
    });
  };

  const handleConfirmStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalOrder) return;
    setUpdatingStatusInProgress(true);
    try {
      await api.updateOrderStatus(statusModalOrder.id, {
        orderStatus: statusForm.orderStatus,
        paymentStatus: statusForm.paymentStatus,
        notes: statusForm.notes.trim() || undefined,
      });
      setMsg(`Order #${statusModalOrder.id} status updated to ${statusForm.orderStatus}`);
      setStatusModalOrder(null);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to update order status");
    } finally {
      setUpdatingStatusInProgress(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm(`Are you sure you want to permanently delete order #${orderId}? This cannot be undone.`)) return;
    try {
      await api.deleteOrder(orderId);
      setMsg(`Order #${orderId} deleted successfully.`);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to delete order");
    }
  };

  const toggleOrderTimeline = (orderId: string) => {
    setExpandedOrderTimelines((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  // Order Status Update Handler (Quick dropdown)
  const handleUpdateOrderStatus = async (orderId: string, orderStatus: string, paymentStatus?: string) => {
    try {
      await api.updateOrderStatus(orderId, { orderStatus, paymentStatus });
      setMsg(`Order status updated to ${orderStatus}`);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to update order status");
    }
  };

  // Approve Payment Handler
  const handleApprovePayment = async (orderId: string) => {
    try {
      await api.approvePayment(orderId);
      setMsg("Payment approved and order confirmed!");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to approve payment");
    }
  };

  // Reject Payment Handler
  const handleRejectPayment = async (orderId: string) => {
    const notes = prompt("Enter reason for rejecting payment screenshot:");
    if (notes === null) return;
    try {
      await api.rejectPayment(orderId, notes);
      setMsg("Payment rejected.");
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to reject payment");
    }
  };

  const [savingSettings, setSavingSettings] = useState(false);
  const [logoImageError, setLogoImageError] = useState(false);

  // Settings Save Handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteSettingsForm.siteName || !siteSettingsForm.siteName.trim()) {
      alert("Website name is required.");
      return;
    }
    setSavingSettings(true);
    setMsg("");
    try {
      await api.updateAdminSettings(siteSettingsForm);
      await refreshSiteSettings();
      setMsg("Website settings saved successfully.");
      await loadAdminData();
    } catch (err: any) {
      console.error("Failed to save settings:", err);
      alert(err.message || "Could not save website settings. Please try again.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="bg-[#1f1b18] text-[#fbf9f5] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest font-bold text-[#c5a059] flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> Administration Portal
            </span>
            <h1 className="font-serif text-3xl font-bold">Ink & Pages Admin</h1>
            <p className="text-xs text-[#a3988e]">Manage Authors, Poetry, Short Stories, Books & Site Configuration</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs bg-[#2d2824] border border-[#423932] px-3 py-1.5 rounded text-[#c5a059] font-mono">
              Logged as: {user.email}
            </span>
          </div>
        </div>

        {msg && (
          <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs rounded-lg flex justify-between items-center">
            <span>{msg}</span>
            <button onClick={() => setMsg("")} className="font-bold">✕</button>
          </div>
        )}

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-[#e0d6c5] pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "dashboard" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "orders" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "payments" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <PaymentIcon className="w-3.5 h-3.5" /> Payments ({payments.filter((p) => p.paymentStatus === "PENDING_VERIFICATION").length})
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "products" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab("poems")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "poems" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Feather className="w-3.5 h-3.5" /> Poems ({poems.length})
          </button>
          <button
            onClick={() => setActiveTab("stories")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "stories" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> Stories ({stories.length})
          </button>
          <button
            onClick={() => setActiveTab("books")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "books" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Books ({books.length})
          </button>
          <button
            onClick={() => setActiveTab("authors")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "authors" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Authors ({authors.length})
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "users" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Users ({adminUsers.length})
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "comments" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Comments ({adminComments.length})
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "categories" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab("tags")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "tags" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <TagIcon className="w-3.5 h-3.5" /> Tags ({tags.length})
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "settings" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <SettingsIcon className="w-3.5 h-3.5" /> Settings
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "analytics" ? "bg-[#4a3b32] text-[#fbf9f5]" : "bg-[#f4efe6] text-[#5e5246] hover:bg-[#e8ded0]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Analytics
          </button>
        </div>

        {/* TAB 2: ORDERS MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Header & Metrics */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0d6c5] pb-4">
              <div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#a38044]">
                  E-Commerce Operations
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#211f1c]">
                  Order Management & Tracking ({orders.length})
                </h2>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-2">
                <div className="bg-[#f4efe6] p-1 rounded-lg border border-[#e0d6c5] flex items-center gap-1 text-xs">
                  <button
                    onClick={() => setOrderViewMode("cards")}
                    className={`px-3 py-1.5 rounded-md font-bold transition-colors ${
                      orderViewMode === "cards"
                        ? "bg-[#4a3b32] text-[#fbf9f5] shadow-sm"
                        : "text-[#6b5e52] hover:text-[#211f1c]"
                    }`}
                  >
                    Card View
                  </button>
                  <button
                    onClick={() => setOrderViewMode("table")}
                    className={`px-3 py-1.5 rounded-md font-bold transition-colors ${
                      orderViewMode === "table"
                        ? "bg-[#4a3b32] text-[#fbf9f5] shadow-sm"
                        : "text-[#6b5e52] hover:text-[#211f1c]"
                    }`}
                  >
                    Table View
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#8c7a6b] tracking-wider">Total Orders</span>
                <p className="font-serif text-xl font-bold text-[#211f1c]">{orders.length}</p>
              </div>
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">Pending</span>
                <p className="font-serif text-xl font-bold text-amber-800">
                  {orders.filter((o) => o.orderStatus === "Pending" || (o.orderStatus as any) === "Payment Verification").length}
                </p>
              </div>
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">In Fulfillment</span>
                <p className="font-serif text-xl font-bold text-blue-800">
                  {orders.filter((o) => ["Accepted", "Processing", "Shipped", "Out for Delivery"].includes(o.orderStatus)).length}
                </p>
              </div>
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Delivered</span>
                <p className="font-serif text-xl font-bold text-emerald-800">
                  {orders.filter((o) => o.orderStatus === "Delivered").length}
                </p>
              </div>
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-rose-700 tracking-wider">Declined/Refunds</span>
                <p className="font-serif text-xl font-bold text-rose-800">
                  {orders.filter((o) => ["Rejected", "Cancelled", "Refund Requested", "Refund Processing", "Refunded"].includes(o.orderStatus)).length}
                </p>
              </div>
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#a38044] tracking-wider">Gross Sales</span>
                <p className="font-serif text-xl font-bold text-[#4a3b32]">
                  ₹{orders.reduce((sum, o) => o.orderStatus !== "Rejected" && o.orderStatus !== "Cancelled" ? sum + o.totalAmount : sum, 0).toFixed(0)}
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-[#f4efe6] border border-[#e0d6c5] rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#8c7a6b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Order ID, Customer Name, Email, Phone, City, PIN..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-[#d6c7b2] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-white border border-[#d6c7b2] rounded-lg text-xs text-[#211f1c] font-medium focus:outline-none"
                >
                  <option value="ALL">All Order Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Refund Requested">Refund Requested</option>
                  <option value="Refund Processing">Refund Processing</option>
                  <option value="Refunded">Refunded</option>
                </select>

                {/* Payment Filter */}
                <select
                  value={orderPaymentFilter}
                  onChange={(e) => setOrderPaymentFilter(e.target.value)}
                  className="px-3 py-2 bg-white border border-[#d6c7b2] rounded-lg text-xs text-[#211f1c] font-medium focus:outline-none"
                >
                  <option value="ALL">All Payment Statuses</option>
                  <option value="PAID">PAID</option>
                  <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
                  <option value="UNPAID">UNPAID</option>
                  <option value="REJECTED">REJECTED</option>
                </select>

                {(orderSearchQuery || orderStatusFilter !== "ALL" || orderPaymentFilter !== "ALL") && (
                  <button
                    onClick={() => {
                      setOrderSearchQuery("");
                      setOrderStatusFilter("ALL");
                      setOrderPaymentFilter("ALL");
                    }}
                    className="px-2.5 py-2 bg-[#e0d6c5] hover:bg-[#d6c7b2] text-[#4a3b32] rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Orders Render (Cards or Table) */}
            {(() => {
              const filteredOrders = orders.filter((ord) => {
                // Search filter
                const q = orderSearchQuery.toLowerCase().trim();
                const matchesSearch =
                  !q ||
                  ord.id.toLowerCase().includes(q) ||
                  ord.customerInfo.fullName.toLowerCase().includes(q) ||
                  ord.customerInfo.email.toLowerCase().includes(q) ||
                  ord.customerInfo.mobileNumber.includes(q) ||
                  ord.customerInfo.city.toLowerCase().includes(q) ||
                  ord.customerInfo.pinCode.includes(q) ||
                  (ord.trackingInfo?.trackingId && ord.trackingInfo.trackingId.toLowerCase().includes(q)) ||
                  (ord.trackingInfo?.courier && ord.trackingInfo.courier.toLowerCase().includes(q));

                // Status filter
                const matchesStatus =
                  orderStatusFilter === "ALL" ||
                  ord.orderStatus === orderStatusFilter ||
                  (orderStatusFilter === "Pending" && (ord.orderStatus as any) === "Payment Verification");

                // Payment filter
                const matchesPayment =
                  orderPaymentFilter === "ALL" || ord.paymentStatus === orderPaymentFilter;

                return matchesSearch && matchesStatus && matchesPayment;
              });

              if (filteredOrders.length === 0) {
                return (
                  <div className="p-12 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl space-y-3">
                    <Package className="w-10 h-10 text-[#8c7a6b] mx-auto opacity-50" />
                    <p className="text-sm font-bold text-[#211f1c]">No customer orders found</p>
                    <p className="text-xs text-[#8c7a6b]">
                      Try changing your search keywords or clearing the active filters.
                    </p>
                  </div>
                );
              }

              if (orderViewMode === "table") {
                return (
                  <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-x-auto shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#e8ded0] font-semibold text-[#4a3b32] uppercase tracking-wider">
                        <tr>
                          <th className="p-3">Order ID & Date</th>
                          <th className="p-3">Customer & Contact</th>
                          <th className="p-3">Destination</th>
                          <th className="p-3">Items</th>
                          <th className="p-3">Financials</th>
                          <th className="p-3">Payment</th>
                          <th className="p-3">Order Status</th>
                          <th className="p-3">Tracking</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e0d6c5]">
                        {filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-[#f2ebdf] transition-colors">
                            <td className="p-3">
                              <p className="font-mono font-bold text-[#211f1c]">#{ord.id}</p>
                              <p className="text-[10px] text-[#8c7a6b]">
                                {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </td>
                            <td className="p-3">
                              <p className="font-bold text-[#211f1c]">{ord.customerInfo.fullName}</p>
                              <p className="text-[11px] text-[#6b5e52]">{ord.customerInfo.mobileNumber}</p>
                              <p className="text-[10px] text-[#8c7a6b] truncate max-w-[120px]">{ord.customerInfo.email}</p>
                            </td>
                            <td className="p-3">
                              <p className="text-[11px] font-semibold text-[#211f1c]">{ord.customerInfo.city}, {ord.customerInfo.state}</p>
                              <p className="text-[10px] text-[#8c7a6b]">PIN: {ord.customerInfo.pinCode}</p>
                            </td>
                            <td className="p-3">
                              <span className="font-bold text-[#4a3b32]">{ord.items.length} item(s)</span>
                              <p className="text-[10px] text-[#8c7a6b] truncate max-w-[140px]">
                                {ord.items.map((i) => `${i.title || i.productName} (x${i.quantity})`).join(", ")}
                              </p>
                            </td>
                            <td className="p-3">
                              <p className="font-serif font-bold text-[#211f1c]">₹{ord.totalAmount.toFixed(2)}</p>
                              <p className="text-[10px] text-[#8c7a6b]">{ord.paymentMethod}</p>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                  ord.paymentStatus === "PAID"
                                    ? "bg-green-100 text-green-800 border-green-200"
                                    : ord.paymentStatus === "PENDING_VERIFICATION"
                                    ? "bg-amber-100 text-amber-800 border-amber-200"
                                    : "bg-red-100 text-red-800 border-red-200"
                                }`}
                              >
                                {ord.paymentStatus}
                              </span>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded text-[10px] font-bold border whitespace-nowrap ${
                                  ord.orderStatus === "Delivered"
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                    : ord.orderStatus === "Shipped" || ord.orderStatus === "Out for Delivery"
                                    ? "bg-sky-100 text-sky-800 border-sky-300"
                                    : ord.orderStatus === "Accepted" || ord.orderStatus === "Processing"
                                    ? "bg-blue-100 text-blue-800 border-blue-300"
                                    : ord.orderStatus === "Rejected" || ord.orderStatus === "Cancelled"
                                    ? "bg-rose-100 text-rose-800 border-rose-300"
                                    : ord.orderStatus.includes("Refund")
                                    ? "bg-amber-100 text-amber-800 border-amber-300"
                                    : "bg-[#f2ebdf] text-[#4a3b32] border-[#e0d6c5]"
                                }`}
                              >
                                {ord.orderStatus}
                              </span>
                            </td>
                            <td className="p-3">
                              {ord.trackingInfo?.trackingId ? (
                                <div>
                                  <span className="font-mono font-bold text-[10px] bg-white px-1.5 py-0.5 rounded border border-[#e0d6c5]">
                                    {ord.trackingInfo.trackingId}
                                  </span>
                                  <p className="text-[10px] text-[#6b5e52] mt-0.5">{ord.trackingInfo.courier}</p>
                                </div>
                              ) : (
                                <span className="text-[10px] text-[#8c7a6b] italic">No tracking</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                {ord.orderStatus === "Pending" && (
                                  <button
                                    onClick={() => handleAcceptOrder(ord)}
                                    title="Accept Order"
                                    className="px-2 py-1 bg-emerald-700 text-white rounded text-[10px] font-bold hover:bg-emerald-800 transition-colors"
                                  >
                                    Accept
                                  </button>
                                )}

                                {ord.orderStatus !== "Rejected" && ord.orderStatus !== "Cancelled" && (
                                  <button
                                    onClick={() => handleOpenRejectModal(ord)}
                                    title="Reject Order"
                                    className="px-2 py-1 bg-rose-700 text-white rounded text-[10px] font-bold hover:bg-rose-800 transition-colors"
                                  >
                                    Reject
                                  </button>
                                )}

                                <button
                                  onClick={() => handleOpenTrackingModal(ord)}
                                  title="Add/Edit Tracking"
                                  className="px-2 py-1 bg-[#4a3b32] text-white rounded text-[10px] font-bold hover:bg-[#382b24] transition-colors"
                                >
                                  Tracking
                                </button>

                                <button
                                  onClick={() => handleOpenStatusModal(ord)}
                                  title="Update Status"
                                  className="px-2 py-1 bg-[#f4efe6] border border-[#d6c7b2] text-[#4a3b32] rounded text-[10px] font-bold hover:bg-[#e8ded0] transition-colors"
                                >
                                  Status
                                </button>

                                <button
                                  onClick={() => handleOpenRefundModal(ord)}
                                  title="Process Refund"
                                  className="px-2 py-1 bg-amber-100 border border-amber-300 text-amber-900 rounded text-[10px] font-bold hover:bg-amber-200 transition-colors"
                                >
                                  Refund
                                </button>

                                <button
                                  onClick={() => setViewingOrder(ord)}
                                  title="View Full Details"
                                  className="px-2 py-1 bg-white border border-[#d6c7b2] text-[#211f1c] rounded text-[10px] font-bold hover:bg-[#f2ebdf]"
                                >
                                  Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              // CARDS VIEW (Detailed Order Management Card for each order)
              return (
                <div className="space-y-6">
                  {filteredOrders.map((ord) => {
                    const isTimelineOpen = expandedOrderTimelines[ord.id] ?? false;

                    return (
                      <div
                        key={ord.id}
                        className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl overflow-hidden shadow-sm transition-all hover:border-[#cfbfab]"
                      >
                        {/* Order Header Bar */}
                        <div className="bg-[#f4efe6] p-4 sm:p-5 border-b border-[#e0d6c5] flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
                                Order ID
                              </span>
                              <span className="font-mono font-bold text-sm text-[#211f1c]">
                                #{ord.id}
                              </span>
                            </div>

                            <div className="h-6 w-px bg-[#e0d6c5] hidden sm:block" />

                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b] block">
                                Order Date
                              </span>
                              <span className="text-xs font-semibold text-[#211f1c]">
                                {new Date(ord.createdAt).toLocaleDateString("en-IN", {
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
                                Final Amount
                              </span>
                              <span className="font-serif font-bold text-base text-[#211f1c]">
                                ₹{ord.totalAmount.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          {/* Status & Action Badges */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Order Status Badge */}
                            <span
                              className={`px-3 py-1 text-xs font-bold rounded-full border ${
                                ord.orderStatus === "Delivered"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                  : ord.orderStatus === "Shipped" || ord.orderStatus === "Out for Delivery"
                                  ? "bg-sky-100 text-sky-800 border-sky-300"
                                  : ord.orderStatus === "Accepted" || ord.orderStatus === "Processing"
                                  ? "bg-blue-100 text-blue-800 border-blue-300"
                                  : ord.orderStatus === "Rejected" || ord.orderStatus === "Cancelled"
                                  ? "bg-rose-100 text-rose-800 border-rose-300"
                                  : ord.orderStatus.includes("Refund")
                                  ? "bg-amber-100 text-amber-800 border-amber-300"
                                  : "bg-[#f2ebdf] text-[#4a3b32] border-[#e0d6c5]"
                              }`}
                            >
                              Status: {ord.orderStatus}
                            </span>

                            {/* Payment Status Badge */}
                            <span
                              className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                                ord.paymentStatus === "PAID"
                                  ? "bg-green-100 text-green-800 border-green-300"
                                  : ord.paymentStatus === "PENDING_VERIFICATION"
                                  ? "bg-amber-100 text-amber-800 border-amber-300"
                                  : "bg-red-100 text-red-800 border-red-300"
                              }`}
                            >
                              Payment: {ord.paymentStatus} ({ord.paymentMethod})
                            </span>

                            {/* Timeline toggle */}
                            <button
                              onClick={() => toggleOrderTimeline(ord.id)}
                              className="px-3 py-1 bg-white hover:bg-[#e8ded0] border border-[#d6c7b2] text-[#4a3b32] rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>{isTimelineOpen ? "Hide Timeline" : "View Timeline"}</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline Timeline Section */}
                        {isTimelineOpen && (
                          <div className="p-5 bg-[#fbf9f5] border-b border-[#e0d6c5] space-y-3 animate-fadeIn">
                            <h4 className="font-serif font-bold text-xs text-[#4a3b32] uppercase tracking-wider">
                              Visual Fulfillment Timeline
                            </h4>
                            <OrderTimeline order={ord} />
                          </div>
                        )}

                        {/* Order Body Details Grid */}
                        <div className="p-5 sm:p-6 space-y-6 text-xs">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            
                            {/* Left Column: Customer & Shipping Details (lg:col-span-4) */}
                            <div className="lg:col-span-4 space-y-4">
                              <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2.5">
                                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
                                  <Users className="w-3.5 h-3.5 text-[#a38044]" /> Customer Information
                                </h4>
                                <div className="space-y-1 text-[#5e5246]">
                                  <p className="font-bold text-sm text-[#211f1c]">{ord.customerInfo.fullName}</p>
                                  <p className="flex items-center gap-1.5">
                                    <Phone className="w-3 h-3 text-[#8c7a6b]" />
                                    <a href={`tel:${ord.customerInfo.mobileNumber}`} className="text-[#4a3b32] font-semibold hover:underline">
                                      {ord.customerInfo.mobileNumber}
                                    </a>
                                  </p>
                                  <p className="flex items-center gap-1.5">
                                    <Mail className="w-3 h-3 text-[#8c7a6b]" />
                                    <a href={`mailto:${ord.customerInfo.email}`} className="text-[#4a3b32] hover:underline truncate">
                                      {ord.customerInfo.email}
                                    </a>
                                  </p>
                                </div>
                              </div>

                              <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
                                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#a38044]" /> Shipping Address
                                </h4>
                                <div className="text-[#5e5246] space-y-0.5 leading-relaxed">
                                  <p className="text-[#211f1c]">
                                    {ord.customerInfo.houseFlatNo}, {ord.customerInfo.streetArea}
                                  </p>
                                  <p className="text-[#211f1c] font-semibold">
                                    {ord.customerInfo.city}, {ord.customerInfo.state} - {ord.customerInfo.pinCode}
                                  </p>
                                  {ord.customerInfo.landmark && (
                                    <p className="text-[11px] text-[#8c7a6b]">
                                      Landmark: {ord.customerInfo.landmark}
                                    </p>
                                  )}
                                  {ord.customerInfo.deliveryInstructions && (
                                    <p className="text-[11px] text-amber-800 italic pt-1 border-t border-[#f0e8dc]">
                                      Note: {ord.customerInfo.deliveryInstructions}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Middle Column: Ordered Products (lg:col-span-5) */}
                            <div className="lg:col-span-5 space-y-3">
                              <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32] flex items-center gap-1.5">
                                <Package className="w-3.5 h-3.5 text-[#a38044]" /> Ordered Products ({ord.items.length})
                              </h4>

                              <div className="divide-y divide-[#e8ded0] border border-[#e8ded0] rounded-xl overflow-hidden bg-[#fbf9f5]">
                                {ord.items.map((item, idx) => {
                                  const itemTitle = item.title || item.productName || "Product Item";
                                  return (
                                    <div key={idx} className="p-3 flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-3">
                                        <img
                                          src={
                                            item.image ||
                                            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80"
                                          }
                                          alt={itemTitle}
                                          className="w-10 h-12 object-cover rounded bg-[#e8ded0] border border-[#d6c7b2] flex-shrink-0"
                                        />
                                        <div>
                                          <p className="font-bold text-[#211f1c]">{itemTitle}</p>
                                          <p className="text-[11px] text-[#6b5e52]">
                                            Qty: <strong>{item.quantity}</strong> × ₹{item.price.toFixed(2)}
                                          </p>
                                        </div>
                                      </div>
                                      <span className="font-serif font-bold text-[#211f1c]">
                                        ₹{(item.price * item.quantity).toFixed(2)}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Rejection / Refund Notices if applicable */}
                              {ord.orderStatus === "Rejected" && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-1 text-red-900">
                                  <p className="font-bold flex items-center gap-1 text-red-800">
                                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" /> Rejection Reason:
                                  </p>
                                  <p className="pl-4 text-red-700">{ord.rejectionReason || "No reason recorded"}</p>
                                </div>
                              )}

                              {ord.refundStatus && ord.refundStatus !== "None" && (
                                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-amber-900">
                                  <p className="font-bold flex items-center gap-1 text-amber-800">
                                    <RotateCcw className="w-3.5 h-3.5 text-amber-600" /> Refund Status: {ord.refundStatus}
                                  </p>
                                  {ord.refundAmount ? <p className="pl-4">Amount: ₹{ord.refundAmount.toFixed(2)}</p> : null}
                                  {ord.refundNotes ? <p className="pl-4 italic">{ord.refundNotes}</p> : null}
                                </div>
                              )}
                            </div>

                            {/* Right Column: Financial Breakdown & Tracking Info (lg:col-span-3) */}
                            <div className="lg:col-span-3 space-y-4">
                              <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
                                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
                                  <CreditCard className="w-3.5 h-3.5 text-[#a38044]" /> Financial Breakdown
                                </h4>
                                <div className="space-y-1.5 text-[#5e5246]">
                                  <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span>₹{ord.subtotal.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Shipping Charge:</span>
                                    <span>
                                      {ord.deliveryCharge === 0 ? "FREE" : `₹${ord.deliveryCharge.toFixed(2)}`}
                                    </span>
                                  </div>
                                  {ord.discount ? (
                                    <div className="flex justify-between text-emerald-700">
                                      <span>Discount:</span>
                                      <span>-₹{ord.discount.toFixed(2)}</span>
                                    </div>
                                  ) : null}
                                  <div className="flex justify-between pt-1.5 border-t border-[#eae1d2] font-serif font-bold text-sm text-[#211f1c]">
                                    <span>Final Amount:</span>
                                    <span>₹{ord.totalAmount.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Tracking Summary Block */}
                              <div className="bg-[#fbf9f5] border border-[#e8ded0] rounded-xl p-4 space-y-2">
                                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32] flex items-center gap-1.5 border-b border-[#eae1d2] pb-1.5">
                                  <Truck className="w-3.5 h-3.5 text-[#a38044]" /> Courier & Shipping
                                </h4>
                                {ord.trackingInfo?.trackingId ? (
                                  <div className="space-y-1.5 text-[#5e5246]">
                                    <p>
                                      Courier: <strong>{ord.trackingInfo.courier}</strong>
                                    </p>
                                    <p>
                                      Tracking ID:{" "}
                                      <span className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-[#e0d6c5] text-[#211f1c]">
                                        {ord.trackingInfo.trackingId}
                                      </span>
                                    </p>
                                    {ord.trackingInfo.estimatedDelivery && (
                                      <p className="text-[11px] text-[#8c7a6b]">
                                        Est. Delivery: {ord.trackingInfo.estimatedDelivery}
                                      </p>
                                    )}
                                    {ord.trackingInfo.trackingUrl && (
                                      <a
                                        href={ord.trackingInfo.trackingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 mt-1 text-[#a38044] font-bold hover:underline"
                                      >
                                        <span>Track Shipment</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-[#8c7a6b] italic text-[11px]">
                                    No shipping details assigned yet. Click [Add/Edit Tracking] below.
                                  </p>
                                )}
                              </div>
                            </div>

                          </div>

                          {/* ACTION BUTTONS BAR */}
                          <div className="pt-4 border-t border-[#e0d6c5] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {/* 1. Accept Order Button */}
                              {ord.orderStatus === "Pending" && (
                                <button
                                  onClick={() => handleAcceptOrder(ord)}
                                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Accept Order</span>
                                </button>
                              )}

                              {/* 2. Reject Order Button */}
                              {ord.orderStatus !== "Rejected" && ord.orderStatus !== "Cancelled" && (
                                <button
                                  onClick={() => handleOpenRejectModal(ord)}
                                  className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Reject Order</span>
                                </button>
                              )}

                              {/* 3. Add / Edit Tracking Button */}
                              <button
                                onClick={() => handleOpenTrackingModal(ord)}
                                className="px-3.5 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                              >
                                <Truck className="w-3.5 h-3.5 text-[#d1b072]" />
                                <span>{ord.trackingInfo?.trackingId ? "Edit Tracking" : "Add Tracking"}</span>
                              </button>

                              {/* 4. Update Status Button */}
                              <button
                                onClick={() => handleOpenStatusModal(ord)}
                                className="px-3.5 py-2 bg-[#f4efe6] hover:bg-[#eae1d2] border border-[#d6c7b2] text-[#4a3b32] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                              >
                                <RefreshCw className="w-3.5 h-3.5 text-[#a38044]" />
                                <span>Update Status</span>
                              </button>

                              {/* 5. Refund Button (Completely separate button) */}
                              <button
                                onClick={() => handleOpenRefundModal(ord)}
                                className="px-3.5 py-2 bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                                <span>Refund</span>
                              </button>
                            </div>

                            {/* View Full Order Details / Delete */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setViewingOrder(ord)}
                                className="px-3 py-2 bg-white hover:bg-[#f2ebdf] border border-[#d6c7b2] text-[#211f1c] rounded-lg text-xs font-semibold flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#6b5e52]" />
                                <span>Full Modal</span>
                              </button>
                              <button
                                onClick={() => handleDeleteOrder(ord.id)}
                                title="Delete Order"
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

          </div>
        )}


        {/* TAB 3: PAYMENTS VERIFICATION */}
        {activeTab === "payments" && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">UPI Payments Verification</h2>

            {payments.length === 0 ? (
              <div className="p-8 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl text-sm text-[#8c7a6b]">
                No pending UPI payment receipts to verify.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {payments.map((ord) => (
                  <div key={ord.id} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-start border-b border-[#e0d6c5] pb-3">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#a38044]">#{ord.id}</span>
                        <h4 className="font-serif font-bold text-lg text-[#211f1c]">{ord.customerInfo.fullName}</h4>
                        <p className="text-xs text-[#8c7a6b]">{ord.customerInfo.mobileNumber} • {ord.customerInfo.email}</p>
                      </div>
                      <span className="font-serif font-bold text-lg text-[#211f1c]">
                        ₹{ord.totalAmount.toFixed(2)}
                      </span>
                    </div>

                    {ord.paymentProof ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-4 bg-white p-3 rounded border border-[#e0d6c5]">
                          <a href={ord.paymentProof.screenshotUrl} target="_blank" rel="noreferrer" className="flex-shrink-0">
                            <img
                              src={ord.paymentProof.screenshotUrl}
                              alt="Receipt"
                              className="w-16 h-20 object-cover rounded border"
                            />
                          </a>
                          <div className="text-xs space-y-1">
                            <p className="font-semibold text-[#211f1c]">Payment Receipt Uploaded</p>
                            <p className="text-[#8c7a6b]">UTR: {ord.paymentProof.transactionRef || "N/A"}</p>
                            <a
                              href={ord.paymentProof.screenshotUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#a38044] underline font-bold block"
                            >
                              Open Full Screenshot ↗
                            </a>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => handleApprovePayment(ord.id)}
                            className="flex-1 py-2 bg-green-700 hover:bg-green-800 text-white text-xs font-bold rounded flex items-center justify-center gap-1"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Approve & Confirm
                          </button>
                          <button
                            onClick={() => handleRejectPayment(ord.id)}
                            className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-800 italic bg-amber-50 p-3 rounded border border-amber-200">
                        Customer selected UPI but has not uploaded payment receipt screenshot yet.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PRODUCTS MANAGEMENT */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Store Products ({products.length})</h2>
              <button
                onClick={() =>
                  setEditingProduct({
                    name: "",
                    price: 299,
                    stock: 10,
                    category: "Merchandise",
                    availability: "in_stock",
                    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
                  })
                }
                className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="p-8 text-center bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl text-sm text-[#8c7a6b]">
                No shop products created yet. Click "Add Product" above to create store items.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {products.map((prod) => (
                  <div key={prod.id} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden p-4 space-y-3">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-40 object-cover rounded bg-[#e8ded0]"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-[#e8ded0] text-[#4a3b32] px-2 py-0.5 rounded">
                        {prod.category}
                      </span>
                      <h4 className="font-serif font-bold text-lg text-[#211f1c] mt-1">{prod.name}</h4>
                      <p className="text-xs text-[#8c7a6b] line-clamp-2">{prod.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#e0d6c5]">
                      <span className="font-serif font-bold text-base text-[#211f1c]">₹{prod.price}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingProduct(prod)}
                          className="p-1.5 bg-[#e8ded0] hover:bg-[#e0d6c5] text-[#211f1c] rounded"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm("Delete this product?")) {
                              await api.deleteProduct(prod.id);
                              loadAdminData();
                            }
                          }}
                          className="p-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {(activeTab === "dashboard" || activeTab === "analytics") && analytics && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Dashboard Metrics</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-5 rounded-xl text-center space-y-1">
                <Users className="w-5 h-5 text-[#a38044] mx-auto" />
                <span className="text-2xl font-bold font-serif text-[#211f1c] block">{analytics.totalAuthors}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#8c7a6b] font-bold">Total Authors</span>
              </div>

              <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-5 rounded-xl text-center space-y-1">
                <Feather className="w-5 h-5 text-[#a38044] mx-auto" />
                <span className="text-2xl font-bold font-serif text-[#211f1c] block">{analytics.totalPoems}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#8c7a6b] font-bold">Total Poems ({analytics.publishedPoems} pub)</span>
              </div>

              <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-5 rounded-xl text-center space-y-1">
                <Compass className="w-5 h-5 text-[#a38044] mx-auto" />
                <span className="text-2xl font-bold font-serif text-[#211f1c] block">{analytics.totalStories}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#8c7a6b] font-bold">Total Stories</span>
              </div>

              <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-5 rounded-xl text-center space-y-1">
                <BookOpen className="w-5 h-5 text-[#a38044] mx-auto" />
                <span className="text-2xl font-bold font-serif text-[#211f1c] block">{analytics.totalBooks}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#8c7a6b] font-bold">Published Books</span>
              </div>

              <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-5 rounded-xl text-center space-y-1">
                <Heart className="w-5 h-5 text-red-500 mx-auto" />
                <span className="text-2xl font-bold font-serif text-[#211f1c] block">{analytics.totalLikes}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#8c7a6b] font-bold">Reader Likes</span>
              </div>
            </div>

            {/* Ready Made Author Feature Spotlight */}
            <div className="bg-[#f4efe6] border border-[#e0d6c5] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#a38044]">Inaugural Identity</span>
                <h3 className="font-serif text-xl font-bold text-[#211f1c]">Rajneesh_Unwritten (Rajneesh Chaturvedi)</h3>
                <p className="text-xs text-[#5e5246]">Seeded in database as the primary featured author profile. Fully editable from the Authors tab.</p>
              </div>
              <button
                onClick={() => setActiveTab("authors")}
                className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold rounded uppercase tracking-wider whitespace-nowrap"
              >
                Manage Authors
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: AUTHORS MANAGEMENT */}
        {activeTab === "authors" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Author Directory ({authors.length})</h2>
              <button
                onClick={() =>
                  setEditingAuthor({
                    fullName: "",
                    penName: "",
                    username: "",
                    profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
                    tagline: "",
                    shortBio: "",
                    fullBio: "",
                    status: "active",
                    isFeatured: false,
                    displayOrder: authors.length + 1,
                  })
                }
                className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase rounded flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#d1b072]" /> Add Author
              </button>
            </div>

            {/* Authors List Table */}
            <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f2ebdf] border-b border-[#e0d6c5] text-[#4a3b32] font-semibold uppercase">
                  <tr>
                    <th className="p-3">Author</th>
                    <th className="p-3">Pen Name</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Featured</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0d6c5]">
                  {authors.map((a) => (
                    <tr key={a.id} className="hover:bg-[#f4efe6]">
                      <td className="p-3 flex items-center gap-3">
                        <img src={a.profileImage} alt={a.fullName} className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <p className="font-bold text-[#211f1c]">{a.fullName}</p>
                          <p className="text-[10px] text-[#8c7a6b]">@{a.username}</p>
                        </div>
                      </td>
                      <td className="p-3 font-serif font-bold text-[#4a3b32]">{a.penName}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${a.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {a.isFeatured ? <span className="text-emerald-700 font-bold">Yes</span> : "No"}
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingAuthor(a)}
                          className="px-2.5 py-1 bg-[#4a3b32] text-[#fbf9f5] rounded text-[10px] font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Delete author ${a.fullName}?`)) {
                              await api.deleteAuthor(a.id);
                              loadAdminData();
                            }
                          }}
                          className="px-2.5 py-1 bg-red-700 text-white rounded text-[10px] font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: POEMS MANAGEMENT */}
        {activeTab === "poems" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Poetry Directory ({poems.length})</h2>
              <button
                onClick={() =>
                  setEditingPoem({
                    title: "",
                    slug: "",
                    content: "",
                    excerpt: "",
                    coverImage: "",
                    authorId: authors[0]?.id || "",
                    category: "Quiet Reflections",
                    tags: ["poetry"],
                    status: "published",
                    isFeatured: false,
                  })
                }
                className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase rounded flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#d1b072]" /> Add Poem
              </button>
            </div>

            <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f2ebdf] border-b border-[#e0d6c5] text-[#4a3b32] font-semibold uppercase">
                  <tr>
                    <th className="p-3">Cover</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Author ID</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Likes</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0d6c5]">
                  {poems.map((p) => (
                    <tr key={p.id} className="hover:bg-[#f4efe6]">
                      <td className="p-3">
                        {p.coverImage ? (
                          <img
                            src={p.coverImage}
                            alt={p.title}
                            className="w-10 h-10 object-cover rounded border border-[#d6c7b2] shadow-xs"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded border border-dashed border-[#d6c7b2] bg-[#eae1d2] flex items-center justify-center text-[#8c7a6b]">
                            <Feather className="w-4 h-4 opacity-50" />
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-serif font-bold text-[#211f1c]">{p.title}</td>
                      <td className="p-3 text-[10px] text-[#8c7a6b] font-mono">{p.authorId}</td>
                      <td className="p-3 text-[#a38044] font-semibold">{p.category}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3">{p.likesCount}</td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingPoem(p)}
                          className="px-2.5 py-1 bg-[#4a3b32] text-[#fbf9f5] rounded text-[10px] font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Delete poem "${p.title}"?`)) {
                              await api.deletePoem(p.id);
                              loadAdminData();
                            }
                          }}
                          className="px-2.5 py-1 bg-red-700 text-white rounded text-[10px] font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: STORIES MANAGEMENT */}
        {activeTab === "stories" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Short Stories Directory ({stories.length})</h2>
              <button
                onClick={() =>
                  setEditingStory({
                    title: "",
                    slug: "",
                    content: "",
                    excerpt: "",
                    coverImage: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
                    authorId: authors[0]?.id || "",
                    category: "Short Prose",
                    tags: ["prose"],
                    status: "published",
                    isFeatured: false,
                  })
                }
                className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase rounded flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#d1b072]" /> Add Story
              </button>
            </div>

            <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f2ebdf] border-b border-[#e0d6c5] text-[#4a3b32] font-semibold uppercase">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0d6c5]">
                  {stories.map((s) => (
                    <tr key={s.id} className="hover:bg-[#f4efe6]">
                      <td className="p-3 font-serif font-bold text-[#211f1c]">{s.title}</td>
                      <td className="p-3 text-[#a38044] font-semibold">{s.category}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.status === "published" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingStory(s)}
                          className="px-2.5 py-1 bg-[#4a3b32] text-[#fbf9f5] rounded text-[10px] font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Delete story "${s.title}"?`)) {
                              await api.deleteStory(s.id);
                              loadAdminData();
                            }
                          }}
                          className="px-2.5 py-1 bg-red-700 text-white rounded text-[10px] font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: BOOKS MANAGEMENT */}
        {activeTab === "books" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Book Catalog Management ({books.length})</h2>
              <button
                onClick={() =>
                  setEditingBook({
                    title: "",
                    slug: "",
                    coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
                    authorId: authors[0]?.id || "",
                    description: "",
                    price: "$14.99",
                    availability: "available",
                    isFeatured: true,
                    purchaseUrl: "https://www.amazon.com",
                    buttonText: "BUY BOOK",
                    enablePurchase: true,
                  })
                }
                className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase rounded flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#d1b072]" /> Add Book
              </button>
            </div>

            <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f2ebdf] border-b border-[#e0d6c5] text-[#4a3b32] font-semibold uppercase">
                  <tr>
                    <th className="p-3">Cover & Title</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Availability</th>
                    <th className="p-3">Purchase Link</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0d6c5]">
                  {books.map((b) => (
                    <tr key={b.id} className="hover:bg-[#f4efe6]">
                      <td className="p-3 flex items-center gap-3">
                        <img src={b.coverImage} alt={b.title} className="w-10 h-14 object-cover rounded border" />
                        <div>
                          <p className="font-serif font-bold text-[#211f1c]">{b.title}</p>
                          <p className="text-[10px] text-[#8c7a6b] font-mono">{b.slug}</p>
                        </div>
                      </td>
                      <td className="p-3 font-serif font-bold text-[#4a3b32]">{b.price}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#f2ebdf] text-[#4a3b32] uppercase">
                          {b.availability}
                        </span>
                      </td>
                      <td className="p-3 max-w-[150px] truncate">
                        <a href={b.purchaseUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline flex items-center gap-1">
                          {b.buttonText || "BUY"} <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingBook(b)}
                          className="px-2.5 py-1 bg-[#4a3b32] text-[#fbf9f5] rounded text-[10px] font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Delete book "${b.title}"?`)) {
                              await api.deleteBook(b.id);
                              loadAdminData();
                            }
                          }}
                          className="px-2.5 py-1 bg-red-700 text-white rounded text-[10px] font-semibold"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: USERS */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Registered Users</h2>
            <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f2ebdf] border-b border-[#e0d6c5] text-[#4a3b32] font-semibold uppercase">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0d6c5]">
                  {adminUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#f4efe6]">
                      <td className="p-3 font-bold text-[#211f1c]">{u.name}</td>
                      <td className="p-3">{u.email}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.role === "ADMIN" ? "bg-purple-100 text-purple-900" : "bg-stone-200 text-stone-800"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={async () => {
                            const newRole = u.role === "ADMIN" ? "USER" : "ADMIN";
                            await api.updateUserRole(u.id, newRole);
                            loadAdminData();
                          }}
                          className="px-2.5 py-1 bg-[#4a3b32] text-[#fbf9f5] rounded text-[10px] font-semibold"
                        >
                          Toggle Role
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: COMMENTS */}
        {activeTab === "comments" && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Comment Moderation</h2>
            <div className="space-y-3">
              {adminComments.length === 0 ? (
                <p className="text-xs text-[#8c7a6b] font-serif">No comments logged in system.</p>
              ) : (
                adminComments.map((c) => (
                  <div key={c.id} className="p-4 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#211f1c]">{c.userName} on {c.targetType} ({c.targetId})</p>
                      <p className="text-[#5e5246] mt-1">{c.content}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await api.deleteComment(c.id);
                        loadAdminData();
                      }}
                      className="px-2.5 py-1 bg-red-700 text-white rounded text-[10px] font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 8: CATEGORIES & TAGS */}
        {(activeTab === "categories" || activeTab === "tags") && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-6 rounded-xl space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#211f1c]">Categories</h3>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat.id} className="p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-[#211f1c]">{cat.name}</span>
                      <span className="text-[10px] text-[#8c7a6b] block">{cat.slug}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#f8f5ee] border border-[#e0d6c5] p-6 rounded-xl space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#211f1c]">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span key={tag.id} className="px-3 py-1 bg-[#fbf9f5] border border-[#e0d6c5] rounded-full text-xs font-semibold text-[#4a3b32]">
                    #{tag.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: SITE SETTINGS */}
        {activeTab === "settings" && (
          <form onSubmit={handleSaveSettings} className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 space-y-8 shadow-sm">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#211f1c]">Edit Website Settings</h2>
              <p className="text-xs text-[#8c7a6b] font-sans">
                Customize global branding, contact details, social links, payment info, and About page content.
              </p>
            </div>

            {/* BRANDING */}
            <div className="space-y-4 pt-2 border-t border-[#e0d6c5]">
              <h3 className="font-serif text-lg font-bold text-[#4a3b32]">1. Identity & Branding</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Website Name</label>
                  <input
                    type="text"
                    value={siteSettingsForm.siteName || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, siteName: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="INK & PAGES"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Tagline</label>
                  <input
                    type="text"
                    value={siteSettingsForm.tagline || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, tagline: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="Where words find a page."
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-[#e0d6c5] pb-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3b32]">Website Logo</label>
                      {siteSettingsForm.logoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setSiteSettingsForm((prev) => ({ ...prev, logoUrl: "" }));
                            setLogoImageError(false);
                          }}
                          className="text-xs text-red-700 hover:underline font-semibold"
                        >
                          Remove Logo
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                      <div className="w-20 h-20 rounded-full border-2 border-[#e0d6c5] bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                        {siteSettingsForm.logoUrl && !logoImageError ? (
                          <img
                            src={siteSettingsForm.logoUrl}
                            alt="Website Logo Preview"
                            className="w-full h-full object-contain p-1.5"
                            onError={() => setLogoImageError(true)}
                            onLoad={() => setLogoImageError(false)}
                          />
                        ) : (
                          <div className="text-3xl font-bold font-serif text-[#4a3b32]">
                            {siteSettingsForm.siteName ? siteSettingsForm.siteName.charAt(0).toUpperCase() : "I"}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-3">
                        <input
                          type="file"
                          ref={logoFileInputRef}
                          accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
                          onChange={handleLogoFileSelect}
                          className="hidden"
                          id="website-logo-file-input"
                        />

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => logoFileInputRef.current?.click()}
                            disabled={uploadingLogo}
                            className="px-4 py-2.5 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 transition-colors disabled:bg-[#8c7a6b] shadow-xs cursor-pointer"
                          >
                            <Upload className="w-4 h-4 text-[#d1b072]" />
                            {uploadingLogo ? "Uploading Logo..." : siteSettingsForm.logoUrl ? "Replace Website Logo" : "Upload Website Logo"}
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#8c7a6b] mb-1">
                            Or select file directly (PNG, JPG, JPEG, WEBP, SVG):
                          </label>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
                            onChange={handleLogoFileSelect}
                            disabled={uploadingLogo}
                            className="block w-full text-xs text-[#5e5246] border border-[#e0d6c5] rounded-lg bg-white p-2 cursor-pointer"
                          />
                        </div>

                        <div className="text-xs">
                          {uploadingLogo ? (
                            <span className="text-[#a38044] font-semibold flex items-center gap-1.5">
                              <Loader2 className="w-4 h-4 animate-spin" /> Uploading image to storage...
                            </span>
                          ) : logoImageError ? (
                            <span className="text-red-600 font-semibold">
                              Unable to load current image. Click Upload Website Logo above to choose a file.
                            </span>
                          ) : siteSettingsForm.logoUrl ? (
                            <span className="text-emerald-700 font-medium block truncate max-w-lg">
                              ✓ Saved in storage: <code className="bg-[#e0d6c5]/40 px-1.5 py-0.5 rounded text-[11px] font-mono">{siteSettingsForm.logoUrl}</code>
                            </span>
                          ) : (
                            <span className="text-[#8c7a6b]">No logo uploaded yet.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Favicon URL</label>
                  <input
                    type="text"
                    value={siteSettingsForm.faviconUrl || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, faviconUrl: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>
              </div>
            </div>

            {/* CONTACT & PAYMENT */}
            <div className="space-y-4 pt-4 border-t border-[#e0d6c5]">
              <h3 className="font-serif text-lg font-bold text-[#4a3b32]">2. Contact & Payment Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={siteSettingsForm.contactEmail || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, contactEmail: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="contact@inkandpages.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Merchant UPI ID (Payment QR)</label>
                  <input
                    type="text"
                    value={siteSettingsForm.upiId || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, upiId: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="merchant@upi"
                  />
                </div>
              </div>
            </div>

            {/* SOCIAL MEDIA LINKS */}
            <div className="space-y-4 pt-4 border-t border-[#e0d6c5]">
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-lg font-bold text-[#4a3b32]">3. Official Social Media Profiles</h3>
                <span className="text-[11px] text-[#8c7a6b] italic">Empty social fields are automatically hidden on public views</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Instagram URL or Handle</label>
                  <input
                    type="text"
                    value={siteSettingsForm.instagram || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, instagram: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="@mybrand or https://instagram.com/mybrand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">YouTube Channel URL</label>
                  <input
                    type="text"
                    value={siteSettingsForm.youtube || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, youtube: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="https://youtube.com/@mychannel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Facebook Page URL</label>
                  <input
                    type="text"
                    value={siteSettingsForm.facebook || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, facebook: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="https://facebook.com/mypage"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">X / Twitter URL or Handle</label>
                  <input
                    type="text"
                    value={siteSettingsForm.twitter || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, twitter: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="@myhandle or https://x.com/myhandle"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">LinkedIn Profile/Page URL</label>
                  <input
                    type="text"
                    value={siteSettingsForm.linkedin || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, linkedin: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="https://linkedin.com/company/mypage"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Other Social / External Link</label>
                  <input
                    type="text"
                    value={siteSettingsForm.otherLink || ""}
                    onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, otherLink: e.target.value })}
                    className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                    placeholder="https://other-link.com"
                  />
                </div>
              </div>
            </div>

            {/* FOOTER & ABOUT PAGE */}
            <div className="space-y-4 pt-4 border-t border-[#e0d6c5]">
              <h3 className="font-serif text-lg font-bold text-[#4a3b32]">4. Footer & About Page</h3>
              
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">Footer Copyright Text</label>
                <input
                  type="text"
                  value={siteSettingsForm.footerText || ""}
                  onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, footerText: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                  placeholder="© INK & PAGES. All rights reserved."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">About Page Heading Title</label>
                <input
                  type="text"
                  value={siteSettingsForm.aboutTitle || ""}
                  onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, aboutTitle: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                  placeholder="About Ink & Pages"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">About Page Narrative Content</label>
                <textarea
                  rows={5}
                  value={siteSettingsForm.aboutContent || ""}
                  onChange={(e) => setSiteSettingsForm({ ...siteSettingsForm, aboutContent: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e0d6c5] rounded text-sm text-[#211f1c]"
                  placeholder="Enter custom about page content here..."
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-8 py-3.5 bg-[#4a3b32] hover:bg-[#382b24] disabled:bg-[#8c7a6b] text-[#fbf9f5] text-xs font-bold uppercase tracking-widest rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
            >
              {savingSettings ? "Saving..." : "Save Website Settings"}
            </button>
          </form>
        )}

        {/* AUTHOR EDIT / ADD MODAL */}
        {editingAuthor && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <h3 className="font-serif text-xl font-bold">{editingAuthor.id ? "Edit Author" : "Add Author"}</h3>
                <button onClick={() => setEditingAuthor(null)} className="font-bold text-[#4a3b32]">✕</button>
              </div>

              <form onSubmit={handleSaveAuthor} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editingAuthor.fullName || ""}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, fullName: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Pen Name</label>
                    <input
                      type="text"
                      required
                      value={editingAuthor.penName || ""}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, penName: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Username (URL slug)</label>
                    <input
                      type="text"
                      required
                      value={editingAuthor.username || ""}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, username: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Tagline</label>
                    <input
                      type="text"
                      value={editingAuthor.tagline || ""}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, tagline: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                </div>

                {/* AUTHOR PROFILE PHOTO UPLOAD */}
                <div>
                  <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[#e0d6c5] pb-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3b32]">Author Profile Image</label>
                      {editingAuthor.profileImage && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAuthor((prev) => (prev ? { ...prev, profileImage: "" } : null));
                            setAuthorImageError(false);
                          }}
                          className="text-xs text-red-700 hover:underline font-semibold"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="w-20 h-20 rounded-full border-2 border-[#e0d6c5] bg-white overflow-hidden shrink-0 shadow-sm flex items-center justify-center">
                        {editingAuthor.profileImage && !authorImageError ? (
                          <img
                            src={editingAuthor.profileImage}
                            alt={editingAuthor.fullName || "Author"}
                            className="w-full h-full object-cover"
                            onError={() => setAuthorImageError(true)}
                            onLoad={() => setAuthorImageError(false)}
                          />
                        ) : (
                          <span className="text-3xl font-bold font-serif text-[#4a3b32]">
                            {editingAuthor.fullName ? editingAuthor.fullName.charAt(0).toUpperCase() : "A"}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-3">
                        <input
                          type="file"
                          ref={authorFileInputRef}
                          accept="image/png, image/jpeg, image/jpg, image/webp"
                          onChange={handleAuthorFileSelect}
                          className="hidden"
                          id="author-profile-file-input"
                        />

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => authorFileInputRef.current?.click()}
                            disabled={uploadingAuthorImage}
                            className="px-4 py-2.5 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-2 transition-colors disabled:bg-[#8c7a6b] shadow-xs cursor-pointer"
                          >
                            <Upload className="w-4 h-4 text-[#d1b072]" />
                            {uploadingAuthorImage ? "Uploading Photo..." : editingAuthor.profileImage ? "Replace Author Image" : "Upload Author Image"}
                          </button>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#8c7a6b] mb-1">
                            Or select file directly (PNG, JPG, JPEG, WEBP):
                          </label>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/jpg, image/webp"
                            onChange={handleAuthorFileSelect}
                            disabled={uploadingAuthorImage}
                            className="block w-full text-xs text-[#5e5246] border border-[#e0d6c5] rounded-lg bg-white p-2 cursor-pointer"
                          />
                        </div>

                        <div className="text-xs">
                          {uploadingAuthorImage ? (
                            <span className="text-[#a38044] font-semibold flex items-center gap-1.5">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading author photo to storage...
                            </span>
                          ) : authorImageError ? (
                            <span className="text-red-600 font-semibold">
                              Unable to load photo. Click Upload Author Image above to choose a file.
                            </span>
                          ) : editingAuthor.profileImage ? (
                            <span className="text-emerald-700 font-medium block truncate max-w-md">
                              ✓ Saved in storage: <code className="bg-[#e0d6c5]/40 px-1.5 py-0.5 rounded text-[11px] font-mono">{editingAuthor.profileImage}</code>
                            </span>
                          ) : (
                            <span className="text-[#8c7a6b]">No profile image selected yet.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Short Bio</label>
                  <textarea
                    rows={2}
                    value={editingAuthor.shortBio || ""}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, shortBio: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Full Biography</label>
                  <textarea
                    rows={5}
                    value={editingAuthor.fullBio || ""}
                    onChange={(e) => setEditingAuthor({ ...editingAuthor, fullBio: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Instagram Username</label>
                    <input
                      type="text"
                      value={editingAuthor.instagram || ""}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, instagram: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Status</label>
                    <select
                      value={editingAuthor.status || "active"}
                      onChange={(e) => setEditingAuthor({ ...editingAuthor, status: e.target.value as any })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-[#e0d6c5]">
                  <button
                    type="button"
                    onClick={() => setEditingAuthor(null)}
                    className="px-4 py-2 border border-[#e0d6c5] rounded font-semibold text-xs hover:bg-[#e0d6c5]/50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingAuthor || uploadingAuthorImage}
                    className="px-5 py-2 bg-[#4a3b32] hover:bg-[#382b24] disabled:bg-[#8c7a6b] text-[#fbf9f5] text-xs font-semibold rounded flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    {savingAuthor ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d1b072]" /> Saving Author...
                      </>
                    ) : (
                      "Save Author"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* POEM EDIT / ADD MODAL */}
        {editingPoem && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <h3 className="font-serif text-xl font-bold">{editingPoem.id ? "Edit Poem" : "Add Poem"}</h3>
                <button onClick={() => setEditingPoem(null)} className="font-bold text-[#4a3b32]">✕</button>
              </div>

              <form onSubmit={handleSavePoem} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editingPoem.title || ""}
                    onChange={(e) => setEditingPoem({ ...editingPoem, title: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Author</label>
                    <select
                      value={editingPoem.authorId || authors[0]?.id || ""}
                      onChange={(e) => setEditingPoem({ ...editingPoem, authorId: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      {authors.map((a) => (
                        <option key={a.id} value={a.id}>{a.fullName} ({a.penName})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Category</label>
                    <input
                      type="text"
                      value={editingPoem.category || "Quiet Reflections"}
                      onChange={(e) => setEditingPoem({ ...editingPoem, category: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Excerpt</label>
                  <input
                    type="text"
                    value={editingPoem.excerpt || ""}
                    onChange={(e) => setEditingPoem({ ...editingPoem, excerpt: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Poetry Content (Stanzas & Verses)</label>
                  <textarea
                    rows={8}
                    required
                    value={editingPoem.content || ""}
                    onChange={(e) => setEditingPoem({ ...editingPoem, content: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded font-serif"
                  />
                </div>

                {/* Cover Image Upload Component (Permanent Storage) */}
                <div className="space-y-2 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="font-serif font-bold text-sm text-[#211f1c] block">
                        Cover Image
                      </label>
                      <p className="text-[11px] text-[#8c7a6b]">
                        Upload a high-resolution cover from your device (permanently saved to cloud storage)
                      </p>
                    </div>
                    {editingPoem.coverImage && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded border border-emerald-200 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" /> Image Saved
                      </span>
                    )}
                  </div>

                  {/* Hidden Device File Picker Input */}
                  <input
                    type="file"
                    ref={poemFileInputRef}
                    onChange={handlePoemCoverFileSelect}
                    accept="image/*"
                    className="hidden"
                  />

                  {/* Cover Preview & Upload Area */}
                  <div className="flex flex-col sm:flex-row gap-4 items-start pt-2">
                    {editingPoem.coverImage ? (
                      <div className="relative w-full sm:w-48 h-36 rounded-lg overflow-hidden border border-[#d6c7b2] bg-[#f0e8dc] shadow-inner shrink-0 group">
                        <img
                          src={editingPoem.coverImage}
                          alt={editingPoem.title || "Poem Cover"}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={() => setPoemCoverError(true)}
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => poemFileInputRef.current?.click()}
                            disabled={uploadingPoemCover}
                            className="px-2.5 py-1 bg-white text-[#211f1c] text-[10px] font-bold rounded shadow hover:bg-neutral-100 transition-colors"
                          >
                            Change Image
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => poemFileInputRef.current?.click()}
                        className="w-full sm:w-48 h-36 rounded-lg border-2 border-dashed border-[#c8bcab] bg-[#f2ebdf]/60 hover:bg-[#f2ebdf] cursor-pointer flex flex-col items-center justify-center p-4 text-center transition-colors shrink-0"
                      >
                        <ImageIcon className="w-8 h-8 text-[#a38044] mb-1.5 opacity-70" />
                        <span className="text-[11px] font-semibold text-[#4a3b32]">Select Cover Image</span>
                        <span className="text-[9px] text-[#8c7a6b]">PNG, JPG, WEBP, GIF</span>
                      </div>
                    )}

                    <div className="flex-1 space-y-2.5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => poemFileInputRef.current?.click()}
                          disabled={uploadingPoemCover}
                          className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold rounded-lg flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                        >
                          {uploadingPoemCover ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-[#d1b072]" />
                              <span>Uploading to Storage...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 text-[#d1b072]" />
                              <span>{editingPoem.coverImage ? "Change Cover Image" : "Upload Cover Image"}</span>
                            </>
                          )}
                        </button>

                        {editingPoem.coverImage && (
                          <button
                            type="button"
                            onClick={() => setEditingPoem({ ...editingPoem, coverImage: "" })}
                            disabled={uploadingPoemCover}
                            className="px-3 py-2 bg-[#e8ded0] hover:bg-[#d6c7b2] text-[#4a3b32] text-xs font-semibold rounded-lg transition-colors"
                          >
                            Remove Cover
                          </button>
                        )}
                      </div>

                      {editingPoem.coverImage && (
                        <div className="text-[11px] text-[#5e5246] space-y-1 bg-[#f2ebdf] p-2.5 rounded border border-[#e0d6c5]">
                          <p className="font-semibold text-[#211f1c] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                            Permanent Storage Path
                          </p>
                          <p className="font-mono text-[10px] text-[#8c7a6b] truncate select-all">
                            {editingPoem.coverImage}
                          </p>
                        </div>
                      )}

                      {poemCoverError && (
                        <p className="text-[10px] text-red-600">
                          Note: The current image preview could not be loaded. Please upload a new image.
                        </p>
                      )}

                      <p className="text-[10px] text-[#8c7a6b] leading-tight">
                        * Selected file will be immediately uploaded to permanent cloud storage and linked to this poem.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingPoem(null)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">Save Poem</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* STORY EDIT / ADD MODAL */}
        {editingStory && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <h3 className="font-serif text-xl font-bold">{editingStory.id ? "Edit Story" : "Add Story"}</h3>
                <button onClick={() => setEditingStory(null)} className="font-bold text-[#4a3b32]">✕</button>
              </div>

              <form onSubmit={handleSaveStory} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editingStory.title || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, title: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Author</label>
                  <select
                    value={editingStory.authorId || authors[0]?.id || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, authorId: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  >
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName} ({a.penName})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Excerpt</label>
                  <input
                    type="text"
                    value={editingStory.excerpt || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, excerpt: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Story Content</label>
                  <textarea
                    rows={8}
                    required
                    value={editingStory.content || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, content: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded font-serif"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Cover Image URL</label>
                  <input
                    type="text"
                    value={editingStory.coverImage || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, coverImage: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingStory(null)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">Save Story</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* BOOK EDIT / ADD MODAL */}
        {editingBook && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <h3 className="font-serif text-xl font-bold">{editingBook.id ? "Edit Book" : "Add Book"}</h3>
                <button onClick={() => setEditingBook(null)} className="font-bold text-[#4a3b32]">✕</button>
              </div>

              <form onSubmit={handleSaveBook} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Book Title</label>
                  <input
                    type="text"
                    required
                    value={editingBook.title || ""}
                    onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Author</label>
                    <select
                      value={editingBook.authorId || authors[0]?.id || ""}
                      onChange={(e) => setEditingBook({ ...editingBook, authorId: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      {authors.map((a) => (
                        <option key={a.id} value={a.id}>{a.fullName} ({a.penName})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Price (e.g. $14.99 or ₹499)</label>
                    <input
                      type="text"
                      value={editingBook.price || "$14.99"}
                      onChange={(e) => setEditingBook({ ...editingBook, price: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Purchase URL (External Link)</label>
                  <input
                    type="text"
                    value={editingBook.purchaseUrl || ""}
                    onChange={(e) => setEditingBook({ ...editingBook, purchaseUrl: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded font-mono"
                    placeholder="https://www.amazon.com/dp/..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Button Text</label>
                    <input
                      type="text"
                      value={editingBook.buttonText || "BUY BOOK"}
                      onChange={(e) => setEditingBook({ ...editingBook, buttonText: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Availability</label>
                    <select
                      value={editingBook.availability || "available"}
                      onChange={(e) => setEditingBook({ ...editingBook, availability: e.target.value as any })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      <option value="available">Available Now</option>
                      <option value="preorder">Pre-Order</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Book Description</label>
                  <textarea
                    rows={4}
                    value={editingBook.description || ""}
                    onChange={(e) => setEditingBook({ ...editingBook, description: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Cover Image URL</label>
                  <input
                    type="text"
                    value={editingBook.coverImage || ""}
                    onChange={(e) => setEditingBook({ ...editingBook, coverImage: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingBook(null)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">Save Book</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* PRODUCT EDIT / ADD MODAL */}
        {editingProduct && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <h3 className="font-serif text-xl font-bold">{editingProduct.id ? "Edit Product" : "Add Store Product"}</h3>
                <button onClick={() => setEditingProduct(null)} className="font-bold text-[#4a3b32]">✕</button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.price ?? 299}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.stock ?? 10}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Category</label>
                    <select
                      value={editingProduct.category || "Merchandise"}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      <option value="Merchandise">Merchandise</option>
                      <option value="Books">Books</option>
                      <option value="Prints">Prints & Posters</option>
                      <option value="Journals">Journals & Stationery</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Availability</label>
                    <select
                      value={editingProduct.availability || "in_stock"}
                      onChange={(e) => setEditingProduct({ ...editingProduct, availability: e.target.value as any })}
                      className="w-full p-2 bg-[#f8f5ee] border rounded"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="preorder">Pre-Order</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={editingProduct.description || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingProduct.image || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border rounded font-mono"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] font-semibold rounded">Save Product</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* REJECT ORDER MODAL */}
        {rejectModalOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                    Reject Order #{rejectModalOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setRejectModalOrder(null)}
                  className="font-bold text-[#4a3b32] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
                <p className="text-[#6b5e52]">
                  Please enter a specific reason for rejecting this order from{" "}
                  <strong>{rejectModalOrder.customerInfo.fullName}</strong>. This reason will be logged on the order and visible in tracking.
                </p>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[11px] block mb-1 text-[#4a3b32]">
                    Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Out of stock in requested edition / Delivery pin code unserviceable / Customer cancellation request"
                    value={rejectReasonText}
                    onChange={(e) => setRejectReasonText(e.target.value)}
                    className="w-full p-2.5 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 text-xs"
                  />
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px]">
                  <strong>Note:</strong> Rejection does not automatically refund prepaid amounts. Use the separate <strong>[Refund]</strong> action if payment was previously collected.
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRejectModalOrder(null)}
                    className="px-4 py-2 border border-[#d6c7b2] rounded-lg text-[#5e5246] hover:bg-[#f4efe6] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rejectingInProgress}
                    className="px-4 py-2 bg-red-700 text-white rounded-lg font-bold hover:bg-red-800 transition-colors disabled:opacity-50"
                  >
                    {rejectingInProgress ? "Rejecting..." : "Confirm Rejection"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TRACKING DETAILS MODAL */}
        {trackingModalOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#a38044]" />
                  <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                    Shipment & Courier Tracking #{trackingModalOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setTrackingModalOrder(null)}
                  className="font-bold text-[#4a3b32] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmTracking} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                      Courier / Shipping Partner *
                    </label>
                    <select
                      value={trackingForm.courier}
                      onChange={(e) => setTrackingForm({ ...trackingForm, courier: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
                    >
                      <option value="India Post">India Post (Speed Post)</option>
                      <option value="Blue Dart">Blue Dart</option>
                      <option value="Delhivery">Delhivery</option>
                      <option value="DTDC">DTDC</option>
                      <option value="Shadowfax">Shadowfax</option>
                      <option value="Xpressbees">Xpressbees</option>
                      <option value="Ekart">Ekart Logistics</option>
                      <option value="Other">Other / Custom</option>
                    </select>
                  </div>

                  {trackingForm.courier === "Other" && (
                    <div>
                      <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                        Custom Partner Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Local Courier / DHL"
                        value={trackingForm.customCourier}
                        onChange={(e) => setTrackingForm({ ...trackingForm, customCourier: e.target.value })}
                        className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                      Tracking ID / AWB Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. EM123456789IN / 14892019"
                      value={trackingForm.trackingId}
                      onChange={(e) => setTrackingForm({ ...trackingForm, trackingId: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg font-mono font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Tracking URL (Optional - opens Track Shipment button)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx"
                    value={trackingForm.trackingUrl}
                    onChange={(e) => setTrackingForm({ ...trackingForm, trackingUrl: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg font-mono text-[11px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                      Shipping / Dispatch Date
                    </label>
                    <input
                      type="date"
                      value={trackingForm.shippingDate}
                      onChange={(e) => setTrackingForm({ ...trackingForm, shippingDate: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                      Estimated Delivery
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 3-5 business days"
                      value={trackingForm.estimatedDelivery}
                      onChange={(e) => setTrackingForm({ ...trackingForm, estimatedDelivery: e.target.value })}
                      className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg"
                    />
                  </div>
                </div>

                <div className="p-3 bg-[#f4efe6] border border-[#e0d6c5] rounded-lg flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="updateStatusShipped"
                    checked={trackingForm.updateStatusToShipped}
                    onChange={(e) => setTrackingForm({ ...trackingForm, updateStatusToShipped: e.target.checked })}
                    className="w-4 h-4 text-[#4a3b32] rounded focus:ring-0"
                  />
                  <label htmlFor="updateStatusShipped" className="text-xs text-[#211f1c] font-semibold cursor-pointer">
                    Automatically mark order status as <strong>"Shipped"</strong>
                  </label>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTrackingModalOrder(null)}
                    className="px-4 py-2 border border-[#d6c7b2] rounded-lg text-[#5e5246] hover:bg-[#f4efe6] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingTrackingInProgress}
                    className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] rounded-lg font-bold hover:bg-[#382b24] transition-colors disabled:opacity-50"
                  >
                    {savingTrackingInProgress ? "Saving..." : "Save Tracking Info"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* REFUND MODAL */}
        {refundModalOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-amber-600" />
                  <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                    Process Refund #{refundModalOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setRefundModalOrder(null)}
                  className="font-bold text-[#4a3b32] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmRefund} className="space-y-4 text-xs">
                <div className="bg-[#f4efe6] p-3 rounded-lg border border-[#e0d6c5] space-y-1">
                  <p className="text-[#6b5e52]">Customer: <strong>{refundModalOrder.customerInfo.fullName}</strong></p>
                  <p className="text-[#6b5e52]">Payment: <strong>{refundModalOrder.paymentMethod}</strong> ({refundModalOrder.paymentStatus})</p>
                  <p className="text-[#211f1c] font-bold">Order Total: ₹{refundModalOrder.totalAmount.toFixed(2)}</p>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Refund Amount (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={refundModalOrder.totalAmount}
                    required
                    value={refundForm.refundAmount}
                    onChange={(e) => setRefundForm({ ...refundForm, refundAmount: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg font-serif font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Refund Notes / Bank / UTR Reference
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. UPI refund transfer ref: 92837192837 via GPay"
                    value={refundForm.refundNotes}
                    onChange={(e) => setRefundForm({ ...refundForm, refundNotes: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg"
                  />
                </div>

                <div className="p-3 bg-[#f8f5ee] border border-[#e0d6c5] rounded-lg flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="refundCompletedToggle"
                    checked={refundForm.isCompleted}
                    onChange={(e) => setRefundForm({ ...refundForm, isCompleted: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded focus:ring-0"
                  />
                  <label htmlFor="refundCompletedToggle" className="text-xs text-[#211f1c] font-semibold cursor-pointer">
                    Mark as <strong>"Refund Completed (Refunded)"</strong> immediately
                  </label>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRefundModalOrder(null)}
                    className="px-4 py-2 border border-[#d6c7b2] rounded-lg text-[#5e5246] hover:bg-[#f4efe6] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={refundingInProgress}
                    className="px-4 py-2 bg-amber-700 text-white rounded-lg font-bold hover:bg-amber-800 transition-colors disabled:opacity-50"
                  >
                    {refundingInProgress ? "Processing..." : "Save Refund"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* UPDATE STATUS MODAL (All 11 Statuses) */}
        {statusModalOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-[#a38044]" />
                  <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                    Update Status #{statusModalOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setStatusModalOrder(null)}
                  className="font-bold text-[#4a3b32] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmStatus} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Order Fulfillment Status *
                  </label>
                  <select
                    value={statusForm.orderStatus}
                    onChange={(e) => setStatusForm({ ...statusForm, orderStatus: e.target.value as OrderStatus })}
                    className="w-full p-2.5 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg font-semibold text-xs"
                  >
                    <option value="Pending">1. Pending (Awaiting confirmation)</option>
                    <option value="Accepted">2. Accepted (Confirmed by store)</option>
                    <option value="Processing">3. Processing (Packing in progress)</option>
                    <option value="Shipped">4. Shipped (In transit with courier)</option>
                    <option value="Out for Delivery">5. Out for Delivery (Arriving today)</option>
                    <option value="Delivered">6. Delivered (Successfully handed over)</option>
                    <option value="Rejected">7. Rejected (Declined by store)</option>
                    <option value="Cancelled">8. Cancelled (Customer/Admin cancellation)</option>
                    <option value="Refund Requested">9. Refund Requested (Under review)</option>
                    <option value="Refund Processing">10. Refund Processing (Transfer in progress)</option>
                    <option value="Refunded">11. Refunded (Completed credit)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Payment Status
                  </label>
                  <select
                    value={statusForm.paymentStatus}
                    onChange={(e) => setStatusForm({ ...statusForm, paymentStatus: e.target.value as PaymentStatus })}
                    className="w-full p-2.5 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg font-semibold text-xs"
                  >
                    <option value="UNPAID">UNPAID (Pending cash or proof)</option>
                    <option value="PENDING_VERIFICATION">PENDING_VERIFICATION (Screenshot submitted)</option>
                    <option value="PAID">PAID (Verified & Confirmed)</option>
                    <option value="REJECTED">REJECTED (Invalid payment proof)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider text-[10px] block mb-1 text-[#4a3b32]">
                    Status Update Notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Package handed to India Post branch"
                    value={statusForm.notes}
                    onChange={(e) => setStatusForm({ ...statusForm, notes: e.target.value })}
                    className="w-full p-2 bg-[#f8f5ee] border border-[#d6c7b2] rounded-lg text-xs"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusModalOrder(null)}
                    className="px-4 py-2 border border-[#d6c7b2] rounded-lg text-[#5e5246] hover:bg-[#f4efe6] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updatingStatusInProgress}
                    className="px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] rounded-lg font-bold hover:bg-[#382b24] transition-colors disabled:opacity-50"
                  >
                    {updatingStatusInProgress ? "Updating..." : "Update Status"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* COMPREHENSIVE ORDER DETAILS & TIMELINE MODAL */}
        {viewingOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-2xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-fadeIn">
              <div className="flex justify-between items-center border-b border-[#e0d6c5] pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#a38044] tracking-wider">
                    Full Order Record
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#211f1c]">
                    Order #{viewingOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setViewingOrder(null)}
                  className="font-bold text-lg text-[#4a3b32] hover:text-black p-1"
                >
                  ✕
                </button>
              </div>

              {/* Visual Order Timeline */}
              <div className="p-4 bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl space-y-3">
                <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#4a3b32]">
                  Order Fulfillment Status & Timeline
                </h4>
                <OrderTimeline order={viewingOrder} />
              </div>

              <div className="space-y-4 text-xs">
                {/* Customer Details & Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#f8f5ee] p-4 rounded-xl border border-[#e0d6c5] space-y-1.5">
                    <h5 className="font-serif font-bold text-xs text-[#4a3b32] uppercase tracking-wider">
                      Customer Contact
                    </h5>
                    <p className="font-bold text-sm text-[#211f1c]">{viewingOrder.customerInfo.fullName}</p>
                    <p className="text-[#6b5e52]">Mobile: {viewingOrder.customerInfo.mobileNumber}</p>
                    <p className="text-[#6b5e52]">Email: {viewingOrder.customerInfo.email}</p>
                  </div>

                  <div className="bg-[#f8f5ee] p-4 rounded-xl border border-[#e0d6c5] space-y-1.5">
                    <h5 className="font-serif font-bold text-xs text-[#4a3b32] uppercase tracking-wider">
                      Delivery Address
                    </h5>
                    <p className="text-[#211f1c]">
                      {viewingOrder.customerInfo.houseFlatNo}, {viewingOrder.customerInfo.streetArea}
                    </p>
                    <p className="text-[#211f1c] font-semibold">
                      {viewingOrder.customerInfo.city}, {viewingOrder.customerInfo.state} - {viewingOrder.customerInfo.pinCode}
                    </p>
                    {viewingOrder.customerInfo.landmark && (
                      <p className="text-[11px] text-[#8c7a6b]">Landmark: {viewingOrder.customerInfo.landmark}</p>
                    )}
                  </div>
                </div>

                {/* Items Breakdown */}
                <div className="space-y-2">
                  <h5 className="font-serif font-bold text-xs text-[#4a3b32] uppercase tracking-wider">
                    Purchased Products ({viewingOrder.items.length})
                  </h5>
                  <div className="border border-[#e0d6c5] rounded-xl divide-y divide-[#e0d6c5] overflow-hidden bg-[#f8f5ee]">
                    {viewingOrder.items.map((it, idx) => (
                      <div key={idx} className="p-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={it.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80"}
                            alt={it.title || it.productName}
                            className="w-10 h-12 object-cover rounded bg-[#e0d6c5] border border-[#d6c7b2]"
                          />
                          <div>
                            <p className="font-bold text-[#211f1c]">{it.title || it.productName}</p>
                            <p className="text-[#8c7a6b]">Qty: {it.quantity} × ₹{it.price.toFixed(2)}</p>
                          </div>
                        </div>
                        <span className="font-serif font-bold text-[#211f1c]">
                          ₹{(it.price * it.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment Proof Preview if present */}
                {viewingOrder.paymentProof && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                    <p className="font-bold text-amber-900">UPI Payment Screenshot Submitted:</p>
                    <a href={viewingOrder.paymentProof.screenshotUrl} target="_blank" rel="noreferrer" className="inline-block">
                      <img
                        src={viewingOrder.paymentProof.screenshotUrl}
                        alt="Payment Receipt"
                        className="w-40 h-48 object-cover rounded-lg border border-amber-300 shadow-sm hover:opacity-90"
                      />
                    </a>
                  </div>
                )}

                {/* Financial Summary */}
                <div className="p-4 bg-[#f4efe6] rounded-xl border border-[#e0d6c5] flex justify-between items-center">
                  <div className="space-y-0.5">
                    <p className="text-[#6b5e52]">
                      Payment: <strong>{viewingOrder.paymentMethod}</strong> ({viewingOrder.paymentStatus})
                    </p>
                    <p className="text-[#6b5e52]">
                      Delivery Charge: ₹{viewingOrder.deliveryCharge.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-[#8c7a6b] block">Total Amount</span>
                    <span className="font-serif text-2xl font-bold text-[#211f1c]">
                      ₹{viewingOrder.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setViewingOrder(null);
                      handleOpenTrackingModal(viewingOrder);
                    }}
                    className="px-4 py-2 bg-[#4a3b32] text-white rounded-lg font-bold"
                  >
                    Edit Tracking
                  </button>
                  <button
                    onClick={() => setViewingOrder(null)}
                    className="px-4 py-2 border border-[#d6c7b2] rounded-lg text-[#211f1c] font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

