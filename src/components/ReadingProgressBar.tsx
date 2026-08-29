import React, { useEffect, useState } from "react";

export const ReadingProgressBar: React.FC = () => {
  const [completion, setCompletion] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const currentProgress = window.scrollY;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setCompletion(Math.min(100, Math.max(0, (currentProgress / scrollHeight) * 100)));
      } else {
        setCompletion(0);
      }
    };

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-1 z-50 bg-[#e8e2d5]/40 pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="h-full bg-[#a38044] transition-all duration-100 ease-out shadow-[0_0_8px_rgba(163,128,68,0.5)]"
        style={{ width: `${completion}%` }}
      />
    </div>
  );
};
