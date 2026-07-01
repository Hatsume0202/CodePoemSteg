<template>
  <canvas ref="canvasRef" class="particle-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
let animationId = null
let particles = []
let mouse = { x: null, y: null, radius: 100 }

const PARTICLE_COUNT = 200
const CONNECT_DISTANCE = 150

class Particle {
  constructor(canvas) {
    this.canvas = canvas
    this.x = Math.random() * canvas.width
    this.y = Math.random() * canvas.height
    this.vx = (Math.random() - 0.5) * 0.5
    this.vy = (Math.random() - 0.5) * 0.5
    this.size = Math.random() * 2 + 0.5
    this.opacity = Math.random() * 0.5 + 0.3
    this.hue = 250 + Math.random() * 30 // 250-280: purple-blue range
  }

  update(mouse) {
    // Move
    this.x += this.vx
    this.y += this.vy

    // Wrap around edges
    if (this.x < 0) this.x = this.canvas.width
    if (this.x > this.canvas.width) this.x = 0
    if (this.y < 0) this.y = this.canvas.height
    if (this.y > this.canvas.height) this.y = 0

    // Mouse repulsion
    if (mouse.x !== null && mouse.y !== null) {
      const dx = this.x - mouse.x
      const dy = this.y - mouse.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius
        const angle = Math.atan2(dy, dx)
        this.vx += Math.cos(angle) * force * 0.02
        this.vy += Math.sin(angle) * force * 0.02
      }
    }

    // Damping
    this.vx *= 0.999
    this.vy *= 0.999

    // Speed limit
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy)
    if (speed > 1) {
      this.vx = (this.vx / speed) * 1
      this.vy = (this.vy / speed) * 1
    }
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fillStyle = `hsla(${this.hue}, 70%, 60%, ${this.opacity})`
    ctx.fill()
  }
}

function initParticles(canvas) {
  particles = []
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle(canvas))
  }
}

function connectParticles(ctx) {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < CONNECT_DISTANCE) {
        const opacity = (1 - dist / CONNECT_DISTANCE) * 0.15
        ctx.beginPath()
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.strokeStyle = `hsla(260, 70%, 60%, ${opacity})`
        ctx.lineWidth = 0.5
        ctx.stroke()
      }
    }
  }
}

function animate(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // Update and connect
  particles.forEach(p => p.update(mouse))
  connectParticles(ctx)

  // Draw particles
  particles.forEach(p => p.draw(ctx))

  animationId = requestAnimationFrame(() => animate(ctx, canvas))
}

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  resizeCanvas(canvas)
  initParticles(canvas)
  animate(ctx, canvas)

  window.addEventListener('resize', () => {
    resizeCanvas(canvas)
    initParticles(canvas)
  })

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
  })

  window.addEventListener('mouseleave', () => {
    mouse.x = null
    mouse.y = null
  })
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}
</style>
