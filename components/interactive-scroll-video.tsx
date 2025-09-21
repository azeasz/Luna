"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { HyperspeedAnimation } from "./hyperspeed-animation"

export function InteractiveScrollVideo() {
  const [showDashboard, setShowDashboard] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [userInteracted, setUserInteracted] = useState(false)
  const idleVideoRef = useRef<HTMLVideoElement>(null)
  const frameVideoRef = useRef<HTMLVideoElement>(null)
  const idle2VideoRef = useRef<HTMLVideoElement>(null)

  const safeVideoPlay = async (video: HTMLVideoElement | null) => {
    if (!video) return

    try {
      await video.play()
    } catch (error) {
      console.log("[v0] Video play interrupted, waiting for user interaction:", error)
      // Video will be played after user interaction
    }
  }

  useEffect(() => {
    const handleUserInteraction = () => {
      setUserInteracted(true)
      // Try to play the appropriate video after user interaction
      if (scrollProgress === 0 && idleVideoRef.current) {
        safeVideoPlay(idleVideoRef.current)
      } else if (scrollProgress >= 0.85 && idle2VideoRef.current) {
        safeVideoPlay(idle2VideoRef.current)
      }
    }

    if (!userInteracted) {
      document.addEventListener("click", handleUserInteraction, { once: true })
      document.addEventListener("scroll", handleUserInteraction, { once: true })
      document.addEventListener("touchstart", handleUserInteraction, { once: true })
    }

    return () => {
      document.removeEventListener("click", handleUserInteraction)
      document.removeEventListener("scroll", handleUserInteraction)
      document.removeEventListener("touchstart", handleUserInteraction)
    }
  }, [userInteracted, scrollProgress])

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = Math.max(0, Math.min(1, scrollTop / documentHeight))

      setScrollProgress(progress)

      if (!userInteracted) return

      if (progress === 0) {
        if (idleVideoRef.current) {
          safeVideoPlay(idleVideoRef.current)
        }
        if (frameVideoRef.current) {
          frameVideoRef.current.pause()
        }
        if (idle2VideoRef.current) {
          idle2VideoRef.current.pause()
        }
      } else if (progress < 0.85) {
        if (idleVideoRef.current) {
          idleVideoRef.current.pause()
        }
        if (frameVideoRef.current) {
          const duration = frameVideoRef.current.duration
          if (duration) {
            frameVideoRef.current.currentTime = (progress / 0.85) * duration
          }
        }
        if (idle2VideoRef.current) {
          idle2VideoRef.current.pause()
        }
      } else {
        if (idleVideoRef.current) {
          idleVideoRef.current.pause()
        }
        if (frameVideoRef.current) {
          frameVideoRef.current.pause()
        }
        if (idle2VideoRef.current) {
          safeVideoPlay(idle2VideoRef.current)
        }
      }
    }

    window.addEventListener("scroll", handleScroll)
    handleScroll()

    return () => window.removeEventListener("scroll", handleScroll)
  }, [userInteracted])

  const handleEyeClick = () => {
    setShowDashboard(true)
  }

  return (
    <>
      <div className="min-h-[300vh] relative">
        <div className="fixed inset-0 w-full h-full">
          <video
            ref={idleVideoRef}
            src="/idle.mp4"
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              scrollProgress === 0 ? "opacity-100" : "opacity-0"
            }`}
            muted
            loop
            playsInline
            preload="metadata"
            onError={(e) => console.log("[v0] Idle video error:", e)}
          />

          <video
            ref={frameVideoRef}
            src="/frame.mp4"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              scrollProgress > 0 && scrollProgress < 0.85 ? "opacity-100" : "opacity-0"
            }`}
            muted
            playsInline
            preload="metadata"
            onError={(e) => console.log("[v0] Frame video error:", e)}
          />

          <video
            ref={idle2VideoRef}
            src="/idle2.mp4"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              scrollProgress >= 0.85 ? "opacity-100" : "opacity-0"
            }`}
            muted
            loop
            playsInline
            preload="metadata"
            onError={(e) => console.log("[v0] Idle2 video error:", e)}
          />

          <div className="absolute inset-0 bg-black/20" />
        </div>

        <div className="relative z-10">
          <div className="h-screen flex items-center justify-center">
            <motion.div
              className="text-center text-white px-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Welcome Master
              </h1>
              <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-8">
                Scroll down to reveal the story frame by frame. Click on the orbs when they appear to enter the digital
                realm.
              </p>

              {!userInteracted && (
                <motion.div
                  className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-8 border border-white/20"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.5 }}
                >
                  <p className="text-white/80 text-sm">Click anywhere or scroll to start the experience</p>
                </motion.div>
              )}

              <motion.div
                className="flex flex-col items-center"
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
              >
                <p className="text-white/70 mb-2">Scroll to explore</p>
                <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
                  <div className="w-1 h-3 bg-white/70 rounded-full animate-bounce" />
                </div>
              </motion.div>
            </motion.div>
          </div>

          <AnimatePresence>
            {scrollProgress > 0.3 && (
              <>
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ delay: 0.2 }}
                  className="fixed z-20"
                  style={{
                    left: "40%",
                    top: "66%",
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.div
                    onClick={handleEyeClick}
                    className="w-16 h-16 rounded-full bg-red-700/80 border-2 border-white/50 backdrop-blur-sm cursor-pointer relative"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    style={{ boxShadow: '0 0 30px rgba(139, 0, 0, 0.8)' }}
                  >
                    <motion.div
                      className="absolute inset-2 rounded-full bg-gradient-to-r from-red-500 to-pink-500"
                      animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    />
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ delay: 0.4 }}
                  className="fixed z-20"
                  style={{
                    left: "60%",
                    top: "66%",
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.div
                    onClick={handleEyeClick}
                    className="w-16 h-16 rounded-full bg-red-700/80 border-2 border-white/50 backdrop-blur-sm cursor-pointer relative"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    style={{ boxShadow: '0 0 30px rgba(139, 0, 0, 0.8)' }}
                  >
                    <motion.div
                      className="absolute inset-2 rounded-full bg-gradient-to-r from-red-500 to-pink-500"
                      animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    />
                  </motion.div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <div className="fixed bottom-8 left-8 right-8 z-20">
            <div className="bg-white/20 rounded-full h-2 backdrop-blur-sm max-w-md mx-auto">
              <motion.div
                className="bg-gradient-to-r from-purple-400 to-pink-400 h-full rounded-full"
                style={{ width: `${scrollProgress * 100}%` }}
              />
            </div>
            <p className="text-white/80 text-sm mt-2 text-center">
              {Math.round(scrollProgress * 100)}% • Keep scrolling to reveal the story
            </p>
          </div>

          <div className="h-screen flex items-center justify-center">
            <motion.div className="text-white text-center px-8" style={{ opacity: Math.max(0, scrollProgress - 0.2) }}>
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                The Story Unfolds
              </h2>
              <p className="text-xl text-white/80">Frame by frame, moment by moment...</p>
            </motion.div>
          </div>

          <div className="h-screen flex items-center justify-center">
            <motion.div
              className="text-white text-center px-8"
              style={{ opacity: Math.max(0, (scrollProgress - 0.5) * 2) }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                Choose your path
              </h2>
              <p className="text-xl text-white/80">Click when they appear to enter the realm...</p>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showDashboard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
          >
            <HyperspeedAnimation isActive={showDashboard} preset="three" />

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="relative z-50 flex items-center justify-center min-h-screen p-8"
            >
              <div className="bg-black/50 backdrop-blur-lg rounded-3xl p-8 max-w-4xl w-full border border-white/20">
                <motion.h1
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-5xl font-bold text-white mb-6 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
                >
                  Welcome to the Digital Realm
                </motion.h1>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
                >
                  <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm border border-white/20">
                    <h3 className="text-xl font-semibold text-white mb-2">Neural Network</h3>
                    <p className="text-gray-300">Ara ara</p>
                    <div className="mt-4 h-2 bg-white/20 rounded-full">
                      <div className="h-full bg-purple-400 rounded-full w-3/4 animate-pulse" />
                    </div>
                  </div>

                  <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm border border-white/20">
                    <h3 className="text-xl font-semibold text-white mb-2">Data Stream</h3>
                    <p className="text-gray-300">Test</p>
                    <div className="mt-4 h-2 bg-white/20 rounded-full">
                      <div className="h-full bg-pink-400 rounded-full w-5/6 animate-pulse" />
                    </div>
                  </div>

                  <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm border border-white/20">
                    <h3 className="text-xl font-semibold text-white mb-2">Hyperspeed</h3>
                    <p className="text-gray-300">Slave</p>
                    <div className="mt-4 h-2 bg-white/20 rounded-full">
                      <div className="h-full bg-cyan-400 rounded-full w-full animate-pulse" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.1 }}
                  className="text-center"
                >
                  <Button
                    onClick={() => setShowDashboard(false)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 rounded-full text-lg font-semibold transition-all duration-300 hover:scale-105"
                  >
                    Return to Reality
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
