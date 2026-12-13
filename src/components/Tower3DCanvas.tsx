import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ClientConfig, FlatUnit } from '../config/clientConfig';
import type { FlatFilter } from '../utils/propertyLogic';
import {
  afterSoftwareDraw,
  createContactShadowTexture,
  createTravertineTextures,
  detectSoftwareGl,
} from '../three/webglUtils';

interface Tower3DCanvasProps {
  config: ClientConfig;
  flats: FlatUnit[];
  activeFilter: FlatFilter;
  selectedFlatId: string;
  onSelectFlat: (flatId: string) => void;
}

type CameraPreset = 'hero' | 'harbor' | 'skyline' | 'aerial';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [20, 14.5, 22], target: [0, 8.6, 0] },
  harbor: { pos: [-21, 13.5, 19], target: [0, 8.6, 0] },
  skyline: { pos: [19, 13.5, -21], target: [0, 8.6, 0] },
  aerial: { pos: [16, 26, 18], target: [0, 7.8, 0] },
};

const PRESET_LABELS: Record<CameraPreset, string> = {
  hero: 'Front',
  harbor: 'Harbor',
  skyline: 'Skyline',
  aerial: 'Aerial',
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function matchesFilter(flat: FlatUnit, filter: FlatFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'available') return flat.status === 'available';
  return flat.type === filter;
}

