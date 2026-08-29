import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Feather, ArrowRight, Instagram, Heart, Bookmark, Compass, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { Author, Poem, Story, Book } from "../types";
import { motion } from "motion/react";

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [rajneeshAuthor, setRajneeshAuthor] = useState<Author | null>(null);
  const [featuredPoems, setFeaturedPoems] = useState<(Poem & { author?: Author })[]>([]);
  const [latestPoems, setLatestPoems] = useState<(Poem & { author?: Author })[]>([]);
  const [latestStories, setLatestStories] = useState<(Story & { author?: Author })[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<(Book & { author?: Author })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);

        // Load Rajneesh profile
        try {
          const authorRes = await api.getAuthorByUsername("rajneesh_unwritten");
          setRajneeshAuthor(authorRes.author);
        } catch (e) {
          console.error("Rajneesh profile fetch error:", e);
        }

        const [pFeatured, pAll, sAll, bAll] = await Promise.all([
          api.getPoems({ featured: true }),
          api.getPoems(),
          api.getStories(),
          api.getBooks({ featured: true }),
        ]);

        setFeaturedPoems(pFeatured.slice(0, 3));
        setLatestPoems(pAll.slice(0, 4));
        setLatestStories(sAll.slice(0, 3));
        setFeaturedBooks(bAll.length > 0 ? bAll : (await api.getBooks()).slice(0, 3));
      } catch (err) {
        console.error("Error loading homepage data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c]">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-20 lg:py-28 border-b border-[#e8e2d5] bg-gradient-to-b from-[#f8f5ee] to-[#fbf9f5]">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-8">
          
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f2ebdf] border border-[#e0d6c5] text-[#8c7a6b] text-xs uppercase tracking-widest font-sans font-medium"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#a38044]" />
            A Literary Publishing Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-5xl md:text-7xl font-semibold tracking-tight text-[#211f1c] leading-tight"
          >
            INK & PAGES
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-serif italic text-2xl md:text-3xl text-[#a38044]"
          >
            "Where words find a page."
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-lg md:text-xl text-[#5e5246] max-w-2xl mx-auto font-sans font-light leading-relaxed"
          >
            A home for poetry, stories, writers and books. Explore quiet thoughts, heartfelt literature, and published works.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Link
              to="/poetry"
              className="px-6 py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-md shadow-sm transition-all flex items-center gap-2 border border-[#382b24]"
            >
              <Feather className="w-4 h-4 text-[#d1b072]" />
              Explore Poetry
            </Link>

            <Link
              to="/stories"
              className="px-6 py-3 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold uppercase tracking-widest rounded-md transition-all border border-[#e0d6c5] flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-[#8c7a6b]" />
              Read Stories
            </Link>

            <Link
              to="/authors"
              className="px-6 py-3 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold uppercase tracking-widest rounded-md transition-all border border-[#e0d6c5]"
            >
              Meet the Authors
            </Link>

            <Link
              to="/books"
              className="px-6 py-3 bg-[#a38044] hover:bg-[#8a6b36] text-[#ffffff] text-xs font-semibold uppercase tracking-widest rounded-md shadow-sm transition-all flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Shop Books
            </Link>
          </motion.div>

        </div>
      </section>

      {/* FEATURED AUTHOR SECTION: Rajneesh_Unwritten */}
      {rajneeshAuthor && (
        <section className="py-20 bg-[#f4efe6] border-b border-[#e8e2d5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center mb-12">
              <span className="text-xs font-sans uppercase tracking-widest text-[#a38044] font-semibold">
                Featured Author & Identity
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#211f1c] mt-1">
                Rajneesh_Unwritten
              </h2>
              <p className="font-serif italic text-lg text-[#5e5246] mt-1">
                "{rajneeshAuthor.tagline}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl p-8 md:p-12 shadow-sm">
              
              {/* Profile Image */}
              <div className="md:col-span-4 flex flex-col items-center">
                <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-[#e8ded0] shadow-md">
                  <img
                    src={rajneeshAuthor.profileImage}
                    alt={rajneeshAuthor.fullName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#211f1c] mt-4">
                  {rajneeshAuthor.fullName}
                </h3>
                <p className="text-sm font-mono text-[#a38044] font-medium">
                  @{rajneeshAuthor.username}
                </p>

                {rajneeshAuthor.instagram && (
                  <a
                    href={`https://instagram.com/${rajneeshAuthor.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium text-[#5e5246] hover:text-[#a38044] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#a38044]" />
                    @{rajneeshAuthor.instagram}
                  </a>
                )}
              </div>

              {/* Bio & Actions */}
              <div className="md:col-span-8 space-y-6">
                <div>
                  <h4 className="font-serif text-xl font-semibold text-[#4a3b32]">
                    About the Author
                  </h4>
                  <p className="text-base text-[#423a33] font-sans leading-relaxed mt-2 italic bg-[#f7f2e8] p-4 rounded-lg border-l-4 border-[#a38044]">
                    "{rajneeshAuthor.shortBio}"
                  </p>
                </div>

                <div className="text-sm text-[#5e5246] space-y-3 font-sans leading-relaxed line-clamp-4">
                  {rajneeshAuthor.fullBio.split("\n\n")[0]}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    to={`/authors/${rajneeshAuthor.username}`}
                    className="px-5 py-2.5 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-wider rounded-md flex items-center gap-2 transition-colors"
                  >
                    View Author Profile
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {rajneeshAuthor.instagram && (
                    <a
                      href={`https://instagram.com/${rajneeshAuthor.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold uppercase tracking-wider rounded-md border border-[#e0d6c5] flex items-center gap-2 transition-colors"
                    >
                      <Instagram className="w-4 h-4 text-[#a38044]" />
                      Follow on Instagram
                    </a>
                  )}
                </div>
              </div>

            </div>

          </div>
        </section>
      )}

      {/* FEATURED POETRY */}
      {featuredPoems.length > 0 && (
        <section className="py-20 border-b border-[#e8e2d5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-sans uppercase tracking-widest text-[#a38044] font-semibold">
                  Curated Selections
                </span>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#211f1c]">
                  Featured Poetry
                </h2>
              </div>
              <Link
                to="/poetry"
                className="mt-4 md:mt-0 text-sm font-semibold text-[#4a3b32] hover:text-[#a38044] flex items-center gap-1 transition-colors"
              >
                View All Poetry <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredPoems.map((poem) => (
                <div
                  key={poem.id}
                  className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="h-48 overflow-hidden relative bg-[#eae1d2]">
                    <img
                      src={poem.coverImage}
                      alt={poem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-3 left-3 bg-[#1f1b18]/80 text-[#fbf9f5] text-[10px] uppercase font-sans tracking-widest px-2.5 py-1 rounded backdrop-blur-sm">
                      {poem.category}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#211f1c] group-hover:text-[#a38044] transition-colors">
                        <Link to={`/poetry/${poem.slug}`}>{poem.title}</Link>
                      </h3>
                      <p className="text-xs text-[#8c7a6b] font-serif italic mt-1">
                        By {poem.author?.penName || "Rajneesh_Unwritten"}
                      </p>
                      <p className="text-sm text-[#5e5246] font-sans mt-3 line-clamp-3 leading-relaxed">
                        {poem.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#eae1d2] flex items-center justify-between text-xs text-[#8c7a6b]">
                      <span>{poem.publicationDate}</span>
                      <Link
                        to={`/poetry/${poem.slug}`}
                        className="text-[#4a3b32] font-semibold hover:text-[#a38044] flex items-center gap-1"
                      >
                        Read Poem <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED BOOKS & SHOP SECTION */}
      {featuredBooks.length > 0 && (
        <section className="py-20 bg-[#f4efe6] border-b border-[#e8e2d5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-sans uppercase tracking-widest text-[#a38044] font-semibold">
                  Published Collections
                </span>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#211f1c]">
                  Featured Books
                </h2>
              </div>
              <Link
                to="/books"
                className="mt-4 md:mt-0 text-xs font-bold uppercase tracking-widest px-4 py-2 bg-[#4a3b32] text-[#fbf9f5] rounded hover:bg-[#382b24] transition-colors"
              >
                Shop All Books
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredBooks.map((book) => (
                <div
                  key={book.id}
                  className="bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="aspect-[3/4] w-full max-w-[200px] mx-auto rounded-md overflow-hidden shadow-lg border border-[#d8cebe] relative group">
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 right-2 bg-[#a38044] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        {book.availability}
                      </span>
                    </div>

                    <div className="text-center">
                      <h3 className="font-serif text-2xl font-bold text-[#211f1c]">
                        <Link to={`/books/${book.slug}`} className="hover:text-[#a38044]">
                          {book.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-[#8c7a6b] font-serif italic mt-1">
                        By {book.author?.penName || "Rajneesh_Unwritten"}
                      </p>
                      <p className="text-lg font-bold text-[#4a3b32] mt-2 font-serif">
                        {book.price}
                      </p>
                      <p className="text-xs text-[#5e5246] mt-3 line-clamp-3 font-sans leading-relaxed">
                        {book.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#eae1d2] flex items-center justify-center gap-3">
                    <Link
                      to={`/books/${book.slug}`}
                      className="px-4 py-2 bg-[#f2ebdf] hover:bg-[#eae1d2] text-[#4a3b32] text-xs font-semibold rounded uppercase tracking-wider transition-colors border border-[#e0d6c5]"
                    >
                      View Book
                    </Link>

                    {book.enablePurchase && book.purchaseUrl && (
                      <a
                        href={book.purchaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold rounded uppercase tracking-wider transition-colors flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#d1b072]" />
                        {book.buttonText || "BUY BOOK"}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LATEST STORIES */}
      {latestStories.length > 0 && (
        <section className="py-20 border-b border-[#e8e2d5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-sans uppercase tracking-widest text-[#a38044] font-semibold">
                  Literary Prose
                </span>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#211f1c]">
                  Latest Stories
                </h2>
              </div>
              <Link
                to="/stories"
                className="mt-4 md:mt-0 text-sm font-semibold text-[#4a3b32] hover:text-[#a38044] flex items-center gap-1 transition-colors"
              >
                Read All Stories <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestStories.map((story) => (
                <div
                  key={story.id}
                  className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-sans uppercase tracking-wider text-[#a38044] font-bold">
                        {story.category}
                      </span>
                      <h3 className="font-serif text-xl font-bold text-[#211f1c] mt-1 group-hover:text-[#a38044] transition-colors">
                        <Link to={`/stories/${story.slug}`}>{story.title}</Link>
                      </h3>
                      <p className="text-xs text-[#8c7a6b] font-serif italic mt-0.5">
                        By {story.author?.penName || "Rajneesh_Unwritten"}
                      </p>
                      <p className="text-sm text-[#5e5246] font-sans mt-3 line-clamp-3 leading-relaxed">
                        {story.excerpt}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#eae1d2] flex items-center justify-between text-xs text-[#8c7a6b]">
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
          </div>
        </section>
      )}

      {/* PLATFORM MOTTO & NEWSLETTER */}
      <section className="py-20 bg-[#1f1b18] text-[#fbf9f5]">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <Feather className="w-10 h-10 text-[#c5a059] mx-auto" />
          <h2 className="font-serif text-3xl md:text-5xl font-semibold tracking-wide text-[#f5f1eb]">
            "Words find a home on paper."
          </h2>
          <p className="text-base text-[#a3988e] max-w-xl mx-auto font-sans leading-relaxed">
            Ink & Pages is growing into an independent multi-author literary publication house. Stay connected for new poetry collections, stories, and book releases.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email address..."
              className="w-full px-4 py-3 bg-[#2d2824] border border-[#423932] rounded-md text-sm text-[#fbf9f5] focus:outline-none focus:border-[#c5a059]"
            />
            <button className="w-full sm:w-auto px-6 py-3 bg-[#c5a059] hover:bg-[#b08d47] text-[#1f1b18] text-xs font-bold uppercase tracking-widest rounded-md transition-colors whitespace-nowrap">
              Subscribe
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
