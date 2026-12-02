import * as THREE from "three";

/**
 * Generates a procedural studio softbox environment texture using PMREMGenerator
 * so refractive PET glass, red Sting liquid, and metallic highlights look crisp
 * with zero external HDR asset dependencies.
 */
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0d263b);

  const addPanel = (color, intensity, pos, scale, rot = [0, 0, 0]) => {
    const geo = new THREE.PlaneGeometry(scale[0], scale[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead crisp white key strip
  addPanel(0xffffff, 3.0, [0, 8, 2.5], [12, 6], [Math.PI / 2, 0, 0]);
  // Left icy specular strip (gives vertical bottle highlight)
  addPanel(0xd4fbf8, 2.6, [-7.5, 1.2, 3.5], [2.4, 12], [0, Math.PI / 2.3, 0]);
  // Right warm-white rim strip
  addPanel(0xfff4f2, 2.4, [7.5, 1.5, 2.5], [2.8, 12], [0, -Math.PI / 2.3, 0]);
  // Ruby-red lower bounce for Sting glow
  addPanel(0xe81c28, 1.8, [4, -6, 4], [7, 5], [-Math.PI / 3, -0.4, 0]);
  // Deep teal floor bounce
  addPanel(0x00a7a0, 1.1, [0, -8, 0], [14, 14], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Draws a crisp 2048x1024 wraparound Sting Red label texture matching the reference bottle.
 * Renders both front and back faces symmetrically so a full 360-degree spin always shows clean branding.
 */
function createStingLabelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  // 1. Deep metallic strawberry-red background
  const bgGrad = ctx.createLinearGradient(0, 0, 2048, 1024);
  bgGrad.addColorStop(0, "#b80d18");
  bgGrad.addColorStop(0.25, "#e61724");
  bgGrad.addColorStop(0.5, "#c90f1b");
  bgGrad.addColorStop(0.75, "#ea1c29");
  bgGrad.addColorStop(1, "#b80d18");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Diagonal dynamic speed streaks
  ctx.save();
  for (let i = -10; i < 48; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 85, 95, 0.14)" : "rgba(95, 0, 10, 0.18)";
    ctx.beginPath();
    const x = i * 58;
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 28, 0);
    ctx.lineTo(x - 240, 1024);
    ctx.lineTo(x - 268, 1024);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Top black collar band
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, 2048, 92);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(0, 92, 2048, 4);

  // Bottom black trim band
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 952, 2048, 72);

  // Helper to paint one side of the label (centered at cx)
  const paintEmblemSide = (cx) => {
    // Top band flavor text
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("HƯƠNG DÂU TÂY ĐỎ", cx, 48);

    // Bottom supplement text
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("THỰC PHẨM BỔ SUNG", cx, 988);

    // Scorpion / Lightning black flame wings behind STING
    ctx.save();
    ctx.translate(cx, 530);

    // Left flame swooshes
    ctx.fillStyle = "#0e0e0e";
    ctx.beginPath();
    ctx.moveTo(-250, 90);
    ctx.quadraticCurveTo(-320, -40, -180, -210);
    ctx.quadraticCurveTo(-240, -20, -175, 45);
    ctx.quadraticCurveTo(-255, 145, -185, 255);
    ctx.quadraticCurveTo(-290, 185, -250, 90);
    ctx.fill();

    // Right scorpion sting tail curling from top
    ctx.beginPath();
    ctx.moveTo(45, -260);
    ctx.quadraticCurveTo(-85, -350, -125, -225);
    ctx.quadraticCurveTo(-65, -295, 15, -210);
    ctx.lineTo(65, -155);
    ctx.closePath();
    ctx.fill();

    // Sharp stinger droplet at tail tip
    ctx.beginPath();
    ctx.ellipse(-118, -215, 22, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Rotated STING wordmark block
    ctx.rotate(-0.92); // ~ -52.7 deg dramatic upward slash

    // Thick black outline shadow
    ctx.font = "900 italic 198px 'Plus Jakarta Sans', Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.strokeStyle = "#0b0b0b";
    ctx.strokeText("STING", 0, 0);

    // Crisp white fill with subtle silver sheen
    const textGrad = ctx.createLinearGradient(0, -90, 0, 90);
    textGrad.addColorStop(0, "#ffffff");
    textGrad.addColorStop(0.55, "#f5f5f5");
    textGrad.addColorStop(1, "#dcdcdc");
    ctx.fillStyle = textGrad;
    ctx.fillText("STING", 0, 0);

    // "NƯỚC TĂNG LỰC" tagline parallel underneath
    ctx.fillStyle = "#111111";
    ctx.font = "800 34px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("NƯỚC TĂNG LỰC", 48, 124);

    ctx.restore();

    // Vitamin B6/B12/B3 & Ginseng circular badges
    const drawBadge = (bx, by, topTxt, subTxt) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 72, 0, Math.PI * 2);
      ctx.fillStyle = "#111111";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(topTxt, bx, by - 10);
      ctx.fillStyle = "#ff4d58";
      ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(subTxt, bx, by + 26);
      ctx.restore();
    };

    drawBadge(cx + 230, 625, "B6·B12", "VITAMIN B3");
    drawBadge(cx + 230, 795, "NHÂN SÂM", "ĐỎ TƯƠI");
  };

  paintEmblemSide(512);
  paintEmblemSide(1536);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Builds the 3D Red Sting Energy Drink Bottle matching the uploaded photo:
 * - Sculpted PET silhouette (petaloid base, lower cylinder, convex shoulder, waist groove, tapered cone, neck collar)
 * - Translucent glowing strawberry-red liquid inside with meniscus surface
 * - High-res wraparound Vietnamese Sting label
 * - Ribbed red screw cap + tamper ring
 * - Instanced cold condensation water droplets
 */
