import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Feather, ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { Poem, Author } from "../types";
import { useAuth } from "../context/AuthContext";

export const SavedPoetryPage: React.FC = () => {
  const { user } = useAuth();
  const [savedPoems, setSavedPoems] = useState<(Poem & { author?: Author })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const data = await api.getSavedPoems();
        setSavedPoems(data);
      } catch (err) {
        console.error("Failed to load saved poems:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center py-20 px-4 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#211f1c]">Sign In Required</h2>
        <p className="text-[#8c7a6b] mt-2 mb-6">Please sign in to view your saved bookmarks.</p>
        <Link to="/login" className="px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs font-sans uppercase tracking-widest text-[#a38044]">
            <Bookmark className="w-3.5 h-3.5 text-[#a38044]" /> Saved Library
          </div>
          <h1 className="font-serif text-4xl font-bold text-[#211f1c]">
            Your Saved Poetry
          </h1>
          <p className="font-serif italic text-sm text-[#8c7a6b]">
            Your personal collection of bookmarked stanzas and verses.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#8c7a6b] font-serif">
            Loading saved bookmarks...
          </div>
        ) : savedPoems.length === 0 ? (
          <div className="text-center py-20 bg-[#f8f5ee] rounded-xl border border-[#e0d6c5] space-y-3">
            <Feather className="w-10 h-10 text-[#a38044] mx-auto opacity-50" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">No Saved Poems Yet</h3>
            <p className="text-sm text-[#8c7a6b]">Click the "Save Poem" bookmark button on any poem page to save it here.</p>
            <Link to="/poetry" className="inline-block px-5 py-2.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded">
              Browse Poetry
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedPoems.map((poem) => (
              <div
                key={poem.id}
                className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-sans uppercase font-bold text-[#a38044]">{poem.category}</span>
                  <h3 className="font-serif text-2xl font-bold text-[#211f1c] mt-1">
                    <Link to={`/poetry/${poem.slug}`} className="hover:text-[#a38044]">{poem.title}</Link>
                  </h3>
                  <p className="text-xs text-[#8c7a6b] italic">By {poem.author?.penName || "Rajneesh_Unwritten"}</p>
                  <p className="text-xs text-[#5e5246] line-clamp-3 mt-3">{poem.excerpt}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#eae1d2] flex justify-end">
                  <Link
                    to={`/poetry/${poem.slug}`}
                    className="px-3 py-1.5 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold uppercase rounded flex items-center gap-1"
                  >
                    Read Poem <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
