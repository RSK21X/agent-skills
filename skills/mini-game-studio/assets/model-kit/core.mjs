// WebGL2-compatible procedural modeling helpers. Three.js stays a project dependency.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Rng, hashFbm } from './vendor/rng.mjs';

export { THREE, Rng };
export const SURFACES = Object.freeze({
  painted: { color: 0xe9e6dc, roughness: .46, metalness: .08 },
  plastic: { color: 0xe8ded0, roughness: .55, metalness: 0 },
  enamel: { color: 0xede8d8, roughness: .3, metalness: .12 },
  steel: { color: 0xaab1b7, roughness: .26, metalness: .82 },
  rubber: { color: 0x25292c, roughness: .92, metalness: 0 },
  wood: { color: 0xffffff, roughness: .72, metalness: 0 },
  fabric: { color: 0x356f73, roughness: .9, metalness: 0 },
  tile: { color: 0xc8ded9, roughness: .27, metalness: 0 },
  asphalt: { color: 0x454950, roughness: .96, metalness: 0 },
  glass: { color: 0x9dd6e6, roughness: .12, metalness: .15, transparent: true, opacity: .24, depthWrite: false, side: THREE.DoubleSide },
  glow: { color: 0xffdfaa, emissive: 0xffc078, emissiveIntensity: 1.1, roughness: .6, metalness: 0 },
  water: { color: 0x278ea7, roughness: .2, metalness: .16, transparent: true, opacity: .78, depthWrite: false },
});
const finite = (...n) => n.every(Number.isFinite);
function positive(...n) { if (!finite(...n) || n.some(v => v <= 0)) throw new Error('Expected finite positive dimensions'); }
const xyz = p => p?.isVector3 ? p.clone() : new THREE.Vector3(...p);

