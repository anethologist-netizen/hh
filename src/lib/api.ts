import { User, Author, Poem, Story, Book, Comment, Category, Tag, SiteSettings, AdminAnalytics, Product, Order } from "../types";

const getAuthHeader = () => {
  const token = localStorage.getItem("ink_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");
    return data;
  },

  googleLogin: async (payload: {
    email: string;
    name?: string;
    photoUrl?: string;
    googleUid?: string;
    firebaseUid?: string;
    provider?: string;
  }) => {
    const res = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Google authentication failed");
    return data;
  },

  facebookLogin: async (payload: {
    email: string;
    name?: string;
    photoUrl?: string;
    facebookUid?: string;
    firebaseUid?: string;
    provider?: string;
  }) => {
    const res = await fetch("/api/auth/facebook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Facebook authentication failed");
    return data;
  },

  socialLogin: async (payload: {
    email: string;
    name?: string;
    photoUrl?: string;
    googleUid?: string;
    facebookUid?: string;
    firebaseUid?: string;
    provider: string;
  }) => {
    const res = await fetch("/api/auth/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Social authentication failed");
    return data;
  },

  register: async (name: string, email: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data;
  },

  getMe: async () => {
    const res = await fetch("/api/auth/me", {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user;
  },

  updateProfile: async (payload: { name?: string; currentPassword?: string; newPassword?: string; avatar?: string }) => {
    const res = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Update failed");
    return data;
  },

  forgotPassword: async (email: string) => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to generate password reset code");
    return data;
  },

  resetPassword: async (email: string, code: string, newPassword: string) => {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to reset password");
    return data;
  },

  // Site Settings
  getSiteSettings: async (): Promise<SiteSettings> => {
    const res = await fetch("/api/site/settings");
    return await res.json();
  },

  // Authors
  getAuthors: async (): Promise<Author[]> => {
    const res = await fetch("/api/authors", { headers: getAuthHeader() });
    return await res.json();
  },

  getAuthorByUsername: async (username: string): Promise<{ author: Author; poems: Poem[]; stories: Story[]; books: Book[] }> => {
    const res = await fetch(`/api/authors/by-username/${username}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Author not found");
    return await res.json();
  },

  // Poems
  getPoems: async (params?: { category?: string; tag?: string; authorId?: string; featured?: boolean }): Promise<(Poem & { author?: Author })[]> => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.tag) query.append("tag", params.tag);
    if (params?.authorId) query.append("authorId", params.authorId);
    if (params?.featured) query.append("featured", "true");

    const res = await fetch(`/api/poems?${query.toString()}`, { headers: getAuthHeader() });
    return await res.json();
  },

  getPoemBySlug: async (slug: string): Promise<{ poem: Poem & { author?: Author }; related: (Poem & { author?: Author })[]; isLiked: boolean; isSaved: boolean }> => {
    const res = await fetch(`/api/poems/${slug}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Poem not found");
    return await res.json();
  },

  toggleLikePoem: async (poemId: string): Promise<{ isLiked: boolean; likesCount: number }> => {
    const res = await fetch(`/api/poems/${poemId}/like`, {
      method: "POST",
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error("Authentication required to like poems");
    return await res.json();
  },

  toggleSavePoem: async (poemId: string): Promise<{ isSaved: boolean; savesCount: number }> => {
    const res = await fetch(`/api/poems/${poemId}/save`, {
      method: "POST",
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error("Authentication required to save poems");
    return await res.json();
  },

  getSavedPoems: async (): Promise<(Poem & { author?: Author })[]> => {
    const res = await fetch("/api/user/saved", { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Authentication required");
    return await res.json();
  },

  // Stories
  getStories: async (params?: { category?: string; authorId?: string; featured?: boolean }): Promise<(Story & { author?: Author })[]> => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.authorId) query.append("authorId", params.authorId);
    if (params?.featured) query.append("featured", "true");

    const res = await fetch(`/api/stories?${query.toString()}`, { headers: getAuthHeader() });
    return await res.json();
  },

  getStoryBySlug: async (slug: string): Promise<{ story: Story & { author?: Author } }> => {
    const res = await fetch(`/api/stories/${slug}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Story not found");
    return await res.json();
  },

  // Books
  getBooks: async (params?: { authorId?: string; featured?: boolean }): Promise<(Book & { author?: Author })[]> => {
    const query = new URLSearchParams();
    if (params?.authorId) query.append("authorId", params.authorId);
    if (params?.featured) query.append("featured", "true");

    const res = await fetch(`/api/books?${query.toString()}`, { headers: getAuthHeader() });
    return await res.json();
  },

  getBookBySlug: async (slug: string): Promise<{ book: Book & { author?: Author } }> => {
    const res = await fetch(`/api/books/${slug}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Book not found");
    return await res.json();
  },

  // Categories & Tags
  getCategories: async (): Promise<Category[]> => {
    const res = await fetch("/api/categories");
    return await res.json();
  },

  getTags: async (): Promise<Tag[]> => {
    const res = await fetch("/api/tags");
    return await res.json();
  },

  // Search
  search: async (q: string): Promise<{ poems: (Poem & { author?: Author })[]; stories: (Story & { author?: Author })[]; books: (Book & { author?: Author })[]; authors: Author[] }> => {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    return await res.json();
  },

  // Comments
  getComments: async (targetType: "poem" | "story", targetId: string): Promise<Comment[]> => {
    const res = await fetch(`/api/comments/${targetType}/${targetId}`, { headers: getAuthHeader() });
    return await res.json();
  },

  postComment: async (targetType: "poem" | "story", targetId: string, content: string): Promise<Comment> => {
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ targetType, targetId, content }),
    });
    if (!res.ok) throw new Error("Failed to post comment. Ensure you are logged in.");
    return await res.json();
  },

  // ADMIN API CALLS
  getAdminAnalytics: async (): Promise<AdminAnalytics> => {
    const res = await fetch("/api/admin/analytics", { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Admin access required");
    return await res.json();
  },

  updateAdminSettings: async (settings: Partial<SiteSettings>) => {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || errData.message || "Could not save website settings. Please try again.");
    }
    return await res.json();
  },

  // Admin Authors
  createAuthor: async (data: Partial<Author>) => {
    const res = await fetch("/api/admin/authors", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create author");
    return await res.json();
  },

  updateAuthor: async (id: string, data: Partial<Author>) => {
    const res = await fetch(`/api/admin/authors/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update author");
    return await res.json();
  },

  deleteAuthor: async (id: string) => {
    const res = await fetch(`/api/admin/authors/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Admin Poems
  createPoem: async (data: Partial<Poem>) => {
    const res = await fetch("/api/admin/poems", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create poem");
    return await res.json();
  },

  updatePoem: async (id: string, data: Partial<Poem>) => {
    const res = await fetch(`/api/admin/poems/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update poem");
    return await res.json();
  },

  deletePoem: async (id: string) => {
    const res = await fetch(`/api/admin/poems/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Admin Stories
  createStory: async (data: Partial<Story>) => {
    const res = await fetch("/api/admin/stories", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create story");
    return await res.json();
  },

  updateStory: async (id: string, data: Partial<Story>) => {
    const res = await fetch(`/api/admin/stories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update story");
    return await res.json();
  },

  deleteStory: async (id: string) => {
    const res = await fetch(`/api/admin/stories/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Admin Books
  createBook: async (data: Partial<Book>) => {
    const res = await fetch("/api/admin/books", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create book");
    return await res.json();
  },

  updateBook: async (id: string, data: Partial<Book>) => {
    const res = await fetch(`/api/admin/books/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update book");
    return await res.json();
  },

  deleteBook: async (id: string) => {
    const res = await fetch(`/api/admin/books/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Admin Users
  getAdminUsers: async (): Promise<User[]> => {
    const res = await fetch("/api/admin/users", { headers: getAuthHeader() });
    return await res.json();
  },

  updateUserRole: async (id: string, role: "ADMIN" | "USER") => {
    const res = await fetch(`/api/admin/users/${id}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ role }),
    });
    return await res.json();
  },

  // Admin Comments
  getAdminComments: async (): Promise<Comment[]> => {
    const res = await fetch("/api/admin/comments", { headers: getAuthHeader() });
    return await res.json();
  },

  updateCommentStatus: async (id: string, status: "approved" | "pending") => {
    const res = await fetch(`/api/admin/comments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ status }),
    });
    return await res.json();
  },

  deleteComment: async (id: string) => {
    const res = await fetch(`/api/admin/comments/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Products (Shop)
  getProducts: async (): Promise<Product[]> => {
    const res = await fetch("/api/products", { headers: getAuthHeader() });
    return await res.json();
  },

  getProduct: async (idOrSlug: string): Promise<Product> => {
    const res = await fetch(`/api/products/${idOrSlug}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Product not found");
    return await res.json();
  },

  createProduct: async (data: Partial<Product>): Promise<Product> => {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create product");
    return await res.json();
  },

  updateProduct: async (id: string, data: Partial<Product>): Promise<Product> => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update product");
    return await res.json();
  },

  deleteProduct: async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    return await res.json();
  },

  // Orders & Checkout
  createOrder: async (orderData: any): Promise<{ success: boolean; order: Order }> => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(orderData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to create order");
    return data;
  },

  uploadPaymentProof: async (orderId: string, proofData: { screenshotUrl: string; transactionRef?: string; customerName?: string; amount?: number }): Promise<{ success: boolean; order: Order }> => {
    const res = await fetch(`/api/orders/${orderId}/payment-proof`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(proofData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to upload payment proof");
    return data;
  },

  getOrder: async (id: string): Promise<Order> => {
    const res = await fetch(`/api/orders/${id}`, { headers: getAuthHeader() });
    if (!res.ok) throw new Error("Order not found");
    return await res.json();
  },

  trackOrder: async (query: string, contact?: string): Promise<Order> => {
    const params = new URLSearchParams();
    if (contact) params.set("contact", contact);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`/api/orders/track/${encodeURIComponent(query)}${qs}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Order not found");
    return data;
  },

  getUserOrders: async (query?: { email?: string; phone?: string }): Promise<Order[]> => {
    const params = new URLSearchParams();
    if (query?.email) params.set("email", query.email);
    if (query?.phone) params.set("phone", query.phone);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`/api/user/orders${qs}`, { headers: getAuthHeader() });
    return await res.json();
  },

  cancelUserOrder: async (orderId: string, reason?: string): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/user/orders/${orderId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to cancel order");
    return data;
  },

  requestOrderRefund: async (orderId: string, reason: string): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/user/orders/${orderId}/request-refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to request refund");
    return data;
  },

  getAdminOrders: async (): Promise<Order[]> => {
    const res = await fetch("/api/admin/orders", { headers: getAuthHeader() });
    return await res.json();
  },

  acceptOrder: async (orderId: string): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/admin/orders/${orderId}/accept`, {
      method: "POST",
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to accept order");
    return data;
  },

  rejectOrder: async (orderId: string, rejectionReason: string): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/admin/orders/${orderId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ rejectionReason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to reject order");
    return data;
  },

  saveTracking: async (orderId: string, trackingData: { trackingId: string; courier: string; trackingUrl?: string; shippingDate?: string; estimatedDelivery?: string; updateStatusToShipped?: boolean }): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/admin/orders/${orderId}/tracking`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(trackingData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save tracking details");
    return data;
  },

  processRefund: async (orderId: string, refundData: { refundAmount: number; refundNotes?: string; refundStatus?: string; isCompleted?: boolean }): Promise<{ success: boolean; order: Order; message: string }> => {
    const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(refundData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to process refund");
    return data;
  },

  updateOrderStatus: async (orderId: string, payload: { orderStatus?: string; paymentStatus?: string; refundStatus?: string; rejectionReason?: string; trackingInfo?: any; notes?: string }): Promise<{ success: boolean; order: Order }> => {
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to update order status");
    return await res.json();
  },

  deleteOrder: async (orderId: string): Promise<{ message: string }> => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error("Failed to delete order");
    return await res.json();
  },

  getAdminPayments: async (): Promise<Order[]> => {
    const res = await fetch("/api/admin/payments", { headers: getAuthHeader() });
    return await res.json();
  },

  approvePayment: async (orderId: string): Promise<{ success: boolean; order: Order }> => {
    const res = await fetch(`/api/admin/payments/${orderId}/approve`, {
      method: "POST",
      headers: { ...getAuthHeader() },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to approve payment");
    return data;
  },

  rejectPayment: async (orderId: string, adminNotes?: string): Promise<{ success: boolean; order: Order }> => {
    const res = await fetch(`/api/admin/payments/${orderId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ adminNotes }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to reject payment");
    return data;
  },

  uploadImage: async (imageData: string): Promise<{ url: string }> => {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeader() },
      body: JSON.stringify({ image: imageData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Image upload failed");
    return data;
  },
};
