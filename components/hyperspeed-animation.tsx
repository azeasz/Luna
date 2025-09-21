"use client"

import { useEffect, useRef } from "react"
import { hyperspeedPresets } from "@/lib/hyperspeed-presets"

interface HyperspeedAnimationProps {
  isActive: boolean
  preset?: keyof typeof hyperspeedPresets
  className?: string
}

export function HyperspeedAnimation({ isActive, preset = "three", className = "" }: HyperspeedAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const sceneRef = useRef<any>()

  useEffect(() => {
    if (!isActive || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Get preset configuration
    const config = hyperspeedPresets[preset]

    // Simple particle system for hyperspeed effect
    const particles: Array<{
      x: number
      y: number
      z: number
      speed: number
      color: string
    }> = []

    // Initialize particles
    for (let i = 0; i < 200; i++) {
      particles.push({
        x: (Math.random() - 0.5) * canvas.width,
        y: (Math.random() - 0.5) * canvas.height,
        z: Math.random() * 1000,
        speed: Math.random() * 10 + 5,
        color: `hsl(${Math.random() * 60 + 300}, 70%, 60%)`, // Purple/pink hues
      })
    }

    const animate = () => {
      ctx.fillStyle = "rgba(139, 0, 0, 0.1)" // Crimson background with fade
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Update and draw particles
      particles.forEach((particle) => {
        // Move particle towards camera
        particle.z -= particle.speed

        // Reset particle when it gets too close
        if (particle.z <= 0) {
          particle.z = 1000
          particle.x = (Math.random() - 0.5) * canvas.width
          particle.y = (Math.random() - 0.5) * canvas.height
        }

        // Calculate screen position
        const scale = 200 / particle.z
        const screenX = particle.x * scale + canvas.width / 2
        const screenY = particle.y * scale + canvas.height / 2

        // Draw particle as a line (motion blur effect)
        const prevZ = particle.z + particle.speed
        const prevScale = 200 / prevZ
        const prevX = particle.x * prevScale + canvas.width / 2
        const prevY = particle.y * prevScale + canvas.height / 2

        ctx.strokeStyle = particle.color
        ctx.lineWidth = scale * 2
        ctx.globalAlpha = Math.min(1, scale)

        ctx.beginPath()
        ctx.moveTo(prevX, prevY)
        ctx.lineTo(screenX, screenY)
        ctx.stroke()
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [isActive, preset])

  if (!isActive) return null

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 z-50 ${className}`}
      style={{ background: "rgb(139, 0, 0)" }} // Crimson background
    />
  )
}