export function Tower3DCanvas({
  config,
  flats,
  activeFilter,
  selectedFlatId,
  onSelectFlat,
}: Tower3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredFlat, setHoveredFlat] = useState<FlatUnit | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');

  // Keep latest React callbacks/props in refs so WebGL never tears down on UI state changes
  const onSelectRef = useRef(onSelectFlat);
  onSelectRef.current = onSelectFlat;
  const flatsRef = useRef(flats);
  flatsRef.current = flats;
  const selectedIdRef = useRef(selectedFlatId);
  selectedIdRef.current = selectedFlatId;
  const filterRef = useRef(activeFilter);
  filterRef.current = activeFilter;

  const sceneApiRef = useRef<{
    refreshVisuals: () => void;
    flyToPreset: (preset: CameraPreset) => void;
    zoomStep: (factor: number) => void;
    focusFlat: (flatId: string) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE5');
    scene.fog = new THREE.FogExp2('#EFECE5', 0.0115);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 180);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Studio environment reflection (mandatory on every device so gold & glass shine)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm key + cool sky/ground fill + subtle architectural rim light
    const hemiLight = new THREE.HemisphereLight('#DCE7F5', '#706556', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF0D4', 2.1);
    keyLight.position.set(20, 32, 18);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -18;
      keyLight.shadow.camera.right = 18;
      keyLight.shadow.camera.top = 24;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.camera.near = 4;
      keyLight.shadow.camera.far = 80;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#D5E3F0', 0.75);
    rimLight.position.set(-18, 16, -20);
    scene.add(rimLight);

    // Procedural architectural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const travertine = createTravertineTextures(maxAniso);
    travertine.map.repeat.set(2, 4);
    travertine.bumpMap.repeat.set(2, 4);
    const contactShadowTex = createContactShadowTexture();

    // Shared architectural materials
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: travertine.map,
      bumpMap: travertine.bumpMap,
      bumpScale: 0.04,
      roughness: 0.76,
      metalness: 0.04,
    });
    const charcoalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.theme.charcoal),
      roughness: 0.42,
      metalness: 0.35,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(config.theme.gold),
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.35,
    });
    const podiumGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#2A333B',
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.82,
    });
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#E5E0D6',
      roughness: 0.92,
      metalness: 0.0,
    });
    const plazaMat = new THREE.MeshStandardMaterial({
      color: '#D8D1C4',
      roughness: 0.82,
      metalness: 0.02,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: '#4F7785',
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 0.9,
    });

    // Ground plane extending into fog + architectural podium plaza
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(10.5, 40),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.02;
    scene.add(contactShadow);

    const towerGroup = new THREE.Group();
    scene.add(towerGroup);

    // Site plinth & waterfront reflection basin
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.36, 13.5), plazaMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = !isSoftwareGl;
    towerGroup.add(plinth);

    const waterStrip = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.06, 2.2), waterMat);
    waterStrip.position.set(0, 0.39, 5.4);
    towerGroup.add(waterStrip);

    // Architectural stylized olive trees around the podium (bottom-center grounded)
    const treePositions: Array<[number, number]> = [
      [-5.6, 5.2],
      [5.6, 5.2],
      [-5.8, -5.2],
      [5.8, -5.2],
      [-5.9, 0.4],
      [5.9, 0.4],
    ];
    const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.9, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A4A3A', roughness: 0.9 });
    const canopyGeo = new THREE.DodecahedronGeometry(0.62, 1);
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#61745A', roughness: 0.85 });

    treePositions.forEach(([tx, tz], idx) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.45;
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      const scale = 0.88 + (idx % 3) * 0.12;
      canopy.scale.set(scale, scale * 0.82, scale);
      canopy.position.y = 1.15;
      tree.add(trunk, canopy);
      tree.position.set(tx, 0.36, tz);
      towerGroup.add(tree);
    });

    // Double-height Grand Podium (Levels 1-2)
    const podiumHeight = 2.4;
    const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, podiumHeight, 8.6), stoneMat);
    podiumBody.position.y = 0.36 + podiumHeight / 2;
    podiumBody.castShadow = !isSoftwareGl;
    podiumBody.receiveShadow = !isSoftwareGl;
    towerGroup.add(podiumBody);

    const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(8.72, 1.55, 8.72), podiumGlassMat);
    lobbyGlass.position.y = 0.36 + 0.95;
    towerGroup.add(lobbyGlass);

    // Brushed gold entrance canopy & podium crown trim
    const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 9.2), goldMat);
    podiumTrim.position.y = 0.36 + podiumHeight + 0.08;
    towerGroup.add(podiumTrim);

    const entranceCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.8), goldMat);
    entranceCanopy.position.set(0, 0.36 + 1.45, 4.9);
    towerGroup.add(entranceCanopy);

    // Central core & vertical stone corner pilasters spanning residential floors
    const floorHeight = 1.52;
    const numFloors = config.building.floors.length; // 8 residential floors
    const resBaseY = 0.36 + podiumHeight + 0.16;
    const totalResHeight = numFloors * floorHeight;

    const core = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, totalResHeight + 0.6, 2.6),
      charcoalMat,
    );
    core.position.y = resBaseY + totalResHeight / 2;
    towerGroup.add(core);

    // Vertical architectural stone spine ribs on each face
    const ribGeo = new THREE.BoxGeometry(0.46, totalResHeight + 0.25, 0.46);
    const ribCoords: Array<[number, number]> = [
      [0, 3.62],
      [0, -3.62],
      [3.62, 0],
      [-3.62, 0],
    ];
    for (const [rx, rz] of ribCoords) {
      const rib = new THREE.Mesh(ribGeo, stoneMat);
      rib.position.set(rx, resBaseY + totalResHeight / 2, rz);
      rib.castShadow = !isSoftwareGl;
      towerGroup.add(rib);
    }

    // Clickable flat volumes & per-flat material tracking
    interface FlatMeshRecord {
      flat: FlatUnit;
      hitMesh: THREE.Mesh;
      glassMat: THREE.MeshStandardMaterial;
      balconyTrimMat: THREE.MeshStandardMaterial;
      worldCenter: THREE.Vector3;
      wingDir: THREE.Vector3;
    }

    const flatRecords = new Map<string, FlatMeshRecord>();
    const interactableMeshes: THREE.Object3D[] = [];

    const unitGeo = new THREE.BoxGeometry(3.15, floorHeight - 0.26, 3.15);
    const balconyGeo = new THREE.BoxGeometry(3.48, 0.1, 3.48);
    const mullionPostGeo = new THREE.BoxGeometry(0.08, floorHeight - 0.22, 0.08);
    const slabTrimGeo = new THREE.BoxGeometry(7.72, 0.11, 7.72);

    const wingOffsets: Record<FlatUnit['wing'], [number, number]> = {
      NW: [-1.72, -1.72],
      NE: [1.72, -1.72],
      SW: [-1.72, 1.72],
      SE: [1.72, 1.72],
    };

    const availableColor = new THREE.Color(config.theme.available);
    const soldColor = new THREE.Color(config.theme.sold);
    const goldColor = new THREE.Color(config.theme.gold);
    const mutedGlassColor = new THREE.Color('#6D6A64');

    config.building.floors.forEach((floorNum, floorIdx) => {
      const floorY = resBaseY + floorIdx * floorHeight;

      // Champagne-gold horizontal floor slab divider
      const slab = new THREE.Mesh(slabTrimGeo, goldMat);
      slab.position.y = floorY + floorHeight - 0.06;
      slab.receiveShadow = !isSoftwareGl;
      towerGroup.add(slab);

      const floorFlats = flats.filter((f) => f.floor === floorNum);
      for (const flat of floorFlats) {
        const [ox, oz] = wingOffsets[flat.wing];
        const unitCenterY = floorY + (floorHeight - 0.12) / 2;

        const glassMat = new THREE.MeshStandardMaterial({
          color: flat.status === 'available' ? '#4C8B69' : '#9B5656',
          emissive: new THREE.Color('#000000'),
          emissiveIntensity: 0,
          roughness: 0.22,
          metalness: 0.28,
        });

        const unitMesh = new THREE.Mesh(unitGeo, glassMat);
        unitMesh.position.set(ox, unitCenterY, oz);
        unitMesh.castShadow = !isSoftwareGl;
        unitMesh.receiveShadow = !isSoftwareGl;
        unitMesh.userData.flatId = flat.id;
        towerGroup.add(unitMesh);
        interactableMeshes.push(unitMesh);

        // Recessed balcony deck with status edge accent
        const balconyTrimMat = new THREE.MeshStandardMaterial({
          color: flat.status === 'available' ? availableColor.clone() : soldColor.clone(),
          roughness: 0.45,
          metalness: 0.2,
        });
        const balcony = new THREE.Mesh(balconyGeo, balconyTrimMat);
        balcony.position.set(ox * 1.03, floorY + 0.08, oz * 1.03);
        towerGroup.add(balcony);

        // Slim vertical architectural mullions along both exterior corner facades
        const outerZ = oz + (oz > 0 ? 1.59 : -1.59);
        const outerX = ox + (ox > 0 ? 1.59 : -1.59);
        for (const offset of [-0.75, 0.75]) {
          const postZ = new THREE.Mesh(mullionPostGeo, charcoalMat);
          postZ.position.set(ox + offset, unitCenterY, outerZ);
          towerGroup.add(postZ);

          const postX = new THREE.Mesh(mullionPostGeo, charcoalMat);
          postX.position.set(outerX, unitCenterY, oz + offset);
          towerGroup.add(postX);
        }
        const cornerPost = new THREE.Mesh(mullionPostGeo, charcoalMat);
        cornerPost.position.set(outerX, unitCenterY, outerZ);
        towerGroup.add(cornerPost);

        flatRecords.set(flat.id, {
          flat,
          hitMesh: unitMesh,
          glassMat,
          balconyTrimMat,
          worldCenter: new THREE.Vector3(ox, unitCenterY, oz),
          wingDir: new THREE.Vector3(ox, 0, oz).normalize(),
        });
      }
    });

    // Rooftop Crown & Sky Infinity Pool (Level 11)
    const roofY = resBaseY + totalResHeight;
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.34, 7.9), stoneMat);
    roofDeck.position.y = roofY + 0.17;
    roofDeck.castShadow = !isSoftwareGl;
    towerGroup.add(roofDeck);

    const roofPool = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 2.2), waterMat);
    roofPool.position.set(0, roofY + 0.38, 1.9);
    towerGroup.add(roofPool);

    const roofPergola = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 2.4), goldMat);
    roofPergola.position.set(0, roofY + 1.38, -1.6);
    towerGroup.add(roofPergola);

    const postGeo = new THREE.BoxGeometry(0.14, 1.05, 0.14);
    const pergolaPosts: Array<[number, number]> = [
      [-2.1, -2.65],
      [2.1, -2.65],
      [-2.1, -0.55],
      [2.1, -0.55],
    ];
    for (const [px, pz] of pergolaPosts) {
      const post = new THREE.Mesh(postGeo, charcoalMat);
      post.position.set(px, roofY + 0.85, pz);
      towerGroup.add(post);
    }

    // OrbitControls (rotate + zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 12;
    controls.maxDistance = 42;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Pre-warm shaders on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // State for hovered flat & smooth scripted camera transition
    let hoveredFlatId: string | null = null;
    let animatingCamera = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function applyVisualStates() {
      const currentSelected = selectedIdRef.current;
      const currentFilter = filterRef.current;

      flatRecords.forEach((rec, id) => {
        const isSelected = id === currentSelected;
        const isHovered = id === hoveredFlatId;
        const isMatched = matchesFilter(rec.flat, currentFilter);
        const isAvail = rec.flat.status === 'available';

        if (isSelected) {
          rec.glassMat.color.copy(isAvail ? availableColor : soldColor);
          rec.glassMat.emissive.copy(goldColor);
          rec.glassMat.emissiveIntensity = 0.55;
          rec.balconyTrimMat.color.copy(goldColor);
          rec.hitMesh.scale.set(1.045, 1.04, 1.045);
        } else if (isHovered) {
          rec.glassMat.color.copy(isAvail ? availableColor : soldColor).lerp(goldColor, 0.35);
          rec.glassMat.emissive.copy(isAvail ? availableColor : soldColor);
          rec.glassMat.emissiveIntensity = 0.42;
          rec.balconyTrimMat.color.copy(goldColor);
          rec.hitMesh.scale.set(1.03, 1.02, 1.03);
        } else if (!isMatched) {
          rec.glassMat.color.copy(mutedGlassColor);
          rec.glassMat.emissive.setHex(0x000000);
          rec.glassMat.emissiveIntensity = 0;
          rec.balconyTrimMat.color.set('#B9B3A8');
          rec.hitMesh.scale.set(1, 1, 1);
        } else {
          rec.glassMat.color.set(isAvail ? '#3D825D' : '#A64C4C');
          rec.glassMat.emissive.copy(isAvail ? availableColor : soldColor);
          rec.glassMat.emissiveIntensity = 0.08;
          rec.balconyTrimMat.color.copy(isAvail ? availableColor : soldColor);
          rec.hitMesh.scale.set(1, 1, 1);
        }
      });
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderDirty = false;

        let needsMoreFrames = false;

        if (animatingCamera) {
          if (isSoftwareGl) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            animatingCamera = false;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_targetPos, alpha);
            controls.target.lerp(_targetLook, alpha);
            if (
              camera.position.distanceTo(_targetPos) < 0.08 &&
              controls.target.distanceTo(_targetLook) < 0.08
            ) {
              camera.position.copy(_targetPos);
              controls.target.copy(_targetLook);
              animatingCamera = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        const dampingMoved = controls.update();
        if (dampingMoved && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames)) {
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

    applyVisualStates();
    requestRender();

    // Cancel scripted camera fly-to whenever the user grabs the orbit controls
    const onControlStart = () => {
      animatingCamera = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Pointer hover + click raycasting against only the 32 flat meshes
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let lastHoverCheck = 0;
    let downX = 0;
    let downY = 0;

    function hitTest(clientX: number, clientY: number): string | null {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactableMeshes, false);
      if (hits.length > 0) {
        return String(hits[0].object.userData.flatId ?? '');
      }
      return null;
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      const hitId = hitTest(e.clientX, e.clientY);
      if (hitId !== hoveredFlatId) {
        hoveredFlatId = hitId;
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
        const matched = hitId ? flatsRef.current.find((f) => f.id === hitId) ?? null : null;
        setHoveredFlat(matched);
        applyVisualStates();
        requestRender();
      }
    };

    const onPointerLeave = () => {
      if (hoveredFlatId !== null) {
        hoveredFlatId = null;
        renderer.domElement.style.cursor = 'grab';
        setHoveredFlat(null);
        applyVisualStates();
        requestRender();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // Ignore orbit drag
      const hitId = hitTest(e.clientX, e.clientY);
      if (hitId) {
        onSelectRef.current(hitId);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for crisp responsive sizing
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    sceneApiRef.current = {
      refreshVisuals: () => {
        applyVisualStates();
        requestRender();
      },
      flyToPreset: (preset: CameraPreset) => {
        const cfg = CAMERA_PRESETS[preset];
        _targetPos.set(...cfg.pos);
        _targetLook.set(...cfg.target);
        animatingCamera = true;
        requestRender();
      },
      zoomStep: (factor: number) => {
        const offset = camera.position.clone().sub(controls.target);
        const nextDist = THREE.MathUtils.clamp(
          offset.length() * factor,
          controls.minDistance,
          controls.maxDistance,
        );
        offset.setLength(nextDist);
        _targetPos.copy(controls.target).add(offset);
        _targetLook.copy(controls.target);
        animatingCamera = true;
        requestRender();
      },
      focusFlat: (flatId: string) => {
        const rec = flatRecords.get(flatId);
        if (!rec) return;
        const dist = 23;
        _targetPos.set(
          rec.wingDir.x * dist,
          Math.max(rec.worldCenter.y + 3.5, 8.5),
          rec.wingDir.z * dist,
        );
        _targetLook.set(0, rec.worldCenter.y, 0);
        animatingCamera = true;
        requestRender();
      },
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      travertine.map.dispose();
      travertine.bumpMap.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, [config]);

  // Synchronize visual highlights when selected flat or filter changes
  useEffect(() => {
    sceneApiRef.current?.refreshVisuals();
  }, [selectedFlatId, activeFilter]);

  const handlePreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    sceneApiRef.current?.flyToPreset(preset);
  };

  const handleReset = () => {
    setActivePreset('hero');
    sceneApiRef.current?.flyToPreset('hero');
  };

  return (
    <div
      data-testid="tower-3d-viewport"
      data-selected-flat={selectedFlatId}
      className="relative w-full h-[460px] sm:h-[560px] lg:h-[640px] bg-[#EFECE5] border border-[#1C1B19]/12 overflow-hidden select-none"
    >
      {/* Dedicated isolated WebGL mount node */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-left subtle legend & live hover indicator (solid rgba surface, no backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
        <div className="bg-[#FAF8F4]/92 border border-[#1C1B19]/12 px-3.5 py-2 text-xs text-[#1C1B19] flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 bg-[#1E7A4D] inline-block" aria-hidden="true" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 bg-[#B83B3B] inline-block" aria-hidden="true" />
            Sold
          </span>
          <span className="hidden sm:inline text-[#5E5A53]">Drag to rotate · Scroll to zoom</span>
        </div>

        {hoveredFlat && (
          <div className="bg-[#1C1B19]/92 text-[#FAF8F4] px-3.5 py-2 text-xs font-medium tabular-nums">
            Flat {hoveredFlat.flatNumber} · {hoveredFlat.type} ·{' '}
            <span
              className={
                hoveredFlat.status === 'available' ? 'text-[#7BE0A8]' : 'text-[#F39A9A]'
              }
            >
              {hoveredFlat.status === 'available' ? 'Available' : 'Sold'}
            </span>
          </div>
        )}
      </div>

      {/* Collapsible unified bottom control dock (zero viewport center occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockExpanded((v) => !v)}
          aria-expanded={dockExpanded}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 bg-[#FAF8F4]/95 border border-[#1C1B19]/14 text-[11px] font-medium text-[#1C1B19] hover:text-[#946F2A] transition-colors cursor-pointer"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Camera Controls</span>
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="bg-[#FAF8F4]/95 border border-[#1C1B19]/14 px-2.5 py-2 flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full">
            {(['hero', 'harbor', 'skyline', 'aerial'] as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePreset(preset)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activePreset === preset
                    ? 'bg-[#1C1B19] text-[#FAF8F4]'
                    : 'text-[#5E5A53] hover:text-[#1C1B19] hover:bg-[#1C1B19]/6'
                }`}
              >
                {PRESET_LABELS[preset]}
              </button>
            ))}

            <span className="h-4 w-px bg-[#1C1B19]/15 mx-0.5 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={() => sceneApiRef.current?.zoomStep(0.84)}
              aria-label="Zoom in 3D tower"
              className="p-2 text-[#1C1B19] hover:bg-[#1C1B19]/8 transition-colors cursor-pointer shrink-0"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => sceneApiRef.current?.zoomStep(1.18)}
              aria-label="Zoom out 3D tower"
              className="p-2 text-[#1C1B19] hover:bg-[#1C1B19]/8 transition-colors cursor-pointer shrink-0"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset 3D tower view"
              className="p-2 text-[#1C1B19] hover:bg-[#1C1B19]/8 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Graceful fallback if WebGL context is lost */}
      {contextLost && (
        <div className="absolute inset-0 bg-[#EFECE5] flex flex-col items-center justify-center p-6 text-center">
          <p className="font-serif-display text-2xl text-[#1C1B19]">3D View Paused</p>
          <p className="mt-2 text-sm text-[#5E5A53] max-w-sm">
            Use the residence directory beside this viewport to inspect every flat on Floors 3 through 10.
          </p>
        </div>
      )}
    </div>
  );
}
