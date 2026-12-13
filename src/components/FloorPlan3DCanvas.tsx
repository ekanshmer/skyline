import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, RotateCcw } from 'lucide-react';
import type { ClientConfig, FlatType } from '../config/clientConfig';
import {
  afterSoftwareDraw,
  createContactShadowTexture,
  createOakFloorTexture,
  createTravertineTextures,
  detectSoftwareGl,
} from '../three/webglUtils';

interface FloorPlan3DCanvasProps {
  config: ClientConfig;
  planType: FlatType;
}

interface WallDef {
  x: number;
  z: number;
  w: number;
  d: number;
  h?: number;
}

function buildCutawayModel(
  planType: FlatType,
  materials: {
    wall: THREE.Material;
    charcoal: THREE.Material;
    gold: THREE.Material;
    oak: THREE.Material;
    travertine: THREE.Material;
    balcony: THREE.Material;
    fabric: THREE.Material;
    bedLinen: THREE.Material;
    rug: THREE.Material;
    porcelain: THREE.Material;
    foliage: THREE.Material;
    glass: THREE.Material;
  },
  castShadow: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const wallH = 1.65;
  const wallThick = 0.16;

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    shadow = castShadow,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    group.add(mesh);
    return mesh;
  };

  const addBed = (cx: number, cz: number, width = 1.55, depth = 1.9, rotateY = 0) => {
    const bed = new THREE.Group();
    // Base frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, depth), materials.charcoal);
    frame.position.y = 0.12;
    // Mattress
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.08, 0.22, depth - 0.08),
      materials.bedLinen,
    );
    mattress.position.y = 0.34;
    // Headboard
    const headboard = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.12, 0.72, 0.14),
      materials.charcoal,
    );
    headboard.position.set(0, 0.42, -depth / 2 + 0.06);
    // Pillows
    const pillowGeo = new THREE.BoxGeometry(width * 0.36, 0.12, 0.36);
    const p1 = new THREE.Mesh(pillowGeo, materials.wall);
    p1.position.set(-width * 0.22, 0.48, -depth / 2 + 0.34);
    const p2 = new THREE.Mesh(pillowGeo, materials.wall);
    p2.position.set(width * 0.22, 0.48, -depth / 2 + 0.34);
    // Throw blanket
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.04, 0.05, depth * 0.35),
      materials.fabric,
    );
    blanket.position.set(0, 0.46, depth * 0.24);
    bed.add(frame, mattress, headboard, p1, p2, blanket);
    bed.position.set(cx, 0.28, cz);
    bed.rotation.y = rotateY;
    group.add(bed);
  };

  const addSofa = (cx: number, cz: number, length = 2.6, rotateY = 0) => {
    const sofa = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(length, 0.34, 0.92), materials.fabric);
    base.position.y = 0.18;
    const back = new THREE.Mesh(new THREE.BoxGeometry(length, 0.62, 0.2), materials.fabric);
    back.position.set(0, 0.36, -0.36);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.92), materials.fabric);
    armL.position.set(-length / 2 + 0.1, 0.28, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.92), materials.fabric);
    armR.position.set(length / 2 - 0.1, 0.28, 0);
    sofa.add(base, back, armL, armR);
    sofa.position.set(cx, 0.28, cz);
    sofa.rotation.y = rotateY;
    group.add(sofa);
  };

  const addDiningSet = (cx: number, cz: number, seats: 4 | 6) => {
    const tableW = seats === 6 ? 2.1 : 1.5;
    const tableD = 0.95;
    addBox(tableW, 0.08, tableD, cx, 0.84, cz, materials.travertine);
    addBox(0.14, 0.56, 0.55, cx - tableW * 0.3, 0.54, cz, materials.charcoal);
    addBox(0.14, 0.56, 0.55, cx + tableW * 0.3, 0.54, cz, materials.charcoal);

    const perSide = seats / 2;
    const step = tableW / (perSide + 0.5);
    for (let i = 0; i < perSide; i++) {
      const offsetX = cx - ((perSide - 1) * step) / 2 + i * step;
      addBox(0.38, 0.42, 0.38, offsetX, 0.48, cz - 0.68, materials.fabric);
      addBox(0.38, 0.42, 0.38, offsetX, 0.48, cz + 0.68, materials.fabric);
    }
  };

  const addPlanter = (cx: number, cz: number) => {
    addBox(0.56, 0.42, 0.56, cx, 0.48, cz, materials.charcoal);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), materials.foliage);
    bush.position.set(cx, 0.86, cz);
    group.add(bush);
  };

  if (planType === '2BHK') {
    const slabW = 10.2;
    const slabD = 7.6;

    // Structural architectural plinth + gold perimeter bezel
    addBox(slabW + 0.3, 0.24, slabD + 0.3, 0, 0.12, 0, materials.charcoal);
    addBox(slabW + 0.38, 0.06, slabD + 0.38, 0, 0.25, 0, materials.gold, false);

    // Distinct flooring zones (Y >= 0.27 to avoid Z-fighting)
    addBox(slabW - 0.1, 0.05, slabD - 1.5, 0, 0.27, -0.7, materials.oak, false);
    // Kitchen stone zone (back-right)
    addBox(3.4, 0.07, 2.7, 3.2, 0.28, -2.35, materials.travertine, false);
    // Bathrooms stone zone (back-center)
    addBox(2.5, 0.07, 2.4, -0.1, 0.28, -2.5, materials.travertine, false);
    // Covered veranda deck (front)
    addBox(slabW - 0.1, 0.06, 1.45, 0, 0.27, 3.0, materials.balcony, false);

    // Cutaway walls
    const walls: WallDef[] = [
      // Back & side exterior cutaway walls
      { x: 0, z: -slabD / 2 + 0.08, w: slabW, d: wallThick },
      { x: -slabW / 2 + 0.08, z: -0.7, w: wallThick, d: slabD - 1.45 },
      { x: slabW / 2 - 0.08, z: -0.7, w: wallThick, d: slabD - 1.45 },
      // Partition between Master Bedroom (left) and Living Salon (center-right)
      { x: -1.45, z: 0.7, w: wallThick, d: 3.1 },
      // Partition between Master & Guest Bedroom on left wing
      { x: -3.25, z: -0.95, w: 3.6, d: wallThick },
      // Bathroom partitions
      { x: -1.45, z: -2.4, w: wallThick, d: 2.5 },
      { x: 1.25, z: -2.4, w: wallThick, d: 2.5 },
      { x: -0.1, z: -1.2, w: 2.7, d: wallThick },
      // Glass sliding facade onto veranda
      { x: -3.2, z: 2.25, w: 3.5, d: 0.08, h: 1.35 },
      { x: 2.0, z: 2.25, w: 5.6, d: 0.08, h: 1.35 },
    ];

    walls.forEach((w) => {
      const h = w.h ?? wallH;
      const isGlass = w.d < 0.1 || w.w < 0.1;
      const mat = isGlass ? materials.glass : materials.wall;
      addBox(w.w, h, w.d, w.x, 0.28 + h / 2, w.z, mat);
      if (!isGlass) {
        addBox(w.w + 0.01, 0.05, w.d + 0.01, w.x, 0.28 + h + 0.025, w.z, materials.charcoal, false);
      }
    });

    // Veranda brushed gold railing
    addBox(slabW - 0.2, 0.08, 0.08, 0, 0.92, slabD / 2 - 0.08, materials.gold, false);
    addBox(slabW - 0.2, 0.62, 0.04, 0, 0.58, slabD / 2 - 0.08, materials.glass, false);

    // Living & Dining Salon (front-right)
    addBox(3.4, 0.03, 2.3, 1.9, 0.31, 0.7, materials.rug, false);
    addSofa(2.1, 1.35, 2.6, Math.PI);
    addBox(1.3, 0.34, 0.75, 2.1, 0.45, 0.35, materials.travertine);
    addBox(1.8, 0.46, 0.38, 2.1, 0.51, -0.82, materials.charcoal);
    addDiningSet(3.9, 0.55, 4);

    // Designer Kitchen (back-right)
    addBox(2.8, 0.78, 0.68, 3.2, 0.67, -3.3, materials.charcoal);
    addBox(2.0, 0.78, 0.78, 3.2, 0.67, -1.95, materials.travertine);

    // Bathrooms (back-center)
    addBox(1.35, 0.48, 0.68, -0.55, 0.54, -3.2, materials.porcelain);
    addBox(0.95, 0.66, 0.48, 0.62, 0.62, -3.3, materials.charcoal);

    // Master Bedroom (front-left)
    addBed(-3.25, 0.65, 1.7, 2.0, Math.PI / 2);
    addBox(0.55, 1.35, 2.1, -4.72, 0.96, 0.65, materials.charcoal);

    // Guest Bedroom (back-left)
    addBed(-3.25, -2.35, 1.45, 1.85, Math.PI / 2);
    addBox(1.2, 0.65, 0.52, -2.4, 0.6, -3.35, materials.charcoal);

    // Balcony accents
    addPlanter(-4.5, 3.0);
    addPlanter(4.5, 3.0);
  } else {
    // 3BHK Panoramic Corner Cutaway
    const slabW = 12.6;
    const slabD = 9.0;

    addBox(slabW + 0.34, 0.26, slabD + 0.34, 0, 0.13, 0, materials.charcoal);
    addBox(slabW + 0.42, 0.06, slabD + 0.42, 0, 0.27, 0, materials.gold, false);

    // Flooring zones
    addBox(slabW - 1.6, 0.05, slabD - 1.6, -0.75, 0.28, -0.75, materials.oak, false);
    // Chef's kitchen stone floor
    addBox(3.7, 0.07, 3.0, 2.5, 0.29, -2.8, materials.travertine, false);
    // Master spa bath & powder baths
    addBox(2.9, 0.07, 2.5, -1.3, 0.29, -3.05, materials.travertine, false);
    // Wrap-around L-shaped veranda (front + right)
    addBox(slabW - 0.1, 0.06, 1.5, 0, 0.28, 3.7, materials.balcony, false);
    addBox(1.5, 0.06, slabD - 1.5, 5.5, 0.28, -0.75, materials.balcony, false);

    const walls: WallDef[] = [
      // Back & left perimeter cutaway walls
      { x: -0.75, z: -slabD / 2 + 0.08, w: slabW - 1.5, d: wallThick },
      { x: -slabW / 2 + 0.08, z: -0.75, w: wallThick, d: slabD - 1.5 },
      // Master suite wing partition (left front)
      { x: -2.45, z: 1.0, w: wallThick, d: 3.9 },
      { x: -4.35, z: -1.0, w: 3.8, d: wallThick },
      // Bedroom 3 / Study (back-left)
      { x: -2.75, z: -2.75, w: wallThick, d: 3.3 },
      // Bath enclosure
      { x: 0.35, z: -2.95, w: wallThick, d: 2.9 },
      { x: -1.2, z: -1.6, w: 3.1, d: wallThick },
      // Bedroom 2 partition (center-front)
      { x: -0.1, z: 1.25, w: wallThick, d: 3.2 },
      // Wrap-around glazing
      { x: -0.75, z: 2.9, w: slabW - 1.7, d: 0.08, h: 1.38 },
      { x: 4.72, z: -0.75, w: 0.08, d: slabD - 1.7, h: 1.38 },
    ];

    walls.forEach((w) => {
      const h = w.h ?? wallH;
      const isGlass = w.d < 0.1 || w.w < 0.1;
      const mat = isGlass ? materials.glass : materials.wall;
      addBox(w.w, h, w.d, w.x, 0.29 + h / 2, w.z, mat);
      if (!isGlass) {
        addBox(w.w + 0.01, 0.05, w.d + 0.01, w.x, 0.29 + h + 0.025, w.z, materials.charcoal, false);
      }
    });

    // Wrap-around brushed gold veranda railing
    addBox(slabW - 0.15, 0.08, 0.08, 0, 0.94, slabD / 2 - 0.08, materials.gold, false);
    addBox(0.08, 0.08, slabD - 0.15, slabW / 2 - 0.08, 0.94, 0, materials.gold, false);
    addBox(slabW - 0.15, 0.62, 0.04, 0, 0.6, slabD / 2 - 0.08, materials.glass, false);
    addBox(0.04, 0.62, slabD - 0.15, slabW / 2 - 0.08, 0.6, 0, materials.glass, false);

    // Grand Corner Living & Dining Salon (right front)
    addBox(3.9, 0.03, 2.8, 2.3, 0.32, 1.0, materials.rug, false);
    addSofa(2.2, 1.85, 3.0, Math.PI);
    addSofa(3.75, 0.85, 1.75, -Math.PI / 2);
    addBox(1.45, 0.34, 0.85, 2.2, 0.46, 0.85, materials.travertine);
    addDiningSet(2.3, -0.55, 6);

    // Chef's Kitchen (back-right)
    addBox(3.3, 0.8, 0.7, 2.4, 0.69, -4.0, materials.charcoal);
    addBox(2.5, 0.8, 0.86, 2.4, 0.69, -2.45, materials.travertine);

    // Master Corner Suite (front-left)
    addBed(-4.35, 1.05, 1.9, 2.15, Math.PI / 2);
    addBox(0.58, 1.4, 2.6, -5.9, 0.99, 1.05, materials.charcoal);

    // Bedroom Two (center-front)
    addBed(-1.25, 1.05, 1.5, 1.9, 0);

    // Bedroom Three / Study (back-left)
    addBed(-4.5, -2.75, 1.45, 1.85, Math.PI / 2);
    addBox(1.3, 0.66, 0.58, -3.85, 0.62, -4.0, materials.charcoal);

    // Master Spa Bathroom (back-center)
    addBox(1.55, 0.5, 0.78, -1.8, 0.55, -3.75, materials.porcelain);
    addBox(1.3, 0.68, 0.52, -0.45, 0.63, -3.95, materials.charcoal);

    // Veranda planters
    addPlanter(-5.6, 3.7);
    addPlanter(5.5, 3.7);
    addPlanter(5.5, -3.6);
  }

  return group;
}

