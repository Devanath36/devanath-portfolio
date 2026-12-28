import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

interface AiCoreCanvasProps {
  className?: string;
}

// Pre-allocated module-level helpers to avoid per-frame garbage collection
const _dummy = new THREE.Object3D();
const _nodeColor = new THREE.Color();
const _mouseNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
_raycaster.layers.set(1);

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(183, 110, 121, 0.3)');
    grad.addColorStop(0.42, 'rgba(57, 13, 32, 0.24)');
    grad.addColorStop(1, 'rgba(16, 11, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(241, 229, 220, 1)');
    grad.addColorStop(0.35, 'rgba(231, 184, 168, 0.65)');
    grad.addColorStop(1, 'rgba(183, 110, 121, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedMetalRoughnessTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y++) {
      const shade = 200 + Math.floor(Math.sin(y * 1.9) * 26 + (Math.random() - 0.5) * 32);
      const clamped = Math.max(145, Math.min(245, shade));
      ctx.fillStyle = `rgb(${clamped},${clamped},${clamped})`;
      ctx.fillRect(0, y, width, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function AiCoreCanvas({className = ''}: AiCoreCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2)
    );
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#100b10', 0.048);

    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.9);
    camera.lookAt(0, 0.05, 0);

    // Studio environment reflections for metallic Rose Gold & Champagne PBR materials
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool studio lighting rig (Burgundy + Champagne + Rose Gold)
    const hemiLight = new THREE.HemisphereLight('#f1e5dc', '#390d20', 0.92);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f6d7ca', 2.5);
    keyLight.position.set(4.5, 5.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b76e79', 1.9);
    rimLight.position.set(-5, -2.5, -4);
    scene.add(rimLight);

    const wineAccent = new THREE.PointLight('#a32f58', 13, 18, 2);
    wineAccent.position.set(2.5, -2.8, 2.2);
    scene.add(wineAccent);

    const coreLight = new THREE.PointLight('#e7b8a8', 6.5, 11, 2);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const brushedRoughTex = createBrushedMetalRoughnessTexture();
    brushedRoughTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(brushedRoughTex);

    // --- Composite 3D Sculptural AI Core (Multi-scale THREE.Group) ---
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const assembly = new THREE.Group();
    assembly.position.y = 0.08;
    rootGroup.add(assembly);

    // Dedicated invisible proxy sphere on layer 1 for cheap raycasting
    const hitProxy = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(2.35, 16, 12)),
      trackMat(new THREE.MeshBasicMaterial({visible: false}))
    );
    hitProxy.layers.set(1);
    assembly.add(hitProxy);

    // Distinct PBR Metallic & Crystal Materials
    const roseGoldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#b76e79',
        metalness: 0.96,
        roughness: 0.24,
        roughnessMap: brushedRoughTex,
        anisotropy: 0.78,
        clearcoat: 0.45,
        clearcoatRoughness: 0.2,
      })
    );

    const brushedChampagneMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#e7b8a8',
        metalness: 0.93,
        roughness: 0.18,
        roughnessMap: brushedRoughTex,
        anisotropy: 0.75,
        clearcoat: 0.62,
        clearcoatRoughness: 0.14,
      })
    );

    const darkWineMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#4e142a',
        metalness: 0.8,
        roughness: 0.48,
      })
    );

    const crystalCoreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#f1e5dc',
        emissive: '#d9a0a7',
        emissiveIntensity: 0.72,
        metalness: 0.14,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.07,
        flatShading: true,
      })
    );

    const glassShellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#641a36',
        metalness: 0.08,
        roughness: 0.12,
        transparent: true,
        opacity: 0.34,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        depthWrite: false,
      })
    );

    // 1. Primary Core: Faceted Champagne computational crystal
    const innerCore = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.68, 0)), crystalCoreMat);
    assembly.add(innerCore);

    // 2. Inner precision metallic lattice cage enveloping the crystal
    const cageGeo = trackGeo(new THREE.IcosahedronGeometry(0.96, 0));
    const cageEdgesGeo = trackGeo(new THREE.EdgesGeometry(cageGeo));
    const cageLineMat = trackMat(
      new THREE.LineBasicMaterial({
        color: '#e7b8a8',
        transparent: true,
        opacity: 0.76,
      })
    );
    const innerCage = new THREE.LineSegments(cageEdgesGeo, cageLineMat);
    assembly.add(innerCage);

    // 3. Secondary Smoked Burgundy Architectural Glass Shell
    const shellGeo = trackGeo(new THREE.OctahedronGeometry(1.38, 0));
    const shellMesh = new THREE.Mesh(shellGeo, glassShellMat);
    shellMesh.renderOrder = 2;
    assembly.add(shellMesh);

    const shellEdgeGeo = trackGeo(new THREE.EdgesGeometry(shellGeo));
    const shellEdgeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: '#d9a0a7',
        transparent: true,
        opacity: 0.58,
      })
    );
    const shellWire = new THREE.LineSegments(shellEdgeGeo, shellEdgeMat);
    shellMesh.add(shellWire);

    // 4. Three counter-rotating precision gyroscope gimbal rings + machined details
    const ringOuterGroup = new THREE.Group();
    const ringOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.08, 0.036, 20, 128)),
      roseGoldMat
    );
    ringOuterGroup.add(ringOuter);

    // Machined arc collar lugs on outer ring
    const lugGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.08, 0.14));
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, brushedChampagneMat);
      lug.position.set(Math.cos(angle) * 2.08, Math.sin(angle) * 2.08, 0);
      lug.rotation.z = angle;
      ringOuterGroup.add(lug);
    }

    // 24 instanced meridian compass ticks around outer gimbal ring
    const tickCount = 24;
    const tickGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.016, 0.025));
    const tickInstanced = new THREE.InstancedMesh(tickGeo, brushedChampagneMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 1.98, Math.sin(angle) * 1.98, 0);
      _dummy.rotation.set(0, 0, angle);
      _dummy.scale.set(i % 6 === 0 ? 1.5 : 0.85, 1, 1);
      _dummy.updateMatrix();
      tickInstanced.setMatrixAt(i, _dummy.matrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    ringOuterGroup.add(tickInstanced);

    ringOuterGroup.rotation.set(Math.PI * 0.34, Math.PI * 0.12, 0);
    assembly.add(ringOuterGroup);

    const ringMidGroup = new THREE.Group();
    const ringMid = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.74, 0.024, 16, 120)),
      brushedChampagneMat
    );
    ringMidGroup.add(ringMid);

    // Three orbital data relay beads gliding along mid ring
    const relayGeo = trackGeo(new THREE.OctahedronGeometry(0.068, 0));
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const relay = new THREE.Mesh(relayGeo, crystalCoreMat);
      relay.position.set(Math.cos(angle) * 1.74, Math.sin(angle) * 1.74, 0);
      ringMidGroup.add(relay);
    }
    ringMidGroup.rotation.set(-Math.PI * 0.28, Math.PI * 0.44, Math.PI * 0.1);
    assembly.add(ringMidGroup);

    const ringInnerGroup = new THREE.Group();
    const ringInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.048, 18, 96)),
      darkWineMetalMat
    );
    ringInnerGroup.add(ringInner);
    const fineTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.012, 12, 96)),
      roseGoldMat
    );
    fineTrim.position.z = 0.044;
    ringInnerGroup.add(fineTrim);
    ringInnerGroup.rotation.set(Math.PI * 0.48, -Math.PI * 0.22, 0.4);
    assembly.add(ringInnerGroup);

    // 5. Instanced Neural Node Constellation (Fibonacci sphere distribution)
    const nodeCount = 42;
    const nodePositions: THREE.Vector3[] = [];
    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.052, 0));
    const nodeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f1e5dc',
        metalness: 0.9,
        roughness: 0.2,
        emissive: '#b76e79',
        emissiveIntensity: 0.3,
      })
    );
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const shellRadius = i % 3 === 0 ? 2.5 : 2.32;
      const pos = new THREE.Vector3(
        Math.cos(theta) * radiusAtY * shellRadius,
        y * shellRadius,
        Math.sin(theta) * radiusAtY * shellRadius
      );
      nodePositions.push(pos);
      _dummy.position.copy(pos);
      const scale = i % 3 === 0 ? 1.18 : 0.85;
      _dummy.scale.setScalar(scale);
      _dummy.rotation.set(i * 0.3, i * 0.5, 0);
      _dummy.updateMatrix();
      nodeInstanced.setMatrixAt(i, _dummy.matrix);
      _nodeColor.set(i % 2 === 0 ? '#e7b8a8' : '#b76e79');
      nodeInstanced.setColorAt(i, _nodeColor);
    }
    nodeInstanced.instanceMatrix.needsUpdate = true;
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    nodeInstanced.computeBoundingSphere();

    // Hairline neural connections between neighboring nodes
    const linkCoords: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 1.32) {
          linkCoords.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const neuralGeo = trackGeo(new THREE.BufferGeometry());
    neuralGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkCoords, 3));
    const neuralMat = trackMat(
      new THREE.LineBasicMaterial({
        color: '#b76e79',
        transparent: true,
        opacity: 0.26,
      })
    );
    const neuralGroup = new THREE.Group();
    neuralGroup.add(nodeInstanced);
    neuralGroup.add(new THREE.LineSegments(neuralGeo, neuralMat));
    assembly.add(neuralGroup);

    // 6. Click-triggered Harmonic Shockwave Pulse Ring
    const pulseRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#e7b8a8',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const pulseRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.05, 0.018, 12, 96)),
      pulseRingMat
    );
    pulseRing.rotation.x = Math.PI * 0.42;
    assembly.add(pulseRing);

    // 7. Subtle Atmospheric Champagne/Rose Gold Dust Particles synchronized with global backdrop
    const particleCount = isCoarsePointer ? 120 : 190;
    const particleCoords = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.7 + Math.random() * 4.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particleCoords[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particleCoords[i * 3 + 1] = r * Math.cos(phi) * 0.9;
      particleCoords[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particleCoords, 3));
    const particleTex = createSoftParticleTexture();
    textures.push(particleTex);
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        map: particleTex,
        size: 0.095,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: '#e7b8a8',
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particles);

    // 8. Ambient grounded glow/shadow disc beneath sculpture
    const shadowTex = createContactShadowTexture();
    textures.push(shadowTex);
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, 5.6)), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.35;
    rootGroup.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- Interactive Pointer, Drag-Orbit, Raycast Hover & Pulse Kinematics ---
    let hovered = false;
    let dragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastRaycastTime = 0;

    // Manual orbit rotation & angular velocity inertia
    let orbitYaw = 0;
    let orbitPitch = 0;
    let velYaw = 0;
    let velPitch = 0;

    // Subtle window parallax target
    let parallaxX = 0;
    let parallaxY = 0;

    // Smoothly damped layer expansion & pulse state
    let currentExplode = 0;
    let pulseProgress = 0; // 0 = inactive, 0..1 = expanding
    let pulseActive = false;

    const triggerPulse = () => {
      pulseActive = true;
      pulseProgress = 0.001;
      scheduleIfIdle();
    };

    const dom = renderer.domElement;

    const updateHoverRaycast = (clientX: number, clientY: number) => {
      const now = performance.now();
      if (now - lastRaycastTime < 45) return;
      lastRaycastTime = now;
      const rect = dom.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_mouseNdc, camera);
      const hits = _raycaster.intersectObject(hitProxy, false);
      const nextHovered = hits.length > 0;
      if (nextHovered !== hovered) {
        hovered = nextHovered;
        setIsHovered(nextHovered);
        scheduleIfIdle();
      }
    };

    const onCanvasPointerDown = (event: PointerEvent) => {
      dragging = true;
      dragDistance = 0;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      velYaw = 0;
      velPitch = 0;
      setIsDragging(true);
      dom.setPointerCapture(event.pointerId);
      scheduleIfIdle();
    };

    const onCanvasPointerMove = (event: PointerEvent) => {
      if (dragging) {
        const dx = event.clientX - lastPointerX;
        const dy = event.clientY - lastPointerY;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        dragDistance += Math.hypot(dx, dy);

        const sensitivity = 0.0085;
        orbitYaw += dx * sensitivity;
        orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * sensitivity, -0.85, 0.85);
        velYaw = dx * sensitivity * 16;
        velPitch = dy * sensitivity * 16;
        scheduleIfIdle();
        return;
      }
      if (!isCoarsePointer) {
        updateHoverRaycast(event.clientX, event.clientY);
      }
    };

    const onCanvasPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);
      if (dom.hasPointerCapture(event.pointerId)) {
        dom.releasePointerCapture(event.pointerId);
      }
      // Short click/tap fires the harmonic energy pulse
      if (dragDistance < 6) {
        triggerPulse();
      }
      scheduleIfIdle();
    };

    const onCanvasPointerLeave = () => {
      if (!dragging && hovered) {
        hovered = false;
        setIsHovered(false);
        scheduleIfIdle();
      }
    };

    const handleWindowPointerMove = (event: PointerEvent) => {
      if (isCoarsePointer || prefersReducedMotion) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      parallaxX = THREE.MathUtils.clamp(nx, -1, 1);
      parallaxY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    dom.addEventListener('pointerdown', onCanvasPointerDown);
    dom.addEventListener('pointermove', onCanvasPointerMove);
    dom.addEventListener('pointerup', onCanvasPointerUp);
    dom.addEventListener('pointercancel', onCanvasPointerUp);
    dom.addEventListener('pointerleave', onCanvasPointerLeave);
    window.addEventListener('pointermove', handleWindowPointerMove, {passive: true});

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      scheduleIfIdle();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pause continuous animation when scrolled off-screen
    let inViewport = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport) scheduleIfIdle();
      },
      {threshold: 0.01}
    );
    visibilityObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let loopActive = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(delta: number) {
      const spinning = !prefersReducedMotion;
      if (spinning) {
        elapsed += delta;
      }

      // Gentle momentum decay after dragging
      if (!dragging) {
        orbitYaw += velYaw * delta;
        orbitPitch = THREE.MathUtils.clamp(orbitPitch + velPitch * delta, -0.85, 0.85);
        velYaw = THREE.MathUtils.damp(velYaw, 0, 5.2, delta);
        velPitch = THREE.MathUtils.damp(velPitch, 0, 5.2, delta);
      }

      // Smoothly damp subtle hover expansion
      const targetExplode = hovered && !dragging ? 0.08 : 0;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.2, delta);

      // Click shockwave pulse progression
      let pulseScaleBump = 0;
      if (pulseActive) {
        pulseProgress += delta * 1.15;
        if (pulseProgress >= 1) {
          pulseActive = false;
          pulseProgress = 0;
          pulseRingMat.opacity = 0;
          pulseRing.scale.setScalar(1);
        } else {
          const eased = 1 - Math.pow(1 - pulseProgress, 3);
          pulseRing.scale.setScalar(0.95 + eased * 2.5);
          pulseRingMat.opacity = (1 - pulseProgress) * 0.72;
          pulseScaleBump = Math.sin(pulseProgress * Math.PI) * 0.14;
        }
      }

      // Apply layer separations cleanly along nested scales
      const cageScale = 1 + currentExplode * 0.22 + pulseScaleBump * 0.55;
      const shellScale = 1 + currentExplode * 0.34 + pulseScaleBump * 0.4;
      const innerRingScale = 1 + currentExplode * 0.16;
      const midRingScale = 1 + currentExplode * 0.28;
      const outerRingScale = 1 + currentExplode * 0.42;
      const neuralScale = 1 + currentExplode * 0.36 + pulseScaleBump * 0.45;

      innerCore.scale.setScalar(1 + pulseScaleBump * 0.75);
      innerCage.scale.setScalar(cageScale);
      shellMesh.scale.setScalar(shellScale);
      ringInnerGroup.scale.setScalar(innerRingScale);
      ringMidGroup.scale.setScalar(midRingScale);
      ringOuterGroup.scale.setScalar(outerRingScale);
      neuralGroup.scale.setScalar(neuralScale);

      // Interactive emissive warmth on hover / pulse
      const targetEmissive = 0.72 + (hovered ? 0.32 : 0) + pulseScaleBump * 3.8;
      crystalCoreMat.emissiveIntensity = THREE.MathUtils.damp(
        crystalCoreMat.emissiveIntensity,
        targetEmissive,
        7.5,
        delta
      );
      nodeMat.emissiveIntensity = THREE.MathUtils.damp(
        nodeMat.emissiveIntensity,
        0.3 + (hovered ? 0.28 : 0) + pulseScaleBump * 2.2,
        7.5,
        delta
      );
      coreLight.intensity = THREE.MathUtils.damp(
        coreLight.intensity,
        6.5 + (hovered ? 2.8 : 0) + pulseScaleBump * 18,
        7.5,
        delta
      );

      // Sculptural floating elevation
      assembly.position.y = 0.08 + Math.sin(elapsed * 0.85) * 0.12;

      if (spinning) {
        const speedBoost = hovered ? 1.35 : 1;
        innerCore.rotation.y += delta * 0.38 * speedBoost;
        innerCore.rotation.x += delta * 0.2 * speedBoost;
        innerCage.rotation.y -= delta * 0.24 * speedBoost;
        innerCage.rotation.z += delta * 0.12 * speedBoost;
        shellMesh.rotation.y += delta * 0.16 * speedBoost;
        shellMesh.rotation.x -= delta * 0.09 * speedBoost;

        ringOuterGroup.rotation.z += delta * 0.22 * speedBoost;
        ringMidGroup.rotation.x -= delta * 0.28 * speedBoost;
        ringInnerGroup.rotation.y += delta * 0.32 * speedBoost;

        neuralGroup.rotation.y += delta * 0.08 * speedBoost;
        particles.rotation.y -= delta * 0.036;
        particles.rotation.x = Math.sin(elapsed * 0.18) * 0.08;
      }

      // Combine user drag-orbit + subtle damped window parallax
      const targetRotY = orbitYaw + parallaxX * 0.22;
      const targetRotX = orbitPitch + parallaxY * 0.14;
      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 5.5, delta);
      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 5.5, delta);
    }

    function needsExtraFrame(): boolean {
      if (!prefersReducedMotion) return true;
      if (dragging || pulseActive) return true;
      if (Math.abs(velYaw) > 0.002 || Math.abs(velPitch) > 0.002) return true;
      const targetExplode = hovered && !dragging ? 0.08 : 0;
      if (Math.abs(currentExplode - targetExplode) > 0.002) return true;
      const targetRotY = orbitYaw + parallaxX * 0.22;
      const targetRotX = orbitPitch + parallaxY * 0.14;
      if (
        Math.abs(rootGroup.rotation.y - targetRotY) > 0.002 ||
        Math.abs(rootGroup.rotation.x - targetRotX) > 0.002
      ) {
        return true;
      }
      return false;
    }

    function tick() {
      loopActive = false;
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (inViewport) {
        updateScene(delta);
        renderer.render(scene, camera);
      }

      if (needsExtraFrame()) {
        loopActive = true;
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    }

    function scheduleIfIdle() {
      if (disposed || loopActive) return;
      loopActive = true;
      lastTime = performance.now();
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render
    renderer.render(scene, camera);
    scheduleIfIdle();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onCanvasPointerDown);
      dom.removeEventListener('pointermove', onCanvasPointerMove);
      dom.removeEventListener('pointerup', onCanvasPointerUp);
      dom.removeEventListener('pointercancel', onCanvasPointerUp);
      dom.removeEventListener('pointerleave', onCanvasPointerLeave);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  const cursorClass = isDragging
    ? 'cursor-grabbing'
    : isHovered
      ? 'cursor-grab'
      : 'cursor-default';

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D metallic rose gold AI geometric core sculpture — drag to rotate, click to pulse"
      role="img"
      className={`relative h-full w-full ${cursorClass} ${className}`}
    />
  );
}
