import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Search, Tag, Check, BookOpen } from "lucide-react";
import { api } from "../lib/api";
import { Product, Book } from "../types";
import { useCart } from "../context/CartContext";

export const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const { addToCart } = useCart();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodsData, booksData] = await Promise.all([
        api.getProducts(),
        api.getBooks(),
      ]);
      setProducts(prodsData || []);
      setBooks(booksData || []);
    } catch (err) {
      console.error("Failed to load shop items", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item: { id: string; title: string; price: number; image: string }) => {
    addToCart({
      productId: item.id,
      title: item.title,
      price: item.price,
      image: item.image,
      quantity: 1,
    });
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  // Convert books to product format if needed
  const formattedBooks = books.map((b) => ({
    id: b.id,
    name: b.title,
    slug: b.slug,
    image: b.coverImage,
    description: b.description,
    price: parseFloat(b.price.replace(/[^0-9.]/g, "")) || 499,
    category: "Books",
    isBook: true,
  }));

  const allItems = [...products, ...formattedBooks];

  const filteredItems = allItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategory === "all" ||
      item.category?.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#fbf9f5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#a38044]">
            Ink & Pages Literary Store
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#211f1c] mt-2 mb-4">
            The Literary Collection
          </h1>
          <p className="text-[#6b5e52] text-base leading-relaxed">
            Discover physical poetry books, signed volumes, literary prints, and handcrafted journal collections curated by Ink & Pages.
          </p>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-[#e8e2d5]">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8c7a6b]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or books..."
              className="w-full pl-9 pr-4 py-2 bg-[#f2ebdf] border border-[#e0d6c5] rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#4a3b32]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                selectedCategory === "all"
                  ? "bg-[#4a3b32] text-[#fbf9f5]"
                  : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setSelectedCategory("Books")}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                selectedCategory === "Books"
                  ? "bg-[#4a3b32] text-[#fbf9f5]"
                  : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
              }`}
            >
              Books
            </button>
            <button
              onClick={() => setSelectedCategory("Merchandise")}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                selectedCategory === "Merchandise"
                  ? "bg-[#4a3b32] text-[#fbf9f5]"
                  : "bg-[#f2ebdf] text-[#5e5246] hover:bg-[#eae1d2]"
              }`}
            >
              Merchandise & Prints
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-[#4a3b32] border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-sm text-[#8c7a6b]">Loading shop items...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          /* Empty State */
          <div className="bg-[#f2ebdf]/50 border border-[#e8e2d5] rounded-xl p-12 text-center max-w-lg mx-auto my-12">
            <ShoppingBag className="w-12 h-12 text-[#a38044] mx-auto mb-4 opacity-80" />
            <h3 className="font-serif text-2xl font-semibold text-[#211f1c] mb-2">
              No products available yet
            </h3>
            <p className="text-sm text-[#6b5e52] mb-6">
              Our store collection is currently being prepared by our editors and author. Check back soon for official publications and merch!
            </p>
            <Link
              to="/books"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#382b24] transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#d1b072]" />
              Browse Published Books
            </Link>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => {
              const isAdded = addedIds[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-[#fbf9f5] border border-[#e8e2d5] rounded-xl overflow-hidden hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-[#e8e2d5]">
                    <img
                      src={item.image || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {item.category && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#211f1c]/80 text-[#fbf9f5] text-[10px] font-semibold uppercase tracking-wider rounded backdrop-blur-sm">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#211f1c] mb-2 group-hover:text-[#4a3b32] transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#6b5e52] line-clamp-2 mb-4 leading-relaxed">
                        {item.description || "Official Ink & Pages publication item."}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#f2ebdf] flex items-center justify-between">
                      <div>
                        <span className="text-xs text-[#8c7a6b] block">Price</span>
                        <span className="font-serif text-lg font-bold text-[#211f1c]">
                          ₹{item.price.toFixed(2)}
                        </span>
                      </div>

                      <button
                        onClick={() =>
                          handleAddToCart({
                            id: item.id,
                            title: item.name,
                            price: item.price,
                            image: item.image,
                          })
                        }
                        className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-all flex items-center gap-2 ${
                          isAdded
                            ? "bg-green-700 text-white"
                            : "bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5]"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5 text-[#d1b072]" /> Add To Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