export function FloorPlan3DCanvas({ config, planType }: FloorPlan3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'isometric' | 'top'>('isometric');

  const apiRef = useRef<{
    setPlan: (type: FlatType) => void;
    setView: (mode: 'isometric' | 'top') => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE5');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 120);
    camera.position.set(11.5, 11.2, 12.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight('#DCE6F2', '#6C6152', 0.78);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF0D4', 1.45);
    key.position.set(12, 20, 14);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -10;
      key.shadow.camera.right = 10;
      key.shadow.camera.top = 10;
      key.shadow.camera.bottom = -10;
      key.shadow.bias = -0.0005;
    }
    scene.add(key);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const travertine = createTravertineTextures(maxAniso);
    const oakTex = createOakFloorTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    const materials = {
      wall: new THREE.MeshStandardMaterial({ color: '#E2DBD0', roughness: 0.86, metalness: 0.02 }),
      charcoal: new THREE.MeshStandardMaterial({
        color: config.theme.charcoal,
        roughness: 0.48,
        metalness: 0.22,
      }),
      gold: new THREE.MeshPhysicalMaterial({
        color: config.theme.gold,
        roughness: 0.24,
        metalness: 0.88,
        clearcoat: 0.3,
      }),
      oak: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: oakTex,
        roughness: 0.64,
        metalness: 0.04,
      }),
      travertine: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: travertine.map,
        bumpMap: travertine.bumpMap,
        bumpScale: 0.03,
        roughness: 0.52,
        metalness: 0.05,
      }),
      balcony: new THREE.MeshStandardMaterial({ color: '#CFC8BC', roughness: 0.82 }),
      fabric: new THREE.MeshStandardMaterial({ color: '#45433E', roughness: 0.92 }),
      bedLinen: new THREE.MeshStandardMaterial({ color: '#EFECE6', roughness: 0.88 }),
      rug: new THREE.MeshStandardMaterial({ color: '#DFD6C7', roughness: 0.95 }),
      porcelain: new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.18, metalness: 0.05 }),
      foliage: new THREE.MeshStandardMaterial({ color: '#5E7257', roughness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#9CB2BE',
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    };

    // Subtle grounding shadow disc beneath cutaway plinth
    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(10.5, 36),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    scene.add(shadowPlane);

    const modelHost = new THREE.Group();
    scene.add(modelHost);

    const plan2BHK = buildCutawayModel('2BHK', materials, !isSoftwareGl);
    const plan3BHK = buildCutawayModel('3BHK', materials, !isSoftwareGl);
    plan2BHK.visible = planType === '2BHK';
    plan3BHK.visible = planType === '3BHK';
    modelHost.add(plan2BHK, plan3BHK);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 8.5;
    controls.maxDistance = 28;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.update();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const moved = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || (moved && !isSoftwareGl))) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterSoftwareDraw(renderer, done, (id) => {
            frameId = id;
          });
        } else {
          done();
        }
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    apiRef.current = {
      setPlan: (type: FlatType) => {
        plan2BHK.visible = type === '2BHK';
        plan3BHK.visible = type === '3BHK';
        requestRender();
      },
      setView: (mode: 'isometric' | 'top') => {
        if (mode === 'top') {
          camera.position.set(0.01, 18.5, 0.01);
        } else {
          camera.position.set(11.5, 11.2, 12.2);
        }
        controls.target.set(0, 0.5, 0);
        controls.update();
        requestRender();
      },
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      Object.values(materials).forEach((m) => m.dispose());
      travertine.map.dispose();
      travertine.bumpMap.dispose();
      oakTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, [config]);

  useEffect(() => {
    apiRef.current?.setPlan(planType);
  }, [planType]);

  const handleToggleView = () => {
    const next = viewMode === 'isometric' ? 'top' : 'isometric';
    setViewMode(next);
    apiRef.current?.setView(next);
  };

  const handleReset = () => {
    setViewMode('isometric');
    apiRef.current?.setView('isometric');
  };

  return (
    <div
      data-testid="floorplan-3d-viewport"
      data-plan-type={planType}
      className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] bg-[#EFECE5] border border-[#1C1B19]/12 overflow-hidden select-none"
    >
      <div ref={mountRef} className="w-full h-full" />

      <div className="pointer-events-none absolute top-4 left-4 bg-[#FAF8F4]/92 border border-[#1C1B19]/12 px-3.5 py-2 text-xs text-[#1C1B19]">
        3D Cutaway · {planType} · Drag to orbit
      </div>

      {/* Bottom compact camera controls (no backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#FAF8F4]/95 border border-[#1C1B19]/14 px-2 py-1.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggleView}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1B19] hover:bg-[#1C1B19]/8 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{viewMode === 'isometric' ? 'Top-Down Plan' : '3D Perspective'}</span>
        </button>
        <span className="h-4 w-px bg-[#1C1B19]/15" aria-hidden="true" />
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset 3D cutaway camera"
          className="p-1.5 text-[#1C1B19] hover:bg-[#1C1B19]/8 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
