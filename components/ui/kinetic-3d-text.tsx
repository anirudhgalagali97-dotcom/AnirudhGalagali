"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function Kinetic3DHeadline({ className }: { className?: string }) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    const ctx = gsap.context(() => {
      const chars = textEl.querySelectorAll(".k3d-char");
      const line1Chars = textEl.querySelectorAll(".k3d-char-top");
      const line2Chars = textEl.querySelectorAll(".k3d-char-bottom");
      const highlightChars = textEl.querySelectorAll(".k3d-highlight .k3d-char");

      // 1. Line 1: Orchestrated TOP DROP (cascades down from above)
      gsap.fromTo(
        line1Chars,
        {
          opacity: 0,
          y: -44,
          rotateX: 60,
          rotateY: -8,
          z: -50,
          scale: 0.88,
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          z: 0,
          scale: 1,
          stagger: 0.024,
          duration: 0.95,
          ease: "power3.out",
          delay: 0.62,
        }
      );

      // 2. Line 2: Orchestrated BELOW DROP (cascades up from below)
      gsap.fromTo(
        line2Chars,
        {
          opacity: 0,
          y: 44,
          rotateX: -60,
          rotateY: 8,
          z: -50,
          scale: 0.88,
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          z: 0,
          scale: 1,
          stagger: 0.022,
          duration: 0.95,
          ease: "power3.out",
          delay: 0.80,
        }
      );

      // Subtle pulse on the highlighted 3D words once both lines are settled
      gsap.to(highlightChars, {
        z: 14,
        stagger: {
          each: 0.04,
          repeat: -1,
          yoyo: true,
        },
        duration: 2.2,
        ease: "sine.inOut",
        delay: 1.7,
      });

      // 2. Interactive 3D Cursor Parallax
      const handleMouseMove = (e: MouseEvent) => {
        const rect = container.getBoundingClientRect();
        const normX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const normY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

        // Tilt whole headline in 3D
        gsap.to(textEl, {
          rotateY: normX * 14,
          rotateX: -normY * 12,
          transformPerspective: 1200,
          duration: 0.6,
          ease: "power2.out",
        });

        // Dynamic 3D lighting shadow shift based on cursor angle
        const lightX = -normX * 3;
        const lightY = 2 - normY * 3;

        chars.forEach((c) => {
          const el = c as HTMLElement;
          const isHighlight = el.closest(".k3d-highlight");
          if (isHighlight) {
            el.style.textShadow = `${lightX.toFixed(1)}px ${lightY.toFixed(1)}px 0 #92c4f8, ${(lightX * 1.5).toFixed(1)}px ${(lightY * 1.5).toFixed(1)}px 1px rgba(8,107,217,0.3), 0 8px 18px rgba(8,107,217,0.22)`;
          } else {
            el.style.textShadow = `${lightX.toFixed(1)}px ${lightY.toFixed(1)}px 0 #c2dbf8, ${(lightX * 1.5).toFixed(1)}px ${(lightY * 1.5).toFixed(1)}px 1px rgba(14,47,89,0.18), 0 8px 14px rgba(14,47,89,0.12)`;
          }
        });
      };

      const handleMouseLeave = () => {
        gsap.to(textEl, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.9,
          ease: "power3.out",
        });

        chars.forEach((c) => {
          const el = c as HTMLElement;
          const isHighlight = el.closest(".k3d-highlight");
          if (isHighlight) {
            el.style.textShadow = "0 1px 0 #92c4f8, 0 2px 1px rgba(8,107,217,0.3), 0 6px 14px rgba(8,107,217,0.2)";
          } else {
            el.style.textShadow = "0 1px 0 #c2dbf8, 0 2px 1px rgba(14,47,89,0.15), 0 5px 10px rgba(14,47,89,0.1)";
          }
        });
      };

      container.addEventListener("mousemove", handleMouseMove);
      container.addEventListener("mouseleave", handleMouseLeave);

      // 3. Scroll Motion: 3D perspective depth roll as user scrolls
      gsap.to(textEl, {
        scrollTrigger: {
          trigger: container,
          start: "top center",
          end: "bottom top",
          scrub: 1.2,
        },
        rotateX: -15,
        z: -50,
        y: -20,
        scale: 0.96,
        ease: "none",
      });
    }, container);

    return () => ctx.revert();
  }, []);

  // Kinetic individual character hover elevation in 3D
  const handleCharMouseEnter = (e: React.MouseEvent<HTMLSpanElement>) => {
    gsap.to(e.currentTarget, {
      z: 32,
      scale: 1.15,
      rotateZ: (Math.random() - 0.5) * 8,
      duration: 0.2,
      ease: "power2.out",
    });
  };

  const handleCharMouseLeave = (e: React.MouseEvent<HTMLSpanElement>) => {
    gsap.to(e.currentTarget, {
      z: 0,
      scale: 1,
      rotateZ: 0,
      duration: 0.5,
      ease: "power3.out",
    });
  };

  const line1 = "You bring the idea.";
  const line2Part1 = "I'll help ";
  const line2Highlight = "bring it to life.";

  return (
    <h1
      ref={containerRef}
      aria-label="You bring the idea. I'll help bring it to life."
      className={cn(
        "mb-3.5 max-w-4xl text-[28px] font-semibold leading-[1.14] tracking-[-.047em] sm:mb-4 sm:text-[42px] md:text-[49px] text-[#0e2f59] perspective-[1200px] select-none",
        className
      )}
      style={{ perspective: 1200 }}
    >
      <div
        ref={textRef}
        className="will-change-transform inline-block"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Line 1 - Orchestrated Top Drop */}
        <span className="k3d-line-top block" style={{ transformStyle: "preserve-3d" }}>
          {line1.split(" ").map((word, wIdx) => (
            <React.Fragment key={`l1-w-${wIdx}`}>
              <span
                className="inline-block whitespace-nowrap mr-[0.27em]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {word.split("").map((char, cIdx) => (
                  <span
                    key={`l1-c-${wIdx}-${cIdx}`}
                    className="k3d-char k3d-char-top inline-block cursor-default will-change-transform transition-colors"
                    style={{
                      transformStyle: "preserve-3d",
                      backfaceVisibility: "hidden",
                      textShadow:
                        "0 1px 0 #c2dbf8, 0 2px 1px rgba(14,47,89,0.15), 0 5px 10px rgba(14,47,89,0.1)",
                    }}
                    onMouseEnter={handleCharMouseEnter}
                    onMouseLeave={handleCharMouseLeave}
                  >
                    {char}
                  </span>
                ))}
              </span>
              {" "}
            </React.Fragment>
          ))}
        </span>

        {/* Line 2 - Orchestrated Below Drop */}
        <span className="k3d-line-bottom block" style={{ transformStyle: "preserve-3d" }}>
          {line2Part1.split(" ").map((word, wIdx) => {
            if (!word) return null;
            return (
              <React.Fragment key={`l2-w-${wIdx}`}>
                <span
                  className="inline-block whitespace-nowrap mr-[0.27em]"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {word.split("").map((char, cIdx) => (
                    <span
                      key={`l2-c-${wIdx}-${cIdx}`}
                      className="k3d-char k3d-char-bottom inline-block cursor-default will-change-transform"
                      style={{
                        transformStyle: "preserve-3d",
                        backfaceVisibility: "hidden",
                        textShadow:
                          "0 1px 0 #c2dbf8, 0 2px 1px rgba(14,47,89,0.15), 0 5px 10px rgba(14,47,89,0.1)",
                      }}
                      onMouseEnter={handleCharMouseEnter}
                      onMouseLeave={handleCharMouseLeave}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                {" "}
              </React.Fragment>
            );
          })}

          {/* Highlighted 3D Phrase */}
          <span
            className="k3d-highlight text-[#086bd9] inline-block"
            style={{ transformStyle: "preserve-3d" }}
          >
            {line2Highlight.split(" ").map((word, wIdx) => (
              <React.Fragment key={`l2h-w-${wIdx}`}>
                <span
                  className="inline-block whitespace-nowrap mr-[0.27em]"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {word.split("").map((char, cIdx) => (
                    <span
                      key={`l2h-c-${wIdx}-${cIdx}`}
                      className="k3d-char k3d-char-bottom inline-block cursor-default will-change-transform"
                      style={{
                        transformStyle: "preserve-3d",
                        backfaceVisibility: "hidden",
                        textShadow:
                          "0 1px 0 #92c4f8, 0 2px 1px rgba(8,107,217,0.3), 0 6px 14px rgba(8,107,217,0.2)",
                      }}
                      onMouseEnter={handleCharMouseEnter}
                      onMouseLeave={handleCharMouseLeave}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                {" "}
              </React.Fragment>
            ))}
          </span>
        </span>
      </div>
    </h1>
  );
}

