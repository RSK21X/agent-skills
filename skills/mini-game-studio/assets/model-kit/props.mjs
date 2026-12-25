// Parametric props. Origin at floor-level center; +Y up, +Z front; dimensions in metres.
import { THREE, Rng } from './core.mjs';

export function storeShelf(k,{width=1.6,height=1.9,depth=.48,seed=12,accent=0xd5a44f}={}) {
  const g=k.group('storeShelf'), frame=k.material('painted',{color:0x475b5b}), board=k.material('enamel',{color:0xf1e6d2});
  const lip=k.material('painted',{color:accent}), label=k.material('plastic',{color:0xfaf4df});
  const w=width,h=height,d=depth;
  g.add(k.box(w,h-.12,.045,board,[0,h/2,-d/2+.025],.014,'backPanel'));
  for(const x of [-w/2+.035,w/2-.035]){
    g.add(k.box(.065,h,.065,frame,[x,h/2,-d/2+.07],.008),k.box(.065,.11,d+.055,frame,[x,.055,0],.012));
  }
  const rng=new Rng(seed);
  const pkg=k.box(.11,.19,.105,k.material('plastic',{color:0xffffff}),[0,0,0],.006);
  const can=k.cylinder(.044,.044,.15,k.material('enamel',{color:0xffffff}),[0,0,0],16);
  const cap=k.cylinder(.043,.043,.012,k.material('steel'),[0,0,0],16);
  const boxes=[],cans=[],caps=[], tags=[];
  const colors=[0xd9965f,0x98b9b0,0xd8c474,0xe9d6a9,0xb77b78,0x7196a8];
  for(let row=0;row<5;row++){
    const y=.17+row*(h-.48)/4;
    g.add(k.box(w,.045,d,board,[0,y,0],.012,'shelf'+row),k.box(w,.065,.025,lip,[0,y+.01,d/2],.004));
    const count=Math.max(3,Math.floor((w-.13)/.14));
    for(let col=0;col<count;col++){
      const x=(col-(count-1)/2)*((w-.16)/count), color=colors[(row+Math.floor(col/3))%colors.length];
      if(row%2===0){
        const sy=rng.range(.68,1.02), yaw=rng.range(-.035,.035);
        boxes.push({position:[x,y+.026+.095*sy,d*.21],scale:[rng.range(.85,1.05),sy,1],rotation:[0,yaw,0],color});
        tags.push({position:[x,y+.026+.095*sy,d*.21+.055],scale:[.85,sy*.43,1]});
      } else {
        cans.push({position:[x,y+.101,d*.23],color}); caps.push({position:[x,y+.181,d*.23]});
      }
    }
  }
  g.add(k.instances(pkg,boxes,'boxedProducts'),k.instances(can,cans,'cannedProducts'),k.instances(cap,caps,'canLids'),
    k.instances(k.box(.075,.13,.002,label,[0,0,0],0),tags,'productLabels'));
  g.add(k.box(w,.11,d,frame,[0,h-.055,0],.018,'topCap'),k.box(w*.84,.045,.02,lip,[0,h-.05,d/2+.012],.006));
  return g;
}

