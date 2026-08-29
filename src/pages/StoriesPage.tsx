import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Search, ArrowRight, Calendar, User } from "lucide-react";
import { api } from "../lib/api";
import { Story, Category, Author } from "../types";

export const StoriesPage: React.FC = () => {
  const [stories, setStories] = useState<(Story & { author?: Author })[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sList, cList] = await Promise.all([
          api.getStories({ category: selectedCategory || undefined }),
          api.getCategories(),
        ]);
        setStories(sList);
        setCategories(cList);
      } catch (err) {
        console.error("Failed to load stories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedCategory]);

  const filteredStories = stories.filter((story) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      story.title.toLowerCase().includes(q) ||
      story.excerpt.toLowerCase().includes(q) ||
      story.content.toLowerCase().includes(q) ||
      story.author?.penName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs uppercase font-sans tracking-widest text-[#a38044]">
            <Compass className="w-3.5 h-3.5" /> Literary Fiction & Narrative
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#211f1c]">
            Short Stories & Prose
          </h1>
          <p className="font-serif italic text-lg text-[#5e5246]">
            "Engaging narratives, quiet prose, and stories born from life."
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-[#f4efe6] border border-[#e0d6c5] rounded-xl p-4 md:p-6 mb-10 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-[#8c7a6b] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search stories by title or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory("")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                selectedCategory === ""
                  ? "bg-[#4a3b32] text-[#fbf9f5]"
                  : "bg-[#fbf9f5] text-[#5e5246] hover:bg-[#e8ded0] border border-[#e0d6c5]"
              }`}
            >
              All Stories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  selectedCategory === cat.name
                    ? "bg-[#4a3b32] text-[#fbf9f5]"
                    : "bg-[#fbf9f5] text-[#5e5246] hover:bg-[#e8ded0] border border-[#e0d6c5]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Stories List Grid */}
        {loading ? (
          <div className="text-center py-20 text-[#8c7a6b] font-serif">
            Loading stories...
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="text-center py-20 bg-[#f4efe6] rounded-xl border border-[#e0d6c5] space-y-3">
            <Compass className="w-10 h-10 text-[#a38044] mx-auto opacity-60" />
            <h3 className="font-serif text-xl font-bold text-[#211f1c]">No stories found</h3>
            <p className="text-sm text-[#8c7a6b]">Try adjusting your search query or filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredStories.map((story) => (
              <div
                key={story.id}
                className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row group"
              >
                <div className="md:w-2/5 h-48 md:h-auto overflow-hidden relative">
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="md:w-3/5 p-6 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-sans uppercase tracking-widest text-[#a38044] font-bold">
                      {story.category}
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-[#211f1c] mt-1 group-hover:text-[#a38044] transition-colors">
                      <Link to={`/stories/${story.slug}`}>{story.title}</Link>
                    </h2>
                    <p className="text-xs text-[#8c7a6b] font-serif italic mt-1">
                      By{" "}
                      <Link
                        to={`/authors/${story.author?.username || "rajneesh_unwritten"}`}
                        className="text-[#4a3b32] font-semibold hover:underline"
                      >
                        {story.author?.penName || "Rajneesh_Unwritten"}
                      </Link>
                    </p>
                    <p className="text-sm text-[#5e5246] font-sans leading-relaxed mt-3 line-clamp-3">
                      {story.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#eae1d2] flex items-center justify-between text-xs text-[#8c7a6b]">
                    <span>{story.publicationDate}</span>
                    <Link
                      to={`/stories/${story.slug}`}
                      className="text-[#4a3b32] font-semibold hover:text-[#a38044] flex items-center gap-1"
                    >
                      Read Story <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
