import { THREE } from './core.mjs';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const QUALITY = Object.freeze({
  mobile:{dpr:1.5,shadow:1024,shadows:true,maxDrawCalls:160,maxTriangles:180000},
  economy:{dpr:1.15,shadow:512,shadows:false,maxDrawCalls:100,maxTriangles:110000},
  showcase:{dpr:2,shadow:2048,shadows:true,maxDrawCalls:260,maxTriangles:350000},
});
// Style data, not physical measurements. Adjust to the scene's camera, scale and contrast.
export const STYLES=Object.freeze({
  miniature:{background:0xcbd9db,fog:0xcbd9db,sky:0xe6f2ff,ground:0xc2b2a3,key:0xffecd1,keyPower:2.6,fill:.95,exposure:1.05,env:.8},
  dreamcore:{background:0xd2dcd5,fog:0xd2dcd5,sky:0xf6faff,ground:0xb4b3aa,key:0xffe3be,keyPower:2.2,fill:1.3,exposure:1.12,env:.7},
  night:{background:0x182e40,fog:0x182e40,sky:0x9abacb,ground:0x435463,key:0xffd6a5,keyPower:1.25,fill:.38,exposure:.98,env:.48},
  racing:{background:0xa9bfcd,fog:0xa9bfcd,sky:0xe2f1ff,ground:0x84766c,key:0xffead2,keyPower:3,fill:.7,exposure:1,env:.8},
});
export function setupRenderer(renderer,quality='mobile',style='miniature'){
  const q=QUALITY[quality],s=STYLES[style];if(!q||!s)throw new Error('Unknown preset');
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,q.dpr));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=s.exposure;
  renderer.shadowMap.enabled=q.shadows;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  return q;
}
// Call once per scene. Returns cleanup. Preserve existing background/environment if requested.
export function addLighting(renderer,scene,{style='miniature',quality='mobile',radius=6,environment=true,background=true,fog=true}={}){
  const q=QUALITY[quality],s=STYLES[style];if(!q||!s)throw new Error('Unknown preset');
  const previous={background:scene.background,fog:scene.fog,environment:scene.environment,environmentIntensity:scene.environmentIntensity};
  const rig=new THREE.Group();rig.name='modelKitLightRig';
  rig.add(new THREE.HemisphereLight(s.sky,s.ground,s.fill));
  const key=new THREE.DirectionalLight(s.key,s.keyPower);key.position.set(-radius*.7,radius*1.25,radius*.8);
  key.castShadow=q.shadows;key.shadow.mapSize.set(q.shadow,q.shadow);
  Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});
  key.shadow.normalBias=.028;key.shadow.bias=-.0002; key.target.position.set(0,0,0);
  const rim=new THREE.DirectionalLight(0xb9dff5,style==='night'?.35:.75);rim.position.set(radius*.9,radius*.75,-radius);
  rig.add(key,key.target,rim);scene.add(rig);
  if(background)scene.background=new THREE.Color(s.background);
  if(fog)scene.fog=new THREE.Fog(s.fog,radius*3,radius*6);
  let target;
  if(environment&&renderer){
    const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();
    target=pmrem.fromScene(room,.04);room.dispose();pmrem.dispose();
    scene.environment=target.texture;scene.environmentIntensity=s.env;
  }
  return {rig,key,dispose(){
    scene.remove(rig); key.shadow.map?.dispose(); key.shadow.mapPass?.dispose();
    if(target&&scene.environment===target.texture){scene.environment=previous.environment;scene.environmentIntensity=previous.environmentIntensity;}
    if(background)scene.background=previous.background;
    if(fog)scene.fog=previous.fog;
    target?.dispose();
  }};
}
export function frameCamera(camera,object,{azimuth=34,elevation=18,margin=1.25}={}){
  object.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(object);
  if(box.isEmpty())throw new Error('Cannot frame empty object');
  const center=box.getCenter(new THREE.Vector3()),r=box.getBoundingSphere(new THREE.Sphere()).radius;
  const az=THREE.MathUtils.degToRad(azimuth),el=THREE.MathUtils.degToRad(elevation);
  const axis=new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  if(camera.isPerspectiveCamera){
    const v=THREE.MathUtils.degToRad(camera.fov*.5),h=Math.atan(Math.tan(v)*camera.aspect);
    camera.position.copy(center).addScaledVector(axis,r*margin/Math.sin(Math.min(v,h)));
  }else if(camera.isOrthographicCamera){
    const aspect=(camera.right-camera.left)/(camera.top-camera.bottom),half=r*margin/Math.min(1,aspect);
    Object.assign(camera,{top:half,bottom:-half,left:-half*aspect,right:half*aspect});camera.position.copy(center).addScaledVector(axis,r*4+1);
  }else throw new Error('Camera must be perspective or orthographic');
  camera.lookAt(center);camera.updateProjectionMatrix();return center;
}
export function inspect(renderer,quality='mobile'){
  const info=renderer.info, q=QUALITY[quality];
  const result={calls:info.render.calls,triangles:info.render.triangles,geometries:info.memory.geometries,textures:info.memory.textures};
  return {...result,withinDrawBudget:result.calls<=q.maxDrawCalls,withinTriangleBudget:result.triangles<=q.maxTriangles};
}