export function createArtKit({ seed = 42, segments = 1 } = {}) {
  const rng = new Rng(seed), geometry = new Map(), materials = new Map(), textures = new Set();
  let disposed = false;
  function alive() { if (disposed) throw new Error('Art kit was disposed'); }
  function cached(key, make) {
    alive();
    if (!geometry.has(key)) geometry.set(key, make());
    return geometry.get(key);
  }
  function material(kind = 'painted', overrides = {}) {
    alive();
    if (!SURFACES[kind]) throw new Error('Unknown surface: ' + kind);
    const opts = { ...SURFACES[kind], ...overrides };
    if (kind === 'wood' && !opts.map) opts.map = grainTexture();
    const key = JSON.stringify([kind, ...Object.entries(opts).map(([k,v]) => [k, v?.isTexture ? v.uuid : v?.isColor ? v.getHex() : v]).sort(([k],[l])=>k.localeCompare(l))]);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial(opts));
    return materials.get(key);
  }
  // Tileable texture generated in code, no image/font/API dependency. Keep it low frequency.
  function grainTexture() {
    const key = 'grain';
    const old = [...textures].find(t => t.name === key);
    if (old) return old;
    const n = 128, pixels = new Uint8Array(n*n*4);
    const local = new Rng(seed ^ 91);
    const phase = Array.from({length:5},()=>local.float()*Math.PI*2);
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      const u=x/n*Math.PI*2, v=y/n*Math.PI*2;
      const wave = 6*Math.sin(v*12 + .55*Math.sin(u*2+phase[0])) +
        4*Math.sin(v*25+.7*Math.sin(u+phase[1]))+8*Math.sin(v*4+phase[2]);
      const i=4*(y*n+x);
      pixels.set([Math.round(174+wave),Math.round(124+wave*.75),Math.round(77+wave*.5),255],i);
    }
    const tex = new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
    tex.name=key; tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.magFilter=THREE.LinearFilter;
    tex.minFilter=THREE.LinearMipmapLinearFilter; tex.generateMipmaps=true; tex.needsUpdate=true;
    textures.add(tex); return tex;
  }
  function mesh(g, m, p=[0,0,0], name='') {
    alive(); const o=new THREE.Mesh(g,m); o.position.copy(xyz(p)); o.name=name;
    o.castShadow=true; o.receiveShadow=true;
    if(m.transparent) o.castShadow=false;
    return o;
  }
  function box(w,h,d,m,p=[0,0,0],r=.02,name='') {
    positive(w,h,d);
    r=Math.max(0,Math.min(r,Math.min(w,h,d)*.49));
    const g=cached(['box',w,h,d,r,segments].join('|'),()=>r>1e-5 ? new RoundedBoxGeometry(w,h,d,segments,r) : new THREE.BoxGeometry(w,h,d));
    return mesh(g,m,p,name);
  }
  function cylinder(rt,rb,h,m,p=[0,0,0],n=20,name='') {
    positive(h); if(!finite(rt,rb)||rt<0||rb<0||rt+rb<=0)throw new Error('Invalid cylinder radii');
    return mesh(cached(['cyl',rt,rb,h,n].join('|'),()=>new THREE.CylinderGeometry(rt,rb,h,n)),m,p,name);
  }
  function sphere(r,m,p=[0,0,0],scale=[1,1,1],name='') {
    positive(r,...scale);
    const o=mesh(cached('sphere|'+r,()=>new THREE.SphereGeometry(r,24,16)),m,p,name); o.scale.set(...scale); return o;
  }
  function rod(a,b,r,m,n=12,name='') {
    positive(r); const start=xyz(a), end=xyz(b), axis=end.clone().sub(start);
    positive(axis.length()); const o=cylinder(r,r,axis.length(),m,start.clone().lerp(end,.5),n,name);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()); return o;
  }
  function tube(points,r,m,{ radial=10, segments: steps=Math.max(12, points.length*5),closed=false,name='' }={}) {
    positive(r);
    if(points.length<2)throw new Error('Tube needs two points');
    const coords=points.map(xyz);
    const key=['tube',r,radial,steps,closed,...coords.flatMap(v=>v.toArray())].join('|');
    const g=cached(key,()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coords,closed),steps,r,radial,closed));
    return mesh(g,m,[0,0,0],name);
  }
  // Adapted from Amon hard-surface-kit: closed profile revolves around Y.
  function lathe(profile,m,p=[0,0,0],n=24,name='') {
    if(profile.length<2||profile.some(([r,y])=>r<0||!finite(r,y)))throw new Error('Invalid lathe profile');
    const g=cached('lathe|'+JSON.stringify([profile,n]),()=>new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n));
    return mesh(g,m,p,name);
  }
  // Adapted from Amon hard-surface-kit: bevel thickness is included in requested depth.
  // XY outline is the core profile, so bevel extends outward in XY.
  function profile(points,depth,m,p=[0,0,0],bevel=.015,name='') {
    positive(depth); if(points.length<3)throw new Error('Profile needs three points');
    bevel=Math.max(0,Math.min(bevel,depth*.45));
    const g=cached('profile|'+JSON.stringify([points,depth,bevel]),()=>{
      const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
      s.closePath();
      const q=new THREE.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:6,steps:1});
      q.translate(0,0,-depth/2+bevel); return q;
    });
    return mesh(g,m,p,name);
  }
  function group(name,...children) { const g=new THREE.Group(); g.name=name; if(children.length)g.add(...children); return g; }
  function instances(proto, transforms, name='instances') {
    alive(); if(!transforms.length) return group(name);
    const o=new THREE.InstancedMesh(proto.geometry,proto.material,transforms.length);
    o.name=name; o.castShadow=proto.castShadow; o.receiveShadow=proto.receiveShadow;
    const dummy=new THREE.Object3D();
    transforms.forEach((t,i)=>{
      dummy.position.set(...(t.position??[0,0,0])); dummy.rotation.set(...(t.rotation??[0,0,0]));
      dummy.scale.set(...(t.scale??[1,1,1])); dummy.updateMatrix(); o.setMatrixAt(i,dummy.matrix);
      if(t.color!==undefined) o.setColorAt(i,new THREE.Color(t.color));
    });
    o.instanceMatrix.needsUpdate=true; if(o.instanceColor)o.instanceColor.needsUpdate=true;
    o.computeBoundingSphere(); return o;
  }
  function tileFloor({ width=6,depth=6,tile=.45,gap=.009,colors=[0xc7d5d2,0xc0cdca,0xd4ded9],name='tiledFloor',seed: localSeed=seed }={}) {
    positive(width,depth,tile); if(gap<0||gap>=tile||!colors.length)throw new Error('Invalid floor gap or palette');
    const cols=Math.ceil(width/tile),rows=Math.ceil(depth/tile);
    if(cols*rows>12000)throw new Error('Tile budget exceeded; use texture or split into chunks');
    const dx=width/cols,dz=depth/rows,local=new Rng(localSeed);
    const actualGap=Math.min(gap,dx*.2,dz*.2);
    const proto=box(dx-actualGap,.035,dz-actualGap,material('tile',{color:0xffffff}),[0,0,0],.005);
    const t=[]; for(let z=0;z<rows;z++)for(let x=0;x<cols;x++)t.push({position:[-width/2+dx*(x+.5),-.0175,-depth/2+dz*(z+.5)],color:local.pick(colors)});
    const tiles=instances(proto,t,name+'Tiles'); tiles.castShadow=false;
    return group(name,box(width,.055,depth,material('painted',{color:0x708184,roughness:.92}),[0,-.062,0],0),tiles);
  }
  function rock(radius,m,p=[0,0,0],localSeed=seed,name='rock') {
    positive(radius); const g=cached(['rock',radius,localSeed].join('|'),()=>{
      const geom=new THREE.IcosahedronGeometry(radius,1), a=geom.attributes.position;
      for(let i=0;i<a.count;i++) {
        const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
        const q=1+.16*hashFbm(x*3+y*7+z*11,localSeed);
        a.setXYZ(i,x*q,y*q,z*q);
      }geom.computeVertexNormals(); return geom;
    });
    return mesh(g,m,p,name);
  }
  function dispose() {
    if(disposed)return; disposed=true;
    for(const g of geometry.values())g.dispose(); for(const m of materials.values())m.dispose(); for(const t of textures)t.dispose();
    geometry.clear(); materials.clear(); textures.clear();
  }
  return {rng,material,mesh,box,cylinder,sphere,rod,tube,lathe,profile,group,instances,tileFloor,rock,dispose};
}
