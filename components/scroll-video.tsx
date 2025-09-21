"use client"

// Scroll-controlled video component that changes frames based on scroll position
import { useEffect, useRef, useState, startTransition, type CSSProperties } from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"
import { useScroll, motion, useInView } from "framer-motion"

interface ScrollVideoProps {
  videoFile: string
  startFrame: number
  endFrame: number
  totalFrames: number
  playbackSpeed: number
  backgroundColor: string
  borderRadius: number
  objectFit: "cover" | "contain" | "fill"
  showControls: boolean
  autoplay: boolean
  loop: boolean
  showCaptions: boolean
  captionsFile: string
  captionsLanguage: string
  captionsBackgroundColor: string
  captionsTextColor: string
  captionsFontSize: number
  captionsPosition: "bottom" | "top" | "center"
  style?: CSSProperties
}

/**
 * Scroll Video Component
 *
 * A video that plays based on scroll position. As you scroll down, the video advances frame by frame.
 *
 * @framerIntrinsicWidth 400
 * @framerIntrinsicHeight 300
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function ScrollVideo(props: ScrollVideoProps) {
  const {
    videoFile = "https://framerusercontent.com/assets/MLWPbW1dUQawJLhhun3dBwpgJak.mp4",
    startFrame = 0,
    endFrame = 100,
    totalFrames = 100,
    playbackSpeed = 1,
    backgroundColor = "#000000",
    borderRadius = 8,
    objectFit = "cover",
    showControls = false,
    autoplay = false,
    loop = false,
  } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoDuration, setVideoDuration] = useState(0)
  const [isVideoLoaded, setIsVideoLoaded] = useState(false)
  const isStatic = useIsStaticRenderer()
  const isInView = useInView(containerRef, { once: false, margin: "0px" })

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  })

  useEffect(() => {
    if (isStatic || !videoRef.current) return

    const video = videoRef.current

    const handleLoadedMetadata = () => {
      setVideoDuration(video.duration)
      startTransition(() => setIsVideoLoaded(true))
    }

    const handleCanPlay = () => {
      startTransition(() => setIsVideoLoaded(true))
    }

    video.addEventListener("loadedmetadata", handleLoadedMetadata)
    video.addEventListener("canplay", handleCanPlay)

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      video.removeEventListener("canplay", handleCanPlay)
    }
  }, [isStatic, videoFile])

  useEffect(() => {
    if (isStatic || !videoRef.current || !isVideoLoaded || videoDuration === 0) return

    const unsubscribe = scrollYProgress.on("change", (progress) => {
      if (videoRef.current && videoDuration > 0) {
        const normalizedProgress = Math.max(0, Math.min(1, progress))
        const frameProgress = (startFrame + (endFrame - startFrame) * normalizedProgress) / totalFrames
        const clampedFrameProgress = Math.max(0, Math.min(1, frameProgress))
        const targetTime = clampedFrameProgress * videoDuration * playbackSpeed

        if (Math.abs(videoRef.current.currentTime - targetTime) > 0.1) {
          videoRef.current.currentTime = Math.max(0, Math.min(videoDuration, targetTime))
        }
      }
    })

    return unsubscribe
  }, [scrollYProgress, videoDuration, isVideoLoaded, playbackSpeed, startFrame, endFrame, totalFrames, isStatic])

  useEffect(() => {
    if (isStatic || !videoRef.current || !isVideoLoaded || !autoplay) return

    const video = videoRef.current

    if (isInView) {
      video.play().catch((error) => {
        console.warn("Autoplay failed:", error)
      })
    } else {
      video.pause()
    }
  }, [isInView, isVideoLoaded, autoplay, isStatic])

  if (isStatic) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor,
          borderRadius,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFFF",
          fontSize: "14px",
          fontWeight: "500",
        }}
      >
        Scroll Video Preview
      </div>
    )
  }

  return (
    <motion.div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        backgroundColor,
        borderRadius,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <video
        ref={videoRef}
        src={videoFile}
        style={{
          width: "100%",
          height: "100%",
          objectFit,
          display: "block",
        }}
        muted
        playsInline
        preload="metadata"
        controls={showControls}
        loop={loop}
        onError={(e) => {
          console.warn("Video failed to load:", e)
        }}
      />

      {!isVideoLoaded && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          Loading video...
        </div>
      )}
    </motion.div>
  )
}

addPropertyControls(ScrollVideo, {
  videoFile: {
    type: ControlType.File,
    title: "Video File",
    allowedFileTypes: ["mp4", "webm", "mov"],
  },
  startFrame: {
    type: ControlType.Number,
    title: "Start Frame",
    defaultValue: 0,
    min: 0,
    max: 1000,
    step: 1,
    displayStepper: true,
  },
  endFrame: {
    type: ControlType.Number,
    title: "End Frame",
    defaultValue: 100,
    min: 0,
    max: 1000,
    step: 1,
    displayStepper: true,
  },
  totalFrames: {
    type: ControlType.Number,
    title: "Total Frames",
    defaultValue: 100,
    min: 1,
    max: 1000,
    step: 1,
    displayStepper: true,
  },
  playbackSpeed: {
    type: ControlType.Number,
    title: "Playback Speed",
    defaultValue: 1,
    min: 0.1,
    max: 3,
    step: 0.1,
  },
  objectFit: {
    type: ControlType.Enum,
    title: "Object Fit",
    options: ["cover", "contain", "fill"],
    optionTitles: ["Cover", "Contain", "Fill"],
    defaultValue: "cover",
    displaySegmentedControl: true,
  },
  backgroundColor: {
    type: ControlType.Color,
    title: "Background Color",
    defaultValue: "#000000",
  },
  borderRadius: {
    type: ControlType.Number,
    title: "Border Radius",
    defaultValue: 8,
    min: 0,
    max: 50,
    step: 1,
    unit: "px",
  },
})
