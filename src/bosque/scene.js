import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createProfiler } from './profile.js'
import { batchStaticMeshes } from './batch.js'
import { clearTreePosition } from './clearance.js'

// Original procedural model: terrain, trees, pavilion and construction layers.
export async function createForest(container, { reducedMotion = false } = {}) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }) }
  catch { return null }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = .93
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.setAttribute('aria-hidden', 'true')
  container.append(renderer.domElement)
  const profiler = createProfiler(renderer)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(33, 1, .1, 100)
  camera.position.set(12.5, 9.4, 15.5)
  camera.lookAt(0, 1, 0)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = new RoomEnvironment()
  const envTarget = pmrem.fromScene(environment, .04)
  scene.environment = envTarget.texture
  scene.environmentIntensity = .5
  environment.dispose()
  pmrem.dispose()
  const root = new THREE.Group()
  root.rotation.y = -.24
  scene.add(root)
  const hemi = new THREE.HemisphereLight(0xdde6d7, 0x38352d, 1.45)
  scene.add(hemi)
  const sunlight = new THREE.DirectionalLight(0xffe3be, 2.8)
  sunlight.position.set(-4, 12, 7)
  sunlight.castShadow = true
  sunlight.shadow.mapSize.set(1536, 1536)
  sunlight.shadow.camera.left = -9
  sunlight.shadow.camera.right = 9
  sunlight.shadow.camera.top = 9
  sunlight.shadow.camera.bottom = -9
  sunlight.shadow.normalBias = .035
  sunlight.shadow.bias = -.0002
  scene.add(sunlight)
  const rim = new THREE.DirectionalLight(0xbbcfb2, 1.7)
  rim.position.set(6, 7, -6)
  scene.add(rim)
  const materialCache = new Map()
  const mat = (color, roughness = .8, extra = {}) => {
    const key = JSON.stringify([color, roughness, extra])
    if (!materialCache.has(key)) materialCache.set(key, new THREE.MeshStandardMaterial({ color, roughness, ...extra }))
    return materialCache.get(key)
  }
  const timber = mat(0x9f7954, .8)
  const endGrain = mat(0x8c7255)
  const dark = mat(0x343b35, .65)
  const roofMat = mat(0x303b36, .52, { metalness: .3 })
  const concrete = mat(0xa9a491)
  const warm = mat(0xe7d8b0, .8, { emissive: 0xbc8840, emissiveIntensity: .32 })
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fae9d, metalness: .25, roughness: .13, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false })
  function mesh(geo, material, pos, group = root, shadow = true) {
    const object = new THREE.Mesh(geo, material)
    object.position.set(...pos)
    object.castShadow = shadow
    object.receiveShadow = true
    group.add(object)
    return object
  }
  const unitBox = new THREE.BoxGeometry(1,1,1)
  const box = (w,h,d, material, pos, group = root) => {
    const object = mesh(unitBox, material, pos, group)
    object.scale.set(w,h,d)
    return object
  }
  // A miniature section of landscape, with a visible earth edge.
  const earth = mesh(new THREE.CylinderGeometry(6.6, 6.08, .54, 96), mat(0x565345), [0,-.39,0])
  const soil = mesh(new THREE.CylinderGeometry(6.64,6.6,.1,96), mat(0x73775c), [0,-.07,0])
  const moss = mesh(new THREE.CylinderGeometry(6.60,6.64,.07,96), mat(0x5b684b), [0,.005,0])
  earth.receiveShadow = true
  // Muted concentric earth contour, like an architectural landscape model.
  for (let i=0;i<3;i++) {
    const ring = mesh(new THREE.TorusGeometry(6.15+i*.1,.009,3,96),mat(0x8b8971),[0,-.52+i*.12,0],root,false)
    ring.rotation.x=Math.PI/2
  }
  const house = new THREE.Group(); house.position.set(0,.11,.45); root.add(house)
  const deck = new THREE.Group(); house.add(deck)
  box(6.6,.22,5.0,endGrain,[0,.17,.55],deck)
  for(let i=0;i<47;i++) box(.125,.035,4.96,timber,[-3.2+i*.139,.299,.55],deck)
  // Four foundations and the front steps.
  for(const x of [-2.6,2.6])for(const z of [-1.1,2.4])box(.23,.35,.23,concrete,[x,-.04,z],house)
  for(let i=0;i<3;i++)box(2.0,.09,.32,timber,[.2,.08-i*.07,3.1+i*.3],house)
  const shell = new THREE.Group(); house.add(shell)
  box(5.1,.1,3.1,timber,[0,.4,0],shell)
  const wallLeft = new THREE.Group(); shell.add(wallLeft)
  const wallRight = new THREE.Group(); shell.add(wallRight)
  const wallBack = new THREE.Group(); shell.add(wallBack)
  box(.12,2.15,3.05,endGrain,[-2.5,1.52,0],wallLeft)
  box(.12,2.15,3.05,endGrain,[2.5,1.52,0],wallRight)
  box(5.0,2.15,.12,endGrain,[0,1.52,-1.5],wallBack)
  for(let i=0;i<27;i++) {
    const z=-1.5+i*.115
    box(.055,2.19,.075,timber,[-2.58,1.54,z],wallLeft)
    box(.055,2.19,.075,timber,[2.58,1.54,z],wallRight)
  }
  for(let i=0;i<42;i++)box(.074,2.18,.05,timber,[-2.47+i*.12,1.54,-1.58],wallBack)
  const front = new THREE.Group(); shell.add(front)
  box(4.98,2.12,.02,glass,[0,1.55,1.53],front)
  for(const x of [-2.5,-.83,.83,2.5])box(.055,2.2,.07,dark,[x,1.55,1.56],front)
  for(const y of [.46,2.64])box(5.1,.055,.08,dark,[0,y,1.56],front)
  // A low metal roof and timber cross-beams, matching the editorial pavilion.
  for(const z of [-1.4,0,1.5])box(5.15,.1,.09,timber,[0,2.58,z],shell)
  const roof = new THREE.Group(); house.add(roof)
  box(5.7,.15,3.8,roofMat,[0,2.77,0],roof)
  for(let i=0;i<24;i++)box(.022,.035,3.8,roofMat,[-2.77+i*.24,2.86,0],roof)
  box(1.1,.025,.9,glass,[1.25,2.86,-.5],roof)
  box(.25,.75,.25,dark,[-1.5,3.12,-.9],roof)
  box(.34,.04,.34,dark,[-1.5,3.52,-.9],roof)
  // Interior: the model stays inhabited when its roof is lifted.
  const interior = new THREE.Group(); house.add(interior)
  box(2.0,.32,.75,mat(0xb6b7a0),[-.65,.7,-.45],interior)
  box(2.0,.48,.16,mat(0x9eaa91),[-.65,.99,-.79],interior)
  for(const x of [-1.2,-.5,.2])box(.6,.08,.6,mat(0xcbd0b8),[x,.91,-.36],interior)
  box(1.0,.06,.5,timber,[-.6,.69,.6],interior)
  for(const x of [-.98,-.24])box(.04,.25,.04,dark,[x,.52,.6],interior)
  box(1.1,.74,.55,mat(0xb3a68c),[1.7,.81,-.9],interior)
  box(1.12,.035,.57,mat(0xcfc8b6),[1.7,1.2,-.9],interior)
  box(.7,.06,.7,mat(0x8d927c),[1.55,.91,.6],interior)
  for(const x of [1.3,1.8])box(.04,.5,.04,dark,[x,.62,.6],interior)
  box(.5,.5,.05,mat(0xb4b79c),[1.55,1.15,1.0],interior)
  const ledMat=mat(0xffd39b,.5,{emissive:0xffbb66,emissiveIntensity:1.3})
  box(4.7,.025,.035,ledMat,[0,2.55,1.4],shell)
  const insideLight=new THREE.PointLight(0xffc68b,1.6,5);insideLight.position.set(0,2,1);house.add(insideLight)
  // Deck seating and a tiny potted tree.
  box(.72,.09,.75,mat(0xada78b),[2.2,.65,2.1],deck)
  box(.72,.55,.07,timber,[2.2,.98,2.43],deck)
  for(const x of [1.9,2.5])for(const z of [1.8,2.4])box(.045,.3,.045,dark,[x,.47,z],deck)
  mesh(new THREE.CylinderGeometry(.19,.14,.35,16),mat(0xad8f75),[-2.7,.5,2.0],deck)
  mesh(new THREE.SphereGeometry(.34,9,7),mat(0x697b52),[-2.7,.96,2.0],deck)
  // Deterministic scatter: the same landscape on every visit.
  let seed=4812
  const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
  const trees=[]
  for(let i=0;i<53;i++) {
    const angle=rand()*Math.PI*2, radius=3.5+rand()*2.65
    const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius
    // Keep a clear view of the glazed facade and path.
    if(z>1.0&&x>-4.7&&x<5.6)continue
    if(x>3.3&&z>-.8)continue
    trees.push(clearTreePosition({x,z,height:2.4+rand()*2.7,scale:.65+rand()*.5}))
  }
  const trunkGeo=new THREE.CylinderGeometry(.045,.09,1,7)
  const trunks=new THREE.InstancedMesh(trunkGeo,mat(0x82735a),trees.length)
  const leaves=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9,1),mat(0x657b54,.95,{flatShading:true}),trees.length*5)
  const dummy=new THREE.Object3D(),c=new THREE.Color()
  trees.forEach((t,i)=>{
    dummy.position.set(t.x,t.height*.48,t.z);dummy.scale.set(t.scale,t.height,t.scale);dummy.rotation.set(0,0,0);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix)
    for(let j=0;j<5;j++){
      const y=.95+j*.43
      const r=(1.0-j*.14)*t.scale
      dummy.position.set(t.x,y*t.height/3,t.z);dummy.scale.set(r,t.height*.36,r);dummy.rotation.y=rand()*6.2;dummy.updateMatrix();leaves.setMatrixAt(i*5+j,dummy.matrix)
      c.setHSL(.22+rand()*.04,.12+rand()*.13,.17+rand()*.12);leaves.setColorAt(i*5+j,c)
    }
  })
  trunks.castShadow=true;leaves.castShadow=true;leaves.receiveShadow=true;root.add(trunks,leaves)
  // Ferns and ground cover, as clusters of matte stones and soft green cushions.
  const groundCover=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat(0x7b8962),90)
  for(let i=0;i<90;i++){
    const a=rand()*6.28,r=3.3+rand()*3.1,x=Math.cos(a)*r,z=Math.sin(a)*r
    dummy.position.set(x,.05,z);dummy.scale.set(.1+rand()*.35,.08+rand()*.12,.1+rand()*.35);dummy.rotation.set(0,rand()*6,0);dummy.updateMatrix();groundCover.setMatrixAt(i,dummy.matrix)
    c.setHSL(.19+rand()*.08,.12+rand()*.2,.27+rand()*.15);groundCover.setColorAt(i,c)
  }
  groundCover.receiveShadow=true;root.add(groundCover)
  const stones=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,.08,7),mat(0xa6a38e),11)
  for(let i=0;i<11;i++){
    dummy.position.set(.2+Math.sin(i*.8)*.2,.085,4+i*.19);dummy.scale.set(.33,.4,.14);dummy.rotation.set(0,Math.sin(i)*.2,0);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)
  }
  stones.receiveShadow=true;root.add(stones)
  // Small landscape lights.
  const lightMat=mat(0xf4dfac,.6,{emissive:0xffbf69,emissiveIntensity:.3})
  for(const [x,z] of [[-1,3.7],[1.4,4.9],[-3.4,1.8]]){
    box(.045,.45,.045,dark,[x,.27,z]);box(.09,.04,.09,lightMat,[x,.51,z])
  }
  const shadow=mesh(new THREE.PlaneGeometry(26,26),new THREE.ShadowMaterial({opacity:.16}),[0,-.71,0],scene,false);shadow.rotation.x=-Math.PI/2
  batchStaticMeshes(root)
  let targetRotation=-.24,rotation=-.24,night=0,nightTarget=0,explosion=0,explosionTarget=0,scroll=0,visible=true,paused=false,dragging=false,lastX=0,raf=0,lastFrame=0,needsRender=true,compiled=false,disposed=false
  function schedule() {
    if (!raf && compiled && visible && !paused && !document.hidden && !disposed) raf=requestAnimationFrame(frame)
  }
  function suspend() { if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0 }
  function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(12.5,9.4,15.5);camera.zoom=w/h<1? .85:1;camera.updateProjectionMatrix();needsRender=true;schedule()}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);resize()
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){needsRender=true;schedule()}else suspend()});visibility.observe(container)
  const onVisibility=()=>{if(document.hidden)suspend();else{needsRender=true;schedule()}}
  document.addEventListener('visibilitychange',onVisibility)
  let autoRotation=0,autoEnabled=!reducedMotion,resumeAt=0
  const onDown=e=>{dragging=true;lastX=e.clientX;container.setPointerCapture?.(e.pointerId)}
  const onMove=e=>{if(!dragging)return;targetRotation+=(e.clientX-lastX)*.006;lastX=e.clientX;needsRender=true;schedule()}
  const onUp=()=>{dragging=false;resumeAt=performance.now()+1800}
  container.addEventListener('pointerdown',onDown);container.addEventListener('pointermove',onMove);container.addEventListener('pointerup',onUp);container.addEventListener('pointercancel',onUp)
  const colorDay=new THREE.Color(0xffe3be),colorNight=new THREE.Color(0x9dadd3)
  function frame(time){
    raf=0
    if(!visible||paused||document.hidden||disposed)return
    const delta=lastFrame?Math.min(time-lastFrame,50):1000/60
    lastFrame=time
    // Preserve the previous response time at every display refresh rate.
    const eased=reducedMotion?1:1-Math.pow(1-.065,delta/(1000/30))
    rotation+=(targetRotation-rotation)*eased;night+=(nightTarget-night)*eased;explosion+=(explosionTarget-explosion)*eased
    const settled=Math.abs(targetRotation-rotation)<.0001&&Math.abs(nightTarget-night)<.0001&&Math.abs(explosionTarget-explosion)<.0001
    if(settled){rotation=targetRotation;night=nightTarget;explosion=explosionTarget}
    if(autoEnabled&&!reducedMotion&&!dragging&&time>=resumeAt)autoRotation+=delta*.00009
    root.rotation.y=rotation+autoRotation
    root.position.y=!reducedMotion?Math.sin(time*.0005)*.025-scroll*.25:0
    roof.position.y=explosion*2.4
    wallLeft.position.x=-explosion*1.1;wallRight.position.x=explosion*1.1;wallBack.position.z=-explosion*.8
    sunlight.intensity=2.8-night*2.0;sunlight.color.copy(colorDay).lerp(colorNight,night)
    hemi.intensity=1.45-night*.85;rim.intensity=1.7-night*.5
    insideLight.intensity=1.6+night*5;ledMat.emissiveIntensity=1.3+night*2
    lightMat.emissiveIntensity=.3+night*2.5
    renderer.toneMappingExposure=.93-night*.13
    if(needsRender||!reducedMotion||!settled){
      const renderStart=performance.now()
      renderer.render(scene,camera)
      profiler?.frame(time,performance.now()-renderStart)
      needsRender=false
    }
    if(!reducedMotion||!settled)schedule()
  }
  // Compile material programs in parallel when the browser supports it.
  await renderer.compileAsync(scene,camera)
  compiled=true
  schedule()
  return {
    rotate(){targetRotation+=Math.PI/4;resumeAt=performance.now()+1800;needsRender=true;schedule()},
    setAutoRotate(value){autoEnabled=value;needsRender=true;schedule()},
    setNight(value){nightTarget=value?1:0;needsRender=true;schedule()},
    setExploded(value){explosionTarget=value?1:0;needsRender=true;schedule()},
    setScroll(value){scroll=value;needsRender=true;schedule()},
    setPaused(value){paused=value;if(paused)suspend();else{needsRender=true;schedule()}},
    dispose(){disposed=true;suspend();resizeObserver.disconnect();visibility.disconnect();document.removeEventListener('visibilitychange',onVisibility);container.removeEventListener('pointerdown',onDown);container.removeEventListener('pointermove',onMove);container.removeEventListener('pointerup',onUp);container.removeEventListener('pointercancel',onUp);scene.traverse(object=>{object.geometry?.dispose();if(object.material){const materials=Array.isArray(object.material)?object.material:[object.material];materials.forEach(material=>material.dispose())}});envTarget.dispose();renderer.dispose()}
  }
}