function createStingBottleGroup() {
  const group = new THREE.Group();
  const materials = [];
  const trackMat = (mat) => {
    materials.push(mat);
    return mat;
  };

  // Profile curves for outer clear PET bottle (y from -1.48 to +1.28)
  const bottlePoints = [
    new THREE.Vector2(0.0, -1.47),
    new THREE.Vector2(0.24, -1.47),
    new THREE.Vector2(0.39, -1.40),
    new THREE.Vector2(0.455, -1.26),
    new THREE.Vector2(0.47, -1.12),
    new THREE.Vector2(0.47, -0.02),
    // Convex shoulder above label
    new THREE.Vector2(0.475, 0.08),
    new THREE.Vector2(0.455, 0.17),
    // Iconic waist pinch
    new THREE.Vector2(0.415, 0.25),
    new THREE.Vector2(0.445, 0.34),
    // Upper tapered cone
    new THREE.Vector2(0.44, 0.45),
    new THREE.Vector2(0.37, 0.72),
    new THREE.Vector2(0.26, 0.98),
    new THREE.Vector2(0.185, 1.16),
    // Neck collar ring
    new THREE.Vector2(0.215, 1.19),
    new THREE.Vector2(0.185, 1.22),
    new THREE.Vector2(0.185, 1.29),
  ];

  // Clear refractive PET bottle shell
  const petGeo = new THREE.LatheGeometry(bottlePoints, 72);
  const petMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.0,
      transmission: 0.94,
      ior: 1.49,
      thickness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const petMesh = new THREE.Mesh(petGeo, petMat);
  petMesh.renderOrder = 3;
  group.add(petMesh);

  // Inner strawberry-red Sting liquid volume (fills up to y = 0.75 inside clear neck)
  const liquidPoints = [
    new THREE.Vector2(0.0, -1.44),
    new THREE.Vector2(0.22, -1.44),
    new THREE.Vector2(0.37, -1.37),
    new THREE.Vector2(0.435, -1.24),
    new THREE.Vector2(0.448, -1.10),
    new THREE.Vector2(0.448, -0.02),
    new THREE.Vector2(0.452, 0.08),
    new THREE.Vector2(0.433, 0.17),
    new THREE.Vector2(0.394, 0.25),
    new THREE.Vector2(0.424, 0.34),
    new THREE.Vector2(0.418, 0.45),
    new THREE.Vector2(0.345, 0.74),
    new THREE.Vector2(0.0, 0.74),
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidPoints, 64);
  const liquidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe61120,
      emissive: 0x5c0208,
      emissiveIntensity: 0.42,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.renderOrder = 1;
  group.add(liquidMesh);

  // Subtle 5-lobed petaloid base indentations at the very bottom
  const lobeGeo = new THREE.SphereGeometry(0.14, 20, 20);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lobe = new THREE.Mesh(lobeGeo, liquidMat);
    lobe.scale.set(1.0, 0.85, 1.0);
    lobe.position.set(Math.cos(a) * 0.25, -1.39, Math.sin(a) * 0.25);
    group.add(lobe);
  }

  // Wraparound Sting Red graphic label sleeve
  const labelTex = createStingLabelTexture();
  const labelGeo = new THREE.CylinderGeometry(0.474, 0.474, 1.1, 72, 1, true);
  const labelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.26,
      metalness: 0.14,
      transparent: true,
      opacity: 0,
    })
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.57;
  labelMesh.rotation.y = -Math.PI * 0.5; // Face front emblem toward camera
  labelMesh.renderOrder = 2;
  group.add(labelMesh);

  // Iconic ribbed red screw cap
  const capMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdf1522,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0,
    })
  );
  const capMain = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.212, 0.25, 48), capMat);
  capMain.position.y = 1.40;
  group.add(capMain);

  // Cap top bevel + tamper-evident bottom ring
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.205, 0.035, 48), capMat);
  capTop.position.y = 1.54;
  group.add(capTop);

  const capSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.218, 0.045, 48), capMat);
  capSkirt.position.y = 1.255;
  group.add(capSkirt);

  // Fine vertical cap grip ribs
  const ribGeo = new THREE.BoxGeometry(0.012, 0.21, 0.014);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, capMat);
    rib.position.set(Math.cos(a) * 0.208, 1.40, Math.sin(a) * 0.208);
    rib.rotation.y = -a;
    group.add(rib);
  }

  // Glistening cold condensation droplets on the bottle surface
  const dropGeo = new THREE.SphereGeometry(0.016, 10, 10);
  const dropMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.03,
      transmission: 0.85,
      ior: 1.33,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    })
  );
  const dropCount = 120;
  const dropletsInst = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < dropCount; i++) {
    // Deterministic golden-ratio distribution across upper neck & lower red zones
    const u = (i * 0.6180339887) % 1;
    const angle = u * Math.PI * 2 * 13;
    const zonePick = i % 3;
    let y = 0;
    let r = 0.45;
    if (zonePick === 0) {
      // Upper tapered clear cone & shoulder
      const t = ((i * 0.3819) % 1);
      y = lerp(0.06, 1.08, t);
      r = y < 0.35 ? 0.445 : lerp(0.445, 0.22, (y - 0.35) / 0.75);
    } else {
      // Lower body & label edges
      const t = ((i * 0.713) % 1);
      y = lerp(-1.32, 0.02, t);
      r = y < -1.16 ? 0.44 : 0.476;
    }

    const scale = 0.6 + ((i * 0.29) % 1) * 1.15;
    dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    dummy.scale.set(scale, scale * 1.18, scale * 0.65);
    dummy.lookAt(Math.cos(angle) * (r + 1), y, Math.sin(angle) * (r + 1));
    dummy.updateMatrix();
    dropletsInst.setMatrixAt(i, dummy.matrix);
  }
  dropletsInst.renderOrder = 4;
  group.add(dropletsInst);

  return { group, materials };
}

