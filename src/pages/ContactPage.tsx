import React, { useState } from "react";
import { Mail, Send, CheckCircle2, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const ContactPage: React.FC = () => {
  const { siteSettings } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="text-center space-y-4">
          <span className="inline-block px-3 py-1 bg-[#f2ebdf] border border-[#e0d6c5] rounded-full text-xs font-sans uppercase tracking-widest text-[#a38044]">
            Get In Touch
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#211f1c]">
            Contact & Literary Submissions
          </h1>
          <p className="font-serif italic text-lg text-[#5e5246]">
            "Have a query, feedback, or poetry submission? Reach out to us."
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Contact Details */}
          <div className="md:col-span-5 bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#211f1c]">
              Contact Details
            </h2>

            <div className="space-y-4 text-sm text-[#5e5246]">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#a38044] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#211f1c]">Official Email:</strong>
                  <a href={`mailto:${siteSettings?.contactEmail || "contact@inkandpages.com"}`} className="hover:underline text-[#4a3b32]">
                    {siteSettings?.contactEmail || "contact@inkandpages.com"}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-[#a38044] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#211f1c]">Author Inquiries:</strong>
                  <span>We welcome poetry and book submissions from independent authors.</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#eae1d2]">
              <p className="text-xs text-[#8c7a6b] italic font-serif">
                "Words find a page when shared with an open heart."
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-7 bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                <h3 className="font-serif text-2xl font-bold text-[#211f1c]">Message Sent!</h3>
                <p className="text-sm text-[#5e5246]">
                  Thank you for writing to Ink & Pages. We will review your message and respond shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2 bg-[#4a3b32] text-[#fbf9f5] text-xs font-semibold rounded uppercase"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4a3b32] uppercase mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a3b32] uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a3b32] uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a3b32] uppercase mb-1">Your Message</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-lg text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5] text-xs font-semibold uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4 text-[#d1b072]" /> Send Message
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
