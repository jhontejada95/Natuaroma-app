'use client'

import { useEffect, useRef } from 'react'

// A tiny point field creates atmospheric depth without loading a 3D engine.
export default function BotanicalWebGL() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)').matches) return
    const element = canvas.current
    if (!element) return
    const gl = element.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) return // CSS pollen remains as the static fallback.
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
    }
    const vertex = compile(gl.VERTEX_SHADER, `attribute vec2 a_position; attribute float a_size; uniform float u_time; void main(){ vec2 p=a_position; p.y += sin(u_time*.24+p.x*7.)*.035; gl_Position=vec4(p,0.,1.); gl_PointSize=a_size; }`)
    const fragment = compile(gl.FRAGMENT_SHADER, `precision mediump float; void main(){ float d=distance(gl_PointCoord,vec2(.5)); float a=smoothstep(.5,.08,d)*.34; gl_FragColor=vec4(.75,.86,.62,a); }`)
    if (!vertex || !fragment) return
    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    const positions = new Float32Array(96 * 3)
    for (let i = 0; i < 96; i++) {
      positions[i * 3] = ((i * 73) % 97) / 48.5 - 1
      positions[i * 3 + 1] = ((i * 41) % 89) / 44.5 - 1
      positions[i * 3 + 2] = 2 + (i % 5) * 1.4
    }
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    const size = gl.getAttribLocation(program, 'a_size')
    const time = gl.getUniformLocation(program, 'u_time')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 12, 0)
    gl.enableVertexAttribArray(size)
    gl.vertexAttribPointer(size, 1, gl.FLOAT, false, 12, 8)
    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    let frame = 0
    let visible = false
    let start = performance.now()
    const render = () => {
      if (!visible) return
      const width = Math.round(element.clientWidth * Math.min(devicePixelRatio, 1.5))
      const height = Math.round(element.clientHeight * Math.min(devicePixelRatio, 1.5))
      if (element.width !== width || element.height !== height) { element.width = width; element.height = height; gl.viewport(0, 0, width, height) }
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(time, (performance.now() - start) / 1000)
      gl.drawArrays(gl.POINTS, 0, 96)
      frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden
      if (visible) { start = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(render) }
      else cancelAnimationFrame(frame)
    })
    observer.observe(element)
    return () => { observer.disconnect(); cancelAnimationFrame(frame); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment) }
  }, [])
  return <canvas ref={canvas} className="h-full w-full" />
}
