import React from "react";
import { Link } from "react-router-dom";
import { Feather, Instagram, Twitter, Facebook, Youtube, Linkedin, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Footer: React.FC = () => {
  const { siteSettings } = useAuth();
  const [logoError, setLogoError] = React.useState(false);

  React.useEffect(() => {
    setLogoError(false);
  }, [siteSettings?.logoUrl]);

  const formatSocialUrl = (value: string | undefined, platform: string) => {
    if (!value || !value.trim()) return null;
    const val = value.trim();
    if (val.startsWith("http://") || val.startsWith("https://")) {
      return val;
    }
    const cleanHandle = val.replace(/^@/, "");
    switch (platform) {
      case "instagram": return `https://instagram.com/${cleanHandle}`;
      case "twitter": return `https://twitter.com/${cleanHandle}`;
      case "facebook": return `https://facebook.com/${cleanHandle}`;
      case "youtube": return `https://youtube.com/${cleanHandle}`;
      case "linkedin": return `https://linkedin.com/in/${cleanHandle}`;
      default: return val;
    }
  };

  const instagramUrl = formatSocialUrl(siteSettings?.instagram, "instagram");
  const youtubeUrl = formatSocialUrl(siteSettings?.youtube, "youtube");
  const facebookUrl = formatSocialUrl(siteSettings?.facebook, "facebook");
  const twitterUrl = formatSocialUrl(siteSettings?.twitter, "twitter");
  const linkedinUrl = formatSocialUrl(siteSettings?.linkedin, "linkedin");
  const otherUrl = formatSocialUrl(siteSettings?.otherLink, "other");

  const hasAnySocial = Boolean(instagramUrl || youtubeUrl || facebookUrl || twitterUrl || linkedinUrl || otherUrl);

  return (
    <footer id="site-footer" className="bg-[#1f1b18] text-[#e3ded8] pt-16 pb-12 border-t border-[#382f2a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#382f2a]">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              {siteSettings?.logoUrl && !logoError ? (
                <img
                  src={siteSettings.logoUrl}
                  alt={siteSettings?.siteName || "Ink & Pages"}
                  className="w-10 h-10 object-contain rounded-full"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#c5a059] text-[#1f1b18] flex items-center justify-center font-serif text-lg font-bold">
                  {siteSettings?.siteName ? siteSettings.siteName.charAt(0).toUpperCase() : "I"}
                </div>
              )}
              <span className="font-serif text-2xl font-semibold tracking-wider text-[#f5f1eb] uppercase">
                {siteSettings?.siteName || "INK & PAGES"}
              </span>
            </div>
            <p className="font-serif italic text-lg text-[#c5a059]">
              "{siteSettings?.tagline || "Where words find a page."}"
            </p>
            <p className="text-sm text-[#a3988e] leading-relaxed max-w-md">
              A curated home for poetry, short literature, independent authors, and published books. Bringing voices together on warm parchment pages.
            </p>

            {hasAnySocial && (
              <div className="flex items-center space-x-3 pt-2 flex-wrap gap-y-2">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="YouTube"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {twitterUrl && (
                  <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="X / Twitter"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {otherUrl && (
                  <a
                    href={otherUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#2d2824] flex items-center justify-center text-[#c5a059] hover:bg-[#c5a059] hover:text-[#1f1b18] transition-colors"
                    aria-label="Official Website or Profile"
                  >
                    <Globe className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-[#f5f1eb] mb-4 uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#a3988e]">
              <li>
                <Link to="/poetry" className="hover:text-[#c5a059] transition-colors">
                  Poetry Collection
                </Link>
              </li>
              <li>
                <Link to="/stories" className="hover:text-[#c5a059] transition-colors">
                  Short Stories
                </Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-[#c5a059] transition-colors">
                  Shop Books
                </Link>
              </li>
              <li>
                <Link to="/authors" className="hover:text-[#c5a059] transition-colors">
                  Featured Authors
                </Link>
              </li>
              <li>
                <Link to="/authors/rajneesh_unwritten" className="hover:text-[#c5a059] transition-colors text-[#c5a059]">
                  Rajneesh_Unwritten
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-[#f5f1eb] mb-4 uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-[#a3988e]">
              <li>
                <Link to="/orders" className="hover:text-[#c5a059] transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#c5a059] transition-colors">
                  Customer Profile
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#c5a059] transition-colors">
                  About Ink & Pages
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#c5a059] transition-colors">
                  Contact & Submissions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#c5a059] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#c5a059] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#82776c] gap-4">
          <p>{siteSettings?.footerText || "© INK & PAGES. All rights reserved."}</p>
          <p className="flex items-center gap-1">
            Crafted for readers, poets, and dreamers everywhere.
          </p>
        </div>
      </div>
    </footer>
  );
};
