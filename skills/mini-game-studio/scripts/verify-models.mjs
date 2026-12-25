// Test the copied runtime with the project's actual three dependency, without GPU.
// node verify-models.mjs /absolute/path/to/project/model-kit
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root=process.argv[2];
if(!root)throw Error('Usage: verify-models.mjs /path/to/model-kit');
const K=await import(pathToFileURL(resolve(root,'index.mjs')).href);
const k=K.createArtKit({seed:99});
const names=['storeShelf','displayFridge','trainBench','poolLadder','streetLamp','tree','bumperCar','offroadBike','retroTicketKiosk'];
const checks=[];
for(const name of names){
  const group=K[name](k); assert.equal(group.name,name);
  const bounds=new K.THREE.Box3().setFromObject(group);
  assert.ok(!bounds.isEmpty());assert.ok([...bounds.min.toArray(),...bounds.max.toArray()].every(Number.isFinite));
  let meshes=0,instances=0,triangles=0;
  group.traverse(o=>{if(!o.isMesh)return;meshes++;if(o.isInstancedMesh){instances+=o.count;assert.ok(o.instanceMatrix.array.every(Number.isFinite));}
    for(const a of ['position','normal'])assert.ok(o.geometry.attributes[a]?.array.every(Number.isFinite),name+' invalid '+a);
    const count=o.geometry.index?.count??o.geometry.attributes.position.count;triangles+=count/3*(o.isInstancedMesh?o.count:1);
  });
  assert.ok(meshes>3);
  if(name==='retroTicketKiosk')for(const p of ['archedRoof','ticketLettering','serviceCounter'])assert.ok(group.getObjectByName(p));
  if(name==='displayFridge')assert.ok(group.getObjectByName('doorPivot'));
  if(name==='offroadBike')for(const p of ['frontWheelPivot','rearWheelPivot'])assert.ok(group.getObjectByName(p));
  if(['storeShelf','displayFridge','tree','offroadBike'].includes(name))assert.ok(instances>0);
  checks.push({name,meshes,instances,triangles,dimensions:bounds.getSize(new K.THREE.Vector3()).toArray().map(n=>Number(n.toFixed(3)))});
  group.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
}
const rng1=new K.Rng(6),rng2=new K.Rng(6);for(let i=0;i<32;i++)assert.equal(rng1.u32(),rng2.u32());
const tiles=k.tileFloor({width:4,depth:3,tile:.5});assert.equal(tiles.getObjectByName('tiledFloorTiles').count,48);
tiles.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
k.dispose();assert.throws(()=>k.material('wood'),/disposed/);
console.log(JSON.stringify({result:'pass',threeRevision:K.THREE.REVISION,checks},null,2));
