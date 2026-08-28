import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function Hero() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  /*
   * ============================================================
   * HERO SCROLL
   *
   * Initial:
   *     RETRO
   *
   * 1st scroll:
   *     LUXURY
   *     MADE AFFORDABLE
   *
   * Next scroll:
   *     Luxury slowly moves upward
   *
   * End:
   *     Normal Home Content
   * ============================================================
   */

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  /*
   * ============================================================
   * HERO STAGE
   *
   * 0 = Retro
   * 1 = Luxury
   *
   * Luxury remains after Retro.
   * ============================================================
   */

  const [heroStage, setHeroStage] = useState(0);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on(
      "change",
      (progress) => {
        /*
         * Luxury starts at roughly 20% scroll.
         * This keeps your half-scroll feeling responsive.
         */
        if (progress < 0.20) {
          setHeroStage(0);
        } else {
          setHeroStage(1);
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [scrollYProgress]);

  /*
   * ============================================================
   * SMOOTH SCROLL CONTROLLED VIDEO
   *
   * IMPORTANT:
   *
   * Video does NOT autoplay.
   *
   * Scroll position determines target video time.
   *
   * Instead of directly doing:
   *
   *     video.currentTime = progress * duration
   *
   * we smoothly interpolate towards the target.
   *
   * This reduces visible jumping and seeking.
   * ============================================================
   */

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    let rafId = null;

    let targetTime = 0;
    let currentTime = 0;

    let videoReady = false;

    /*
     * ------------------------------------------------------------
     * Clamp value
     * ------------------------------------------------------------
     */

    const clamp = (value, min, max) => {
      return Math.min(
        Math.max(value, min),
        max
      );
    };

    /*
     * ------------------------------------------------------------
     * Metadata loaded
     * ------------------------------------------------------------
     */

    const handleLoadedMetadata = () => {
      if (
        !video.duration ||
        !Number.isFinite(video.duration)
      ) {
        return;
      }

      videoReady = true;

      const progress =
        scrollYProgress.get();

      targetTime =
        progress * video.duration;

      currentTime = targetTime;

      video.currentTime = currentTime;
    };

    /*
     * ------------------------------------------------------------
     * Scroll changed
     *
     * Only update TARGET.
     *
     * We don't seek immediately.
     * ------------------------------------------------------------
     */

    const handleScroll = (progress) => {
      if (
        !videoReady ||
        !video.duration ||
        !Number.isFinite(video.duration)
      ) {
        return;
      }

      targetTime = clamp(
        progress * video.duration,
        0,
        Math.max(
          0,
          video.duration - 0.001
        )
      );
    };

    /*
     * ------------------------------------------------------------
     * Smooth video rendering
     * ------------------------------------------------------------
     */

    const renderVideo = () => {
      if (
        videoReady &&
        video.duration &&
        Number.isFinite(video.duration)
      ) {
        const difference =
          targetTime - currentTime;

        /*
         * Smoothness factor.
         *
         * 0.16:
         * Smooth but still responsive.
         *
         * Don't make this too low because
         * that creates noticeable delay.
         */

        currentTime +=
          difference * 0.16;

        /*
         * Snap when extremely close.
         */

        if (
          Math.abs(difference) <
          0.001
        ) {
          currentTime =
            targetTime;
        }

        /*
         * Avoid excessive video seeks.
         *
         * This is important for performance.
         */

        if (
          Math.abs(
            video.currentTime -
              currentTime
          ) > 0.025
        ) {
          video.currentTime =
            currentTime;
        }
      }

      rafId =
        requestAnimationFrame(
          renderVideo
        );
    };

    /*
     * ------------------------------------------------------------
     * Video is scroll controlled.
     *
     * Do not autoplay.
     * ------------------------------------------------------------
     */

    video.pause();

    video.addEventListener(
      "loadedmetadata",
      handleLoadedMetadata
    );

    /*
     * Metadata might already be loaded.
     */

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    /*
     * Listen to scroll.
     */

    const unsubscribe =
      scrollYProgress.on(
        "change",
        handleScroll
      );

    /*
     * Start ONE render loop.
     */

    rafId =
      requestAnimationFrame(
        renderVideo
      );

    /*
     * ------------------------------------------------------------
     * Cleanup
     * ------------------------------------------------------------
     */

    return () => {
      unsubscribe();

      video.removeEventListener(
        "loadedmetadata",
        handleLoadedMetadata
      );

      if (rafId !== null) {
        cancelAnimationFrame(
          rafId
        );
      }
    };
  }, [scrollYProgress]);

  /*
   * ============================================================
   * RETRO
   *
   * Initial:
   *     Visible
   *
   * First scroll:
   *     Smoothly fades
   *
   * After:
   *     Completely hidden
   *
   * Retro never comes back.
   * ============================================================
   */

  const retroOpacity =
    useTransform(
      scrollYProgress,
      [0, 0.10, 0.16, 0.24],
      [1, 1, 0.55, 0]
    );

  const retroScale =
    useTransform(
      scrollYProgress,
      [0, 0.24],
      [1, 1.04]
    );

  const retroY =
    useTransform(
      scrollYProgress,
      [0, 0.24],
      [0, -20]
    );

  /*
   * ============================================================
   * LUXURY
   *
   * Starts around 20%.
   *
   * Fully visible around 35%.
   *
   * Then slowly moves upward.
   *
   * It does NOT fade out.
   * ============================================================
   */

  const luxuryOpacity =
    useTransform(
      scrollYProgress,
      [0.18, 0.35],
      [0, 1]
    );

  const luxuryY =
    useTransform(
      scrollYProgress,
      [0.18, 0.35, 1],
      [35, 0, -180]
    );

  const luxuryScale =
    useTransform(
      scrollYProgress,
      [0.18, 0.35, 1],
      [0.96, 1, 0.92]
    );

  /*
   * ============================================================
   * BACKGROUND OVERLAY
   * ============================================================
   */

  const overlayOpacity =
    useTransform(
      scrollYProgress,
      [0, 0.50, 1],
      [0.78, 0.56, 0.68]
    );

  /*
   * ============================================================
   * GRAIN
   * ============================================================
   */

  const grainOpacity =
    useTransform(
      scrollYProgress,
      [0, 0.50, 1],
      [0.30, 0.14, 0.20]
    );

  /*
   * ============================================================
   * SCROLL INDICATOR
   * ============================================================
   */

  const scrollIndicatorOpacity =
    useTransform(
      scrollYProgress,
      [0, 0.60, 0.90, 1],
      [1, 1, 0.35, 0]
    );

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] bg-ink"
    >
      {/* ======================================================
          STICKY HERO
      ======================================================= */}

      <div className="sticky top-0 h-screen overflow-hidden">

        {/* ====================================================
            BACKGROUND VIDEO

            Scroll controlled only.
            No autoplay.
            No loop.
        ===================================================== */}

        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/hero-video.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        {/* ====================================================
            BASE DARK OVERLAY
        ===================================================== */}

        <div className="absolute inset-0 bg-black/30" />

        {/* ====================================================
            CINEMATIC GRADIENT
        ===================================================== */}

        <motion.div
          style={{
            opacity:
              overlayOpacity,
          }}
          className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/75"
        />

        {/* ====================================================
            GRAIN
        ===================================================== */}

        <motion.div
          style={{
            opacity:
              grainOpacity,
          }}
          className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay grain"
        />

        {/* ====================================================
            HERO CONTENT
        ===================================================== */}

        <div className="relative z-10 flex h-full items-center justify-center px-6 text-center">

          {/* ==================================================
              RETRO
          =================================================== */}

          {heroStage === 0 && (
            <motion.div
              key="retro"
              initial={{
                opacity: 0,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              style={{
                opacity:
                  retroOpacity,
                scale:
                  retroScale,
                y: retroY,
              }}
              className="absolute flex flex-col items-center will-change-transform"
            >
              <span className="mb-4 text-[11px] font-medium uppercase tracking-[0.4em] text-mist">
                Tirunelveli · Since 2026
              </span>

              <h1 className="font-display text-[20vw] leading-[0.82] text-bone sm:text-[15vw] lg:text-[11vw]">
                Retro
              </h1>
            </motion.div>
          )}

          {/* ==================================================
              LUXURY
          =================================================== */}

          {heroStage === 1 && (
            <motion.div
              key="luxury"
              style={{
                opacity:
                  luxuryOpacity,
                y: luxuryY,
                scale:
                  luxuryScale,
              }}
              className="absolute flex flex-col items-center will-change-transform"
            >
              <h2 className="font-display text-[14vw] leading-[0.82] text-bone sm:text-[11vw] lg:text-[8vw]">
                Luxury
              </h2>

              <p className="mt-5 font-display text-[9vw] italic leading-[0.9] text-bone sm:text-[6vw] lg:text-[4.5vw]">
                Made Affordable
              </p>

              <span className="mt-5 text-[10px] font-medium uppercase tracking-[0.35em] text-mist sm:text-[11px]">
                Cut for the everyday. Priced for everyone.
              </span>
            </motion.div>
          )}
        </div>

        {/* ====================================================
            SCROLL INDICATOR
        ===================================================== */}

        <motion.div
          style={{
            opacity:
              scrollIndicatorOpacity,
          }}
          className="absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-2 text-mist"
        >
          <span className="text-[10px] uppercase tracking-[0.3em]">
            Scroll
          </span>

          <motion.div
            animate={{
              y: [0, 6, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.8,
              ease: "easeInOut",
            }}
          >
            <ChevronDown
              size={16}
              strokeWidth={1.5}
            />
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
