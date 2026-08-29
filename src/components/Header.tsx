import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Search, User, Bookmark, LogOut, Shield, Menu, X, Feather, ShoppingBag, Package } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export const Header: React.FC = () => {
  const { user, logout, siteSettings } = useAuth();
  const { cartCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  React.useEffect(() => {
    setLogoError(false);
  }, [siteSettings?.logoUrl]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Poetry", path: "/poetry" },
    { name: "Stories", path: "/stories" },
    { name: "Books", path: "/books" },
    { name: "Shop", path: "/shop" },
    { name: "Authors", path: "/authors" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header id="site-header" className="sticky top-0 z-40 bg-[#fbf9f5]/95 backdrop-blur-md border-b border-[#e8e2d5] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            {siteSettings?.logoUrl && !logoError ? (
              <img
                src={siteSettings.logoUrl}
                alt={siteSettings?.siteName || "Ink & Pages"}
                className="w-10 h-10 object-contain rounded-full shadow-sm"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#4a3b32] text-[#fbf9f5] flex items-center justify-center font-serif text-xl font-bold shadow-sm group-hover:bg-[#382b24] transition-colors">
                {siteSettings?.siteName ? siteSettings.siteName.charAt(0).toUpperCase() : "I"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-semibold tracking-wider text-[#211f1c] uppercase group-hover:text-[#4a3b32] transition-colors">
                {siteSettings?.siteName || "INK & PAGES"}
              </span>
              <span className="text-[11px] font-sans tracking-widest text-[#8c7a6b] font-light -mt-1">
                {siteSettings?.tagline || "Where words find a page."}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium tracking-wide">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors py-1 relative ${
                  isActive(link.path)
                    ? "text-[#4a3b32] font-semibold"
                    : "text-[#5e5246] hover:text-[#211f1c]"
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#a38044] rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Search Icon */}
            <button
              onClick={() => navigate("/search")}
              className="p-2 text-[#5e5246] hover:text-[#211f1c] hover:bg-[#f2ebdf] rounded-full transition-colors"
              title="Search Poetry, Stories, Books & Authors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Cart Icon Button */}
            <Link
              to="/cart"
              className="relative p-2 text-[#5e5246] hover:text-[#211f1c] hover:bg-[#f2ebdf] rounded-full transition-colors"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#a38044] text-[#fbf9f5] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* SHOP BOOKS Primary CTA */}
            <Link
              to="/books"
              className="px-5 py-2.5 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md shadow-sm transition-all flex items-center gap-2 border border-[#382b24]"
            >
              <BookOpen className="w-4 h-4 text-[#d1b072]" />
              SHOP BOOKS
            </Link>

            {/* User Account / Profile Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#211f1c] text-xs font-medium rounded-md transition-colors border border-[#e0d6c5]"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-4 h-4 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="w-4 h-4 text-[#4a3b32]" />
                  )}
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-[#fbf9f5] border border-[#e0d6c5] rounded-md shadow-lg py-2 z-50 text-sm"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-[#eae1d2]">
                      <p className="font-semibold text-[#211f1c]">{user.name}</p>
                      <p className="text-xs text-[#8c7a6b] truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded bg-[#e8ded0] text-[#4a3b32] uppercase">
                        {user.role}
                      </span>
                    </div>

                    {user.role === "ADMIN" && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#4a3b32] hover:bg-[#f2ebdf] font-medium"
                      >
                        <Shield className="w-4 h-4 text-[#a38044]" />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-[#5e5246] hover:bg-[#f2ebdf]"
                    >
                      <Package className="w-4 h-4 text-[#8c7a6b]" />
                      My Orders / Tracking
                    </Link>

                    <Link
                      to="/saved"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-[#5e5246] hover:bg-[#f2ebdf]"
                    >
                      <Bookmark className="w-4 h-4 text-[#8c7a6b]" />
                      Saved Poetry
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-[#5e5246] hover:bg-[#f2ebdf]"
                    >
                      <User className="w-4 h-4 text-[#8c7a6b]" />
                      My Profile
                    </Link>

                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-red-700 hover:bg-red-50 border-t border-[#eae1d2] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-[#4a3b32] hover:text-[#211f1c] uppercase tracking-wider transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-3">
            <button
              onClick={() => navigate("/search")}
              className="p-2 text-[#5e5246] hover:text-[#211f1c]"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#4a3b32] hover:text-[#211f1c] rounded-md focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#fbf9f5] border-b border-[#e8e2d5] px-4 pt-2 pb-6 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? "bg-[#f2ebdf] text-[#4a3b32] font-semibold"
                    : "text-[#5e5246] hover:bg-[#f7f2e8]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#e8e2d5] flex flex-col gap-3">
            <Link
              to="/books"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-4 py-3 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-[#d1b072]" />
              SHOP BOOKS
            </Link>

            {user ? (
              <div className="space-y-1 pt-1">
                <p className="px-3 text-xs text-[#8c7a6b]">Logged in as <strong className="text-[#211f1c]">{user.name}</strong></p>
                {user.role === "ADMIN" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm text-[#4a3b32] font-semibold"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm text-[#5e5246] font-medium"
                >
                  My Orders & Live Tracking
                </Link>
                <Link
                  to="/saved"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm text-[#5e5246]"
                >
                  Saved Poetry
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm text-[#5e5246]"
                >
                  My Profile & Settings
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate("/");
                  }}
                  className="block w-full text-left px-3 py-2 text-sm text-red-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center px-4 py-2 border border-[#4a3b32] text-[#4a3b32] text-xs font-semibold uppercase tracking-wider rounded-md"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