/**
 * Main Continuous Scroll-Scrubbed 3D Optical Scene (#main3dCanvas)
 * Hero Glass Lenses -> Floating Droplets -> Rotating 3D Red Sting Bottle -> Upright Lock
 */
export class MainScrubScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.progress = 0;
    this.targetProgress = 0;
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.isVisible = true;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.envTex = buildStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    this.camera.position.set(0, 0, 8.2);

    this.setupLights();
    this.setupBackdropOrbs();
    this.setupHeroLenses();
    this.setupDroplets();
    this.setupArtifact();

    this.resize();
  }

  setupLights() {
    const ambient = new THREE.AmbientLight(0xdaf2f0, 0.75);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(4, 6, 6);
    this.scene.add(key);

    const rimCyan = new THREE.PointLight(0x00d4cb, 5.5, 18);
    rimCyan.position.set(-4.5, 1.5, 3);
    this.scene.add(rimCyan);

    const rimRed = new THREE.PointLight(0xff2a38, 5.0, 16);
    rimRed.position.set(4.0, -2.0, 3.2);
    this.scene.add(rimRed);
  }

  setupBackdropOrbs() {
    this.backdropGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(2.6, 0.04, 16, 96);
    const ringMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x0e6e68, transparent: true, opacity: 0.42 })
    );
    ringMesh.position.z = -3.2;
    this.backdropGroup.add(ringMesh);

    const ringGeo2 = new THREE.TorusGeometry(1.7, 0.025, 16, 96);
    const ringMesh2 = new THREE.Mesh(
      ringGeo2,
      new THREE.MeshBasicMaterial({ color: 0x9dc2c1, transparent: true, opacity: 0.28 })
    );
    ringMesh2.position.z = -2.4;
    this.backdropGroup.add(ringMesh2);

    this.scene.add(this.backdropGroup);
  }

  setupHeroLenses() {
    this.lensesGroup = new THREE.Group();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff7f5,
      roughness: 0.06,
      metalness: 0.0,
      transmission: 0.92,
      ior: 1.46,
      thickness: 1.5,
      dispersion: 0.85,
      iridescence: 0.75,
      iridescenceIOR: 1.32,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 1,
    });

    const points = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const r = Math.sin(t * Math.PI * 0.5) * 2.25;
      const y = Math.cos(t * Math.PI * 0.5) * 0.58 - 0.15;
      points.push(new THREE.Vector2(r, y));
    }
    const lensGeo = new THREE.LatheGeometry(points, 72);

    this.upperLens = new THREE.Mesh(lensGeo, glassMat.clone());
    this.upperLens.position.set(0, 1.55, -0.4);
    this.upperLens.rotation.x = Math.PI * 0.42;

    this.lowerLens = new THREE.Mesh(lensGeo, glassMat.clone());
    this.lowerLens.material.color.setHex(0xeafcfc);
    this.lowerLens.position.set(0, -2.1, 0.7);
    this.lowerLens.rotation.x = -Math.PI * 0.36;

    const rimGeo = new THREE.TorusGeometry(2.22, 0.022, 16, 96);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x62d4ce,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.7,
    });
    const lowerRim = new THREE.Mesh(rimGeo, rimMat);
    lowerRim.rotation.x = Math.PI / 2;
    lowerRim.position.y = -0.15;
    this.lowerLens.add(lowerRim);

    this.lensesGroup.add(this.upperLens, this.lowerLens);
    this.scene.add(this.lensesGroup);
  }

  setupDroplets() {
    this.dropletsGroup = new THREE.Group();
    this.droplets = [];

    const dropletGeo = new THREE.SphereGeometry(1, 32, 32);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe4e6,
      roughness: 0.04,
      metalness: 0.0,
      transmission: 0.92,
      ior: 1.44,
      thickness: 1.1,
      dispersion: 0.65,
      iridescence: 0.6,
      transparent: true,
      opacity: 0,
    });

    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.35;
      const radius = 1.1 + (i % 4) * 0.68;
      const size = 0.14 + (i % 5) * 0.075;
      const zSpread = ((i % 5) - 2) * 0.65;

      const mesh = new THREE.Mesh(dropletGeo, dropletMat.clone());
      if (i % 4 === 0) mesh.material.color.setHex(0xdaf7f4);
      mesh.scale.setScalar(size);
      const basePos = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.78,
        zSpread
      );
      mesh.position.copy(basePos);

      this.droplets.push({
        mesh,
        basePos,
        speed: 0.4 + (i % 4) * 0.18,
        phase: i * 0.9,
      });
      this.dropletsGroup.add(mesh);
    }

    this.scene.add(this.dropletsGroup);
  }

  setupArtifact() {
    const { group, materials } = createStingBottleGroup();
    this.artifactGroup = group;
    this.artifactMaterials = materials;
    this.artifactGroup.scale.setScalar(0.95);
    this.scene.add(this.artifactGroup);
  }

  setProgress(p) {
    this.targetProgress = clamp01(p);
  }

  setMouse(nx, ny) {
    this.mouse.tx = nx;
    this.mouse.ty = ny;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    if (!this.isVisible) return;
    const t = this.clock.getElapsedTime();

    this.progress = lerp(this.progress, this.targetProgress, 0.12);
    this.mouse.x = lerp(this.mouse.x, this.mouse.tx, 0.07);
    this.mouse.y = lerp(this.mouse.y, this.mouse.ty, 0.07);

    const p = this.progress;

    this.camera.position.x = this.mouse.x * 0.26;
    this.camera.position.y = this.mouse.y * 0.18;
    this.camera.lookAt(0, 0, 0);

    // Backdrop rings fade out before white transition
    const backdropFade = 1 - smoothstep(0.72, 0.85, p);
    this.backdropGroup.visible = backdropFade > 0.01;
    this.backdropGroup.rotation.z = p * 1.4 + t * 0.05;
    this.backdropGroup.children.forEach((m, idx) => {
      m.material.opacity = (idx === 0 ? 0.42 : 0.26) * backdropFade;
    });

    // Hero Lenses (0.0 -> 0.40)
    const lensConverge = smoothstep(0.0, 0.24, p);
    const lensExit = 1 - smoothstep(0.28, 0.44, p);
    this.lensesGroup.visible = lensExit > 0.01;

    if (this.lensesGroup.visible) {
      this.upperLens.position.y = lerp(1.55, 0.15, lensConverge) + Math.sin(t * 0.8) * 0.06;
      this.upperLens.position.z = lerp(-0.4, -0.15, lensConverge);
      this.upperLens.rotation.x = lerp(Math.PI * 0.42, Math.PI * 0.52, lensConverge) + this.mouse.y * 0.1;
      this.upperLens.rotation.z = lerp(0, 0.35, lensConverge);

      this.lowerLens.position.y = lerp(-2.1, -0.18, lensConverge) + Math.cos(t * 0.7) * 0.06;
      this.lowerLens.position.z = lerp(0.7, 0.28, lensConverge);
      this.lowerLens.rotation.x = lerp(-Math.PI * 0.36, -Math.PI * 0.48, lensConverge) - this.mouse.y * 0.08;
      this.lowerLens.rotation.z = lerp(0, -0.25, lensConverge);

      const lensScale = lerp(1, 1.35, smoothstep(0.24, 0.44, p));
      this.lensesGroup.scale.setScalar(lensScale);
      this.upperLens.material.opacity = lensExit;
      this.lowerLens.material.opacity = lensExit;
    }

    // Floating Droplets (0.26 -> 0.62)
    const dropIn = smoothstep(0.24, 0.36, p);
    const dropOut = 1 - smoothstep(0.52, 0.65, p);
    const dropAlpha = dropIn * dropOut;
    this.dropletsGroup.visible = dropAlpha > 0.01;

    if (this.dropletsGroup.visible) {
      const expand = lerp(0.45, 1.25, smoothstep(0.25, 0.6, p));
      this.dropletsGroup.rotation.z = p * 2.2 + t * 0.08;
      this.dropletsGroup.rotation.y = this.mouse.x * 0.15;

      for (const d of this.droplets) {
        d.mesh.position.x = d.basePos.x * expand + Math.cos(t * d.speed + d.phase) * 0.1;
        d.mesh.position.y = d.basePos.y * expand + Math.sin(t * d.speed + d.phase) * 0.12;
        d.mesh.position.z = d.basePos.z + Math.sin(p * Math.PI + d.phase) * 0.5;
        d.mesh.material.opacity = dropAlpha * 0.92;
      }
    }

    // 3D Red Sting Bottle (0.48 -> 1.00)
    const artIn = smoothstep(0.48, 0.60, p);
    const artUpright = smoothstep(0.77, 0.87, p);
    this.artifactGroup.visible = artIn > 0.01;

    if (this.artifactGroup.visible) {
      for (const mat of this.artifactMaterials) {
        mat.opacity = artIn;
      }

      const isNarrow = window.innerWidth <= 768;
      const targetX = isNarrow ? 0 : lerp(0, -1.65, artUpright);
      const targetY = isNarrow ? lerp(0, -0.45, artUpright) : lerp(-0.35 + artIn * 0.35, 0.0, artUpright);
      this.artifactGroup.position.set(targetX, targetY, lerp(-0.4, 0.3, artIn));

      // Smooth 360+ rotation tied to scroll + subtle floating tilt
      const scrollSpin = smoothstep(0.52, 0.98, p) * Math.PI * 2.5;
      this.artifactGroup.rotation.y = scrollSpin + t * 0.32 + this.mouse.x * 0.25;
      this.artifactGroup.rotation.z = lerp(0.32, 0.02, artUpright);
      this.artifactGroup.rotation.x = lerp(0.22, 0.06, artUpright) + this.mouse.y * 0.1;

      const artScale = lerp(0.84, 1.15, artIn) * lerp(1, 0.96, artUpright);
      this.artifactGroup.scale.setScalar(artScale);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * Key Pillars 3D Helix Scene (#pillars3dCanvas)
 */
export class PillarsHelixScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.progress = 0;
    this.targetProgress = 0;
    this.activeIdx = 0;
    this.isVisible = false;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    this.scene = new THREE.Scene();
    this.scene.environment = buildStudioEnvironment(this.renderer);

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    this.camera.position.set(0, 0, 6.2);

    this.scene.add(new THREE.AmbientLight(0xd9f7f5, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 4, 5);
    this.scene.add(key);

    this.accentLight = new THREE.PointLight(0xe61724, 6, 12);
    this.accentLight.position.set(-2.5, 1.5, 3);
    this.scene.add(this.accentLight);

    this.buildHelix();
    this.resize();
  }

  buildHelix() {
    this.helixGroup = new THREE.Group();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff9f7,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.88,
      ior: 1.46,
      thickness: 1.0,
      dispersion: 0.7,
      iridescence: 0.8,
    });

    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xe81c28,
      emissive: 0xe81c28,
      emissiveIntensity: 0.4,
      metalness: 0.4,
      roughness: 0.2,
    });

    const pointsA = [];
    const pointsB = [];
    const steps = 60;
    const height = 3.6;
    const radius = 0.72;
    const turns = 2.0;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * height;
      pointsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      pointsB.push(new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius));
    }

    const curveA = new THREE.CatmullRomCurve3(pointsA);
    const curveB = new THREE.CatmullRomCurve3(pointsB);
    const tubeA = new THREE.Mesh(new THREE.TubeGeometry(curveA, 96, 0.11, 16, false), glassMat);
    const tubeB = new THREE.Mesh(new THREE.TubeGeometry(curveB, 96, 0.11, 16, false), glassMat);
    this.helixGroup.add(tubeA, tubeB);

    const rungMat = new THREE.MeshStandardMaterial({
      color: 0x9cd1ce,
      metalness: 0.85,
      roughness: 0.2,
    });
    const nodeGeo = new THREE.SphereGeometry(0.11, 20, 20);
    for (let i = 4; i < steps; i += 6) {
      const pA = pointsA[i];
      const pB = pointsB[i];
      const mid = pA.clone().add(pB).multiplyScalar(0.5);
      const len = pA.distanceTo(pB);

      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 12), rungMat);
      rung.position.copy(mid);
      rung.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
      this.helixGroup.add(rung);

      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.copy(i % 12 === 4 ? pA : pB);
      this.helixGroup.add(node);
    }

    this.helixGroup.rotation.z = 0.25;
    this.scene.add(this.helixGroup);
  }

  setProgress(p, activeIdx) {
    this.targetProgress = clamp01(p);
    this.activeIdx = activeIdx;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 360;
    const h = parent.clientHeight || 360;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    if (!this.isVisible) return;
    const t = this.clock.getElapsedTime();
    this.progress = lerp(this.progress, this.targetProgress, 0.1);

    const palette = [0x00d4cb, 0x7ef2ed, 0xe81c28, 0xffffff];
    const targetColor = new THREE.Color(palette[this.activeIdx % palette.length]);
    this.accentLight.color.lerp(targetColor, 0.06);

    this.helixGroup.rotation.y = this.progress * Math.PI * 3.2 + t * 0.45;
    this.helixGroup.rotation.x = Math.sin(this.progress * Math.PI) * 0.32;
    this.helixGroup.rotation.z = 0.28 - this.progress * 0.45;

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * How-I-Work Sticky 3D Precision Assembly (#workflow3dCanvas)
 */
export class WorkflowDeviceScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.phase = 0;
    this.smoothPhase = 0;
    this.isVisible = false;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    this.scene = new THREE.Scene();
    this.scene.environment = buildStudioEnvironment(this.renderer);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
    this.camera.position.set(0, -0.05, 6.9);

    this.scene.add(new THREE.AmbientLight(0xc2eae7, 0.75));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(3, 5, 4);
    this.scene.add(key);

    this.buildDevice();
    this.resize();
  }

  buildDevice() {
    this.root = new THREE.Group();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6fcfb,
      roughness: 0.06,
      transmission: 0.9,
      ior: 1.46,
      thickness: 1.2,
      dispersion: 0.65,
      clearcoat: 1.0,
    });

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xdbe6e5,
      metalness: 0.92,
      roughness: 0.18,
    });

    const stingMat = new THREE.MeshStandardMaterial({
      color: 0xe81c28,
      emissive: 0xe81c28,
      emissiveIntensity: 0.35,
      metalness: 0.35,
      roughness: 0.22,
    });

    this.corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), stingMat);
    this.root.add(this.corePrism);

    this.ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 20, 96), glassMat);
    this.ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.035, 16, 80), metalMat);
    this.ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 16, 72), glassMat);

    this.topDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.09, 48), glassMat);
    this.topDisc.position.y = 0.8;
    this.bottomDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.09, 48), metalMat);
    this.bottomDisc.position.y = -0.8;

    this.root.add(this.ringOuter, this.ringMid, this.ringInner, this.topDisc, this.bottomDisc);
    this.scene.add(this.root);
  }

  setPhase(phaseIdx) {
    this.phase = phaseIdx;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 320;
    const h = parent.clientHeight || 320;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    if (!this.isVisible) return;
    const t = this.clock.getElapsedTime();
    this.smoothPhase = lerp(this.smoothPhase, this.phase, 0.08);

    const spread = 0.55 + this.smoothPhase * 0.18;
    this.topDisc.position.y = spread;
    this.bottomDisc.position.y = -spread;

    this.ringOuter.rotation.x = Math.PI * 0.22 + this.smoothPhase * 0.4 + t * 0.22;
    this.ringOuter.rotation.y = t * 0.35;

    this.ringMid.rotation.y = -t * 0.45 + this.smoothPhase * 0.7;
    this.ringMid.rotation.z = Math.PI * 0.3 + this.smoothPhase * 0.35;

    this.ringInner.rotation.x = -t * 0.55;
    this.ringInner.rotation.z = t * 0.3;

    this.corePrism.rotation.y = t * 0.8 + this.smoothPhase * 1.2;
    this.corePrism.rotation.x = Math.sin(t * 0.9) * 0.25;

    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * Footer 3D Refractive Glass Ring Emblem (#footer3dCanvas)
 */
export class FooterEmblemScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isVisible = false;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    this.scene = new THREE.Scene();
    this.scene.environment = buildStudioEnvironment(this.renderer);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
    this.camera.position.set(0, 0, 5.2);

    this.scene.add(new THREE.AmbientLight(0xbbe6e3, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 4);
    this.scene.add(key);

    const torusGeo = new THREE.TorusGeometry(0.95, 0.32, 32, 96);
    const torusMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd6d9,
      roughness: 0.05,
      transmission: 0.92,
      ior: 1.48,
      thickness: 1.4,
      dispersion: 0.85,
      iridescence: 0.75,
      clearcoat: 1.0,
    });
    this.torus = new THREE.Mesh(torusGeo, torusMat);
    this.scene.add(this.torus);

    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 220;
    const h = parent.clientHeight || 220;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    if (!this.isVisible) return;
    const t = this.clock.getElapsedTime();
    this.torus.rotation.x = Math.sin(t * 0.6) * 0.45 + 0.4;
    this.torus.rotation.y = t * 0.48;
    this.renderer.render(this.scene, this.camera);
  }
}