export function displayFridge(k,{width=1.15,height=2.08,depth=.65,accent=0x85b9b6,seed=22}={}) {
  const g=k.group('displayFridge'), w=width,h=height,d=depth;
  const caseM=k.material('enamel',{color:0xf1eee0}), dark=k.material('painted',{color:0x3d5053});
  const steel=k.material('steel'), seal=k.material('rubber'), glow=k.material('glow',{color:0xf3ffff,emissive:0xc8edff,emissiveIntensity:.8});
  for(const x of [-w/2+.055,w/2-.055])g.add(k.box(.11,h-.2,d,caseM,[x,(h-.2)/2+.12,0],.022));
  g.add(k.box(w,h-.2,.07,caseM,[0,(h-.2)/2+.12,-d/2+.035],.02),k.box(w,.17,d,dark,[0,.085,0],.025),k.box(w,.20,d,caseM,[0,h-.10,0],.035));
  g.add(k.box(w-.15,.09,.04,k.material('painted',{color:accent}),[0,h-.1,d/2+.001],.008));
  const vents=Array.from({length:14},(_,i)=>({position:[(i-6.5)*(w-.2)/14,.09,d/2+.007]}));
  g.add(k.instances(k.box(.045,.032,.016,seal,[0,0,0],.003),vents,'compressorVents'));
  const rng=new Rng(seed), bottles=[],caps=[];
  const body=k.lathe([[0,0],[.048,0],[.05,.02],[.05,.15],[.043,.185],[.023,.21],[.023,.25],[0,.25]],k.material('plastic',{color:0xffffff}),[0,0,0],16);
  const cap=k.cylinder(.024,.024,.02,k.material('enamel',{color:0xf7f2dd}));
  for(let row=0;row<5;row++){
    const y=.25+row*(h-.59)/5;
    g.add(k.box(w-.23,.035,d-.12,caseM,[0,y,0],.008),k.box(w-.22,.045,.021,steel,[0,y,d/2-.065],.004));
    for(let i=0;i<Math.max(4,Math.floor((w-.24)/.12));i++){
      const n=Math.max(4,Math.floor((w-.24)/.12)),x=(i-(n-1)/2)*((w-.23)/n),color=[0x95bca1,0xcfaf70,0xbd736a,0xabc6da][(row+Math.floor(i/2))%4];
      bottles.push({position:[x,y+.022,.09+rng.range(-.02,.02)],color});
      caps.push({position:[x,y+.28,.09+bottles.at(-1).position[2]-.09]});
    }
  }
  g.add(k.instances(body,bottles,'bottles'),k.instances(cap,caps,'bottleCaps'));
  for(const x of [-w/2+.13,w/2-.13])g.add(k.box(.027,h-.51,.02,glow,[x,h/2+.035,d/2-.08],.004,'interiorLight'));
  const door=k.group('doorPivot'); door.position.set(-w/2+.06,.16,d/2+.005);
  const dw=w-.12,dh=h-.38;
  for(const x of [0,dw])door.add(k.box(.045,dh,.045,dark,[x,dh/2,0],.008));
  for(const y of [.02,dh-.02])door.add(k.box(dw,.045,.045,dark,[dw/2,y,0],.008));
  door.add(k.box(dw-.052,dh-.055,.012,k.material('glass'),[dw/2,dh/2,0],.004,'doorGlass'));
  door.add(k.rod([dw-.07,dh*.37,.05],[dw-.07,dh*.66,.05],.022,steel,12,'doorHandle'));
  for(const y of [dh*.37,dh*.66])door.add(k.rod([dw-.07,y,0],[dw-.07,y,.05],.015,steel));
  g.add(door); return g;
}

export function trainBench(k,{width=1.32,color=0x477e7a}={}) {
  const g=k.group('trainBench'), w=width, steel=k.material('steel'), frame=k.material('painted',{color:0x526262}),cloth=k.material('fabric',{color}),trim=k.material('fabric',{color:0x9abbb0});
  g.add(k.box(w,.09,.51,frame,[0,.43,0],.025),k.box(w,.14,.54,cloth,[0,.545,.015],.055,'seatCushion'));
  for(const x of [-w*.34,w*.34])g.add(k.rod([x,.04,-.15],[x,.43,-.15],.032,steel),k.rod([x,.04,.19],[x,.43,.19],.032,steel),k.rod([x,.12,-.16],[x,.12,.19],.023,frame));
  const back=k.group('backrest');back.position.set(0,.58,-.25);back.rotation.x=-.12;
  back.add(k.box(w,.61,.13,cloth,[0,.29,0],.055),k.box(w-.09,.045,.015,trim,[0,.48,.073],.008));
  g.add(back);
  for(const x of [-w/2+.055,w/2-.055]){
    g.add(k.tube([[x,.46,.21],[x,.69,.20],[x,.76,.08],[x,.76,-.18]],.026,steel,{name:'armrest'}));
    g.add(k.box(.075,.05,.27,frame,[x,.77,-.04],.02));
  }
  return g;
}

export function poolLadder(k,{width=.58,height=1.25,depth=.85}={}) {
  const g=k.group('poolLadder'), steel=k.material('steel',{roughness:.21}),rubber=k.material('rubber');
  for(const x of [-width/2,width/2]){
    g.add(k.tube([[x,0,-depth*.38],[x,height*.68,-depth*.37],[x,height*.95,-depth*.11],[x,height*.9,depth*.15],[x,height*.5,depth*.35],[x,height*.33,depth*.35]],.034,steel,{segments:32,radial:12,name:'handrail'}));
    g.add(k.cylinder(.062,.062,.02,steel,[x,height*.32,depth*.35]),k.cylinder(.052,.052,.04,rubber,[x,.02,-depth*.38]));
  }
  for(let i=0;i<3;i++){
    const y=.2+i*.23,z=-depth*.38;
    g.add(k.box(width,.035,.15,steel,[0,y,z],.014,'step'+i));
    g.add(k.box(width-.1,.007,.09,rubber,[0,y+.02,z],.004));
  }
  return g;
}

