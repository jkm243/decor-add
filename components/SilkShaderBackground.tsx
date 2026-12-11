"use client";

import { useEffect, useRef, useState } from "react";

const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  varying vec2 v_uv;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  void main() {
    vec2 uv = v_uv;
    vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
    float time = u_time * 0.16;
    float warp = sin(p.y * 3.2 + time * 0.7) * 0.2
      + sin(p.y * 6.8 - time * 0.45) * 0.065;
    float diagonal = p.x * 1.1 + p.y * 0.72 + warp;
    float fold = sin(diagonal * 5.2 + sin(p.y * 3.6 + time) * 0.58);
    float broadFold = sin(diagonal * 2.4 - sin(p.y * 2.2 - time * 0.65) * 0.48);
    float ridge = pow(max(fold, 0.0), 15.0);
    float softRidge = pow(max(fold, 0.0), 4.0);
    float valley = smoothstep(-0.88, 0.88, broadFold);

    vec3 deep = vec3(0.227451, 0.031373, 0.039216);
    vec3 burgundy = vec3(0.301961, 0.058824, 0.070588);
    vec3 wine = vec3(0.478431, 0.141176, 0.094118);
    vec3 copper = vec3(0.721569, 0.419608, 0.168627);
    vec3 gold = vec3(0.890196, 0.682353, 0.384314);

    vec3 color = mix(deep, burgundy, smoothstep(-0.96, 0.42, fold));
    color = mix(color, wine, smoothstep(-0.42, 0.92, broadFold) * 0.76);

    float warmSatin = exp(-pow((p.x + p.y * 0.62 + 0.24 * sin(p.y * 2.4 + time)) * 1.35, 2.0));
    color = mix(color, wine, warmSatin * valley * 0.52);
    color += copper * softRidge * 0.24;
    color += gold * ridge * (0.62 + 0.18 * sin(p.y * 5.0 + time));

    float fineGrain = random(gl_FragCoord.xy + vec2(floor(u_time * 7.0))) - 0.5;
    color += vec3(fineGrain * 0.022);
    gl_FragColor = vec4(max(color, vec3(0.0)), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    console.error("Could not create a Silk shader.");
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Silk shader compilation failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function SilkShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvasValue = canvasRef.current;
    if (!canvasValue) return;
    const canvas: HTMLCanvasElement = canvasValue;

    const webglContext = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!webglContext) {
      setFallback(true);
      return;
    }
    const gl: WebGLRenderingContext = webglContext;

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      console.error("Could not create the Silk shader program.");
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setFallback(true);
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Silk shader program linking failed:", gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    if (positionLocation < 0 || !resolutionLocation || !timeLocation) {
      console.error("Silk shader is missing a required attribute or uniform.");
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const buffer = gl.createBuffer();
    if (!buffer) {
      console.error("Could not create the Silk shader buffer.");
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animationFrame = 0;
    let startTime = performance.now();

    function resizeCanvas() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * pixelRatio));
      const height = Math.max(1, Math.floor(canvas.clientHeight * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolutionLocation, width, height);
    }

    function render(now: number) {
      resizeCanvas();
      gl.uniform1f(timeLocation, reducedMotion.matches ? 0 : (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion.matches && document.visibilityState === "visible") {
        animationFrame = window.requestAnimationFrame(render);
      }
    }

    function restartAnimation() {
      window.cancelAnimationFrame(animationFrame);
      startTime = performance.now();
      render(startTime);
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") restartAnimation();
      else window.cancelAnimationFrame(animationFrame);
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      window.cancelAnimationFrame(animationFrame);
      setFallback(true);
    }

    const onResize = () => {
      resizeCanvas();
      if (reducedMotion.matches) render(performance.now());
    };
    const resizeObserver = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(onResize);
    if (resizeObserver) resizeObserver.observe(canvas);
    else window.addEventListener("resize", onResize);
    reducedMotion.addEventListener("change", restartAnimation);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    resizeCanvas();
    render(startTime);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", restartAnimation);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div className={`silk-shader-background${fallback ? " is-fallback" : ""}`} aria-hidden="true">
      <canvas className="silk-shader-canvas" ref={canvasRef} />
    </div>
  );
}
