import {
  Box3, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  OrthographicCamera, Scene, SphereGeometry, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Realistic Human Heart by neshallads, CC BY 4.0. See /heart-credits.txt.
export async function createHeart(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const response = await fetch("/heart.glb", { signal });
  if (!response.ok) throw new Error("Unable to load heart model");
  const model = (await new GLTFLoader().parseAsync(await response.arrayBuffer(), "/")).scene;
  const materials = new Set<MeshStandardMaterial>();
  const bounds = new Box3().setFromObject(model);
  const height = bounds.getSize(new Vector3()).y;
  const center = bounds.getCenter(new Vector3());
  const contraction = { value: 0 };

  model.traverse(node => {
    if (!(node instanceof Mesh)) return;
    const material: MeshStandardMaterial = node.material;
    materials.add(material);
    material.color.setHex(0xe4b7b8);
    material.metalness = 0;
    material.roughness = 1;
    // Weight the contraction toward the ventricles. The vessel ends stay still.
    material.onBeforeCompile = shader => {
      shader.uniforms.contraction = contraction;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = max(roughnessFactor, 0.39);"
      );
      shader.vertexShader = "uniform float contraction;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float beat = contraction * (1.0 - smoothstep(-1.15, 0.52, position.y));
        transformed.xz *= 1.0 - 0.053 * beat;
        transformed.y += 0.085 * beat;
        transformed.x -= 0.022 * beat;`
      );
    };
  });

  // Local anchors on the two cut vessel edges of this specific mesh.
  const tissue = model.getObjectByProperty("isMesh", true);
  if (tissue) {
    const blood = new MeshStandardMaterial({ color: 0x85000a, roughness: .19 });
    materials.add(blood);
    for (const [x,y,z,r] of [[.913,.586,.197,.031], [-.694,1.367,.478,.02]]) {
      const drop = new Mesh(new SphereGeometry(r, 20, 16), blood);
      drop.position.set(x, y, z);
      drop.scale.y = 1.58;
      tissue.add(drop);
    }
  }

  const disposeModel = () => {
    model.traverse(node => { if (node instanceof Mesh) node.geometry.dispose(); });
    for (const material of materials) {
      for (const texture of new Set([material.map, material.normalMap, material.roughnessMap, material.metalnessMap])) {
        texture?.dispose();
        if (typeof ImageBitmap !== "undefined" && texture?.image instanceof ImageBitmap) texture.image.close();
      }
      material.dispose();
    }
  };
  if (signal.aborted) {
    disposeModel();
    signal.throwIfAborted();
  }

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.65, 1.65, 1.65, -1.65, .1, 20);
  camera.position.z = 6;
  const heart = new Group();
  model.position.sub(center);
  heart.add(model);
  heart.scale.setScalar(2.96 / height);
  const key = new DirectionalLight(0xfff6ef, 2.35);
  key.position.set(-3,5,4);
  const rim = new DirectionalLight(0xffbea7, 3.5);
  rim.position.set(3,2,-3);
  const fill = new DirectionalLight(0xffe3e4, 1.18);
  fill.position.set(2, -3, 3);
  scene.add(heart, new HemisphereLight(0xfff7f4, 0xc0aaba, 1.55), key, rim, fill);

  function resize() {
    const size = Math.min(1100, canvas.clientWidth * Math.min(2, window.devicePixelRatio));
    if (size > 0) renderer.setSize(size, size, false);
  }
  resize();
  return {
    resize,
    draw(yaw: number, pitch: number, time: number) {
      const phase = time % 1.06;
      contraction.value = Math.exp(-(((phase - .16) / .075) ** 2)) + .44 * Math.exp(-(((phase - .37) / .085) ** 2));
      heart.rotation.set(pitch, yaw + .022*contraction.value, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      disposeModel();
      renderer.dispose();
    },
  };
}