export function streetLamp(k,{height=3.2,color=0x3e5759,warm=0xffcf8a}={}) {
  const g=k.group('streetLamp'), steel=k.material('painted',{color}), glow=k.material('glow',{color:warm,emissive:warm,emissiveIntensity:1.2});
  g.add(k.lathe([[0,0],[.155,0],[.155,.065],[.09,.085],[.065,.18],[.045,height-.34],[.045,height-.29],[0,height-.29]],steel,[0,0,0]));
  g.add(k.tube([[0,height-.36,0],[0,height-.10,0],[0,height,.20],[0,height-.06,.49]],.038,steel));
  g.add(k.lathe([[0,0],[.20,0],[.21,.04],[.16,.095],[.055,.15],[0,.15]],steel,[0,height-.13,.49],24,'lampHousing'));
  g.add(k.sphere(.16,glow,[0,height-.135,.49],[1,.22,1],'lampDiffuser'));
  return g;
}

export function tree(k,{height=2.5,seed=4,leafColor=0x6c9d78}={}) {
  const rng=new Rng(seed),g=k.group('tree'),wood=k.material('painted',{color:0x8b6650,roughness:.88}),leaf=k.material('fabric',{color:0xffffff});
  g.add(k.cylinder(.075,.19,height*.64,wood,[0,height*.32,0],10,'trunk'));
  const foliage=[];
  for(let i=0;i<10;i++){
    const a=i*2.399963,rad=rng.range(.1,.65)*height*.5,y=height*rng.range(.52,.86);
    const pos=[Math.cos(a)*rad,y,Math.sin(a)*rad];
    if(i<4)g.add(k.rod([0,height*.42,0],[pos[0],y-.15,pos[2]],.045,wood,8));
    const c=new THREE.Color(leafColor).multiplyScalar(rng.range(.76,1.12));
    foliage.push({position:pos,scale:[rng.range(.8,1.2),rng.range(.8,1.2),rng.range(.8,1.2)],color:c});
  }
  g.add(k.instances(k.rock(height*.26,leaf,[0,0,0],seed),foliage,'canopy'));
  return g;
}

export function bumperCar(k,{color=0xce7767}={}) {
  const g=k.group('bumperCar'),rubber=k.material('rubber'),paint=k.material('enamel',{color}),trim=k.material('steel'),seat=k.material('fabric',{color:0x344d59});
  g.add(k.sphere(.63,rubber,[0,.19,0],[1,.26,1.4],'bumper'));
  g.add(k.sphere(.55,paint,[0,.30,0],[1,.42,1.45],'body'));
  g.add(k.box(.62,.14,.5,seat,[0,.57,-.14],.06),k.box(.62,.31,.14,seat,[0,.74,-.35],.05,'backrest'));
  g.add(k.rod([0,.42,.27],[0,.78,.22],.035,trim));
  const wheel=k.lathe([[.13,-.02],[.16,-.02],[.16,.02],[.13,.02],[.13,-.02]],rubber,[0,.79,.22],24,'steeringWheel');
  wheel.rotation.x=.35;g.add(wheel,k.rod([-.13,.79,.22],[.13,.79,.22],.017,trim));
  for(const x of [-.35,.35])g.add(k.sphere(.09,k.material('glow',{color:0xffefd0,emissive:0xffcf88,emissiveIntensity:.6}),[x,.42,.54],[1,.7,.55]));
  g.add(k.rod([0,.35,-.61],[0,2.0,-.65],.023,trim,12,'powerPole'));
  return g;
}

export function offroadBike(k,{color=0xd98153}={}) {
  const g=k.group('offroadBike'), rubber=k.material('rubber'),metal=k.material('steel'),dark=k.material('painted',{color:0x36434b}), body=k.material('enamel',{color}),seat=k.material('rubber',{color:0x343b42});
  const r=.37, wheelZ=[-.73,.73];
  for(let j=0;j<2;j++){
    const wg=k.group(j?'frontWheelPivot':'rearWheelPivot');wg.position.set(0,r,wheelZ[j]);
    const tire=k.lathe([[.245,-.10],[.31,-.12],[.365,-.085],[.38,-.035],[.38,.035],[.365,.085],[.31,.12],[.245,.10],[.245,-.10]],rubber,[0,0,0],32);
    tire.rotation.z=Math.PI/2;wg.add(tire);
    const rim=k.lathe([[.18,-.07],[.25,-.07],[.25,.07],[.18,.07],[.18,-.07]],metal,[0,0,0],28);
    rim.rotation.z=Math.PI/2;wg.add(rim);
    const hub=k.cylinder(.075,.075,.19,metal);hub.rotation.z=Math.PI/2;wg.add(hub);
    for(let s=0;s<10;s++){
      const a=s/10*Math.PI*2;wg.add(k.rod([-.045,0,0],[0,Math.cos(a)*.23,Math.sin(a)*.23],.009,metal,6));
    }
    const bumps=[];for(let t=0;t<22;t++){const a=t/22*Math.PI*2;for(const x of [-.062,.062])bumps.push({position:[x,Math.cos(a)*.38,Math.sin(a)*.38],rotation:[a,0,0]});}
    wg.add(k.instances(k.box(.085,.025,.065,rubber,[0,0,0],.004),bumps,'treadBlocks'));g.add(wg);
  }
  const bottom=[0,.47,-.12],head=[0,.99,.39],rear=[0,.85,-.42];
  g.add(k.rod(bottom,head,.036,dark),k.rod(head,rear,.045,dark),k.rod(rear,bottom,.035,dark));
  for(const x of [-.10,.10]){
    g.add(k.rod([x,.47,-.12],[x,r,-.73],.034,metal,12,'swingarm'));
    g.add(k.rod([x,r,.73],[x,1.12,.42],.038,metal,12,'frontFork'));
    g.add(k.rod([x,.63,.64],[x,1.03,.47],.047,dark));
  }
  g.add(k.box(.22,.32,.29,metal,[0,.60,-.07],.035,'engineBlock'));
  for(let i=0;i<6;i++)g.add(k.box(.275,.022,.28,dark,[0,.48+i*.044,-.07],.004));
  g.add(k.profile([[-.28,0],[-.17,.24],[.14,.22],[.3,.03],[.15,-.04]],.27,body,[0,.9,.04],.022,'fuelTank').rotateY(Math.PI/2));
  g.add(k.box(.25,.095,.63,seat,[0,.99,-.30],.035,'seat'));
  const rearFender=k.profile([[-.36,0],[.36,0],[.27,.06],[-.34,.095]],.22,body,[0,.81,-.66],.012,'rearFender');rearFender.rotateY(Math.PI/2);g.add(rearFender);
  const frontFender=k.profile([[-.34,-.04],[-.09,.06],[.17,.025],[.35,-.06],[.31,-.10],[-.20,-.02]],.22,body,[0,.82,.70],.012,'frontFender');frontFender.rotateY(Math.PI/2);g.add(frontFender);
  g.add(k.tube([[-.33,1.13,.44],[-.15,1.19,.42],[0,1.12,.40],[.15,1.19,.42],[.33,1.13,.44]],.019,metal,{name:'handlebar'}));
  for(const s of [-1,1])g.add(k.rod([s*.32,1.13,.44],[s*.44,1.10,.44],.028,seat));
  g.add(k.tube([[.13,.59,.10],[.17,.55,-.1],[.18,.67,-.44],[.18,.80,-.75]],.033,metal),k.rod([.18,.80,-.75],[.18,.80,-.93],.05,metal,12,'exhaust'));
  g.add(k.box(.20,.18,.055,k.material('plastic',{color:0xefe8d4}),[0,1.05,.53],.02,'numberPlate'));
  return g;
}
// Retro dreamcore park ticket kiosk. Meter units; +Z is front.
// Return the model only; no renderer changes or gameplay state.
export function retroTicketKiosk(k) {
  const g=k.group('retroTicketKiosk');
  const cream=k.material('painted',{color:0xeadcc0,roughness:.74});
  const mint=k.material('painted',{color:0x91b6a3});
  const coral=k.material('enamel',{color:0xcb8276});
  const shade=k.material('painted',{color:0x3c625d});
  const wood=k.material('wood',{color:0xa77751});
  const glass=k.material('glass',{color:0xadccc8,opacity:.35});
  const dark=k.material('plastic',{color:0x354e4d,roughness:.63});
  const light=k.material('enamel',{color:0xf8e7bd});
  const b=(name,w,h,d,mat,pos,r=.025)=>k.box(w,h,d,mat,pos,r,name);
  g.add(b('plinth',1.9,.14,1.52,shade,[0,.07,0],.045),
        b('rearWall',1.68,2.1,.09,cream,[0,1.19,-.62]),
        b('frontLowerPanel',1.68,.85,.09,mint,[0,.565,.62]),
        b('leftLowerWall',.09,.85,1.15,mint,[-.795,.565,0]),
        b('rightLowerWall',.09,.85,1.15,mint,[.795,.565,0]),
        b('serviceCounter',1.52,.09,.4,wood,[0,1.025,.61],.032),
        b('frontHeader',1.68,.24,.09,cream,[0,2.12,.62]),
        b('frontWindowLeft',.19,.99,.09,cream,[-.745,1.505,.62]),
        b('frontWindowRight',.19,.99,.09,cream,[.745,1.505,.62]),
        b('frontGlass',1.28,.66,.018,glass,[0,1.66,.616],.006),
        b('windowSill',1.31,.055,.08,shade,[0,1.32,.64],.012),
        b('serviceFrame',1.31,.05,.08,shade,[0,1.99,.64],.012));
  for(const x of [-.79,.79]){
    for(const z of [-.6,.6])
      g.add(b('cornerPilaster',.14,2.17,.14,cream,[x,1.225,z],.025));
    g.add(b('sideHeader',.09,.26,1.15,cream,[x,2.1,0]),
          b('sideGlass',.02,.82,1.11,glass,[x,1.58,0],.007),
          b('sideMullion',.06,.88,.05,cream,[x,1.54,0],.008),
          b('sideWindowSill',.15,.055,1.18,shade,[x,1.12,0],.013));
  }
  const seamTransforms=[];
  for(let i=0;i<8;i++)seamTransforms.push({position:[-.65+i*.185,.563,.671]});
  g.add(k.instances(b('panelGroove',.018,.70,.012,shade,[0,0,0],.003),seamTransforms,'panelGrooves'));
  // Swept arched roof silhouette, plus soft-edged eaves.
  const shape=[[-.99,0],[-.99,.09],[-.83,.18],[-.52,.29],[0,.34],[.52,.29],[.83,.18],[.99,.09],[.99,0]];
  g.add(k.profile(shape,1.68,coral,[0,2.27,0],.025,'archedRoof'),
       b('roofCornice',2.07,.09,1.70,cream,[0,2.27,0],.025),
       b('signFrame',1.41,.24,.12,shade,[0,2.25,.892],.033),
       b('ticketSign',1.34,.174,.035,light,[0,2.25,.961],.02));
  // Small original, code-only bitmap lettering; one instanced draw call for all strokes.
  const glyphs={T:['111','010','010','010','010'],I:['111','010','010','010','111'],C:['111','100','100','100','111'],K:['101','110','100','110','101'],E:['111','100','110','100','111'],S:['111','100','111','001','111']};
  const chars='TICKETS', pixels=[],px=.028, advance=.122;
  [...chars].forEach((c,i)=>glyphs[c].forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(pixel==='1')pixels.push({position:[(i-(chars.length-1)/2)*advance+(x-1)*px,2.25+(2-y)*px,.987]});
  })));
  g.add(k.instances(b('letterPixel',.026,.026,.013,dark,[0,0,0],.002),pixels,'ticketLettering'));
  // A warm fixture under the overhang and a two-part retro ticket tray.
  g.add(b('lampHousing',.56,.07,.11,shade,[0,2.05,.69],.015),
        b('lampDiffuser',.49,.028,.10,k.material('glow',{color:0xffe4ad,emissiveIntensity:.45}),[0,2.002,.69],.01),
        b('ticketTray',.36,.055,.23,shade,[.35,1.096,.62],.02),
        b('ticketSlot',.25,.012,.025,dark,[.35,1.128,.64],.004),
        b('priceBoard',.35,.38,.025,cream,[-.54,1.61,.67],.024));
  for(let i=0;i<3;i++)g.add(b('priceRule'+i,.24-i*.025,.015,.008,shade,[-.54,1.72-i*.07,.688],.002));
  return g;
}
