(function (root) {
  const Outfit = typeof module === 'object' && module.exports ? require('../../shared/outfit-code.js') : root.OutfitCode;
  'use strict';
  const playerScale = 0.84;
  const defaults = Object.freeze({
    yun: Object.freeze({look:'03001',suit:'81bdddfff3db00'}),
    park: Object.freeze({look:'03231',suit:'b1d65afff3db01'})
  });
  const skin = ['#ffe0c3','#fff0d9','#d99b73','#9b6649'];
  const hairColors = [0x51332e,0x925d3d,0xe5b461,0x30272e];
  const hairSheens = [0x6e4a43,0xb07854,0xf5cf86,0x4c404b];
  const tops = ['81bddd','f487a0','f8cf69','b1d65a'];
  const hairNames = ['가르마','둥근 단발','낮은 양갈래','동글 올림머리'];
  const hairColorNames = ['초코','밤색','금발','검정'];
  const shirtNames = ['하늘색','분홍색','노란색','연두색'];
  const patternNames = Outfit.patternNames;
  const cutNames = Outfit.cutNames;
  // One painter for every suit texture (꾸익씨 and the animal friends share it).
  function paintSuit(g,code){
    const pattern=+code[12];
    g.fillStyle='#'+code.slice(0,6);g.fillRect(0,0,512,256);g.fillStyle='#'+code.slice(6,12);
    if(pattern===1)for(let i=0;i<8;i++)g.fillRect(0,i*32,512,12);
    if(pattern===2)for(let i=0;i<8;i++)for(let j=0;j<12;j++){g.beginPath();g.arc((j+(i%2)*.5)*512/12,16+i*32,8,0,Math.PI*2);g.fill();}
    if(pattern===3){g.globalAlpha=.5;for(let i=0;i<16;i++){g.fillRect(0,i*16,512,8);g.fillRect(i*32,0,16,256)}g.globalAlpha=1}
    if(pattern===4){g.font='bold 32px Arial';g.textAlign='center';for(let i=0;i<6;i++)for(let j=0;j<10;j++)g.fillText('♥',(j+(i%2)*.5)*51.2,32+i*42)}
    if(pattern===5){for(let i=0;i<32;i++)g.fillRect(i*16+6,0,3,256);g.globalAlpha=.35;for(let i=0;i<32;i++)g.fillRect(i*16+13,0,1,256);g.globalAlpha=1}
    // Subtle tailored hem band and stitch highlight for miniature garment polish.
    g.globalAlpha=.16;g.fillStyle='#2a1d17';g.fillRect(0,224,512,10);
    g.globalAlpha=.22;g.fillStyle='#fff9ef';g.fillRect(0,220,512,4);g.globalAlpha=1;
  }
  function createKkuikWardrobe(T, rig, profile, makeCanvas=()=>document.createElement('canvas')) {
    const park = profile === 'park';
    if (!defaults[profile]) throw new TypeError('Unknown profile');
    const {head,body,coat}=rig;
    // Keep the original actor joints; only conceal its previous head meshes.
    for (const child of head.children) child.visible=false;
    const model=new T.Group();model.name='kkuik-head';head.add(model);
    const faceMat=new T.MeshStandardMaterial({roughness:.9});
    const skinMat=new T.MeshStandardMaterial({roughness:.9});
    const hairMat=new T.MeshStandardMaterial({roughness:.88});
    const hairSheenMat=new T.MeshStandardMaterial({roughness:.68});
    const ribbonMat=new T.MeshStandardMaterial({color:park?0xf28ea8:0x8ec5d6,roughness:.85});
    const inkMat=new T.MeshBasicMaterial({color:0x2a202b,side:T.BackSide});
    const sphereGeo=new T.SphereGeometry(1,24,18);
    function addInk(m,f=1.035,name){
      const edge=new T.Mesh(m.geometry,inkMat);
      edge.scale.setScalar(f);
      if(name)edge.name=name;
      m.add(edge);
      return edge;
    }
    function part(parent,material,x,y,z,w,h,d,outlineScale=0) {
      const m=new T.Mesh(sphereGeo,material);
      m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);
      if(outlineScale)addInk(m,outlineScale);
      return m;
    }
    const geometry=new T.SphereGeometry(1,48,36), positions=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const a=x*(1+.21*Math.max(0,-y)**2),b=Math.sign(y)*Math.abs(y)**.91;
      uv.setXY(i,.5+.45*a,.5+.45*b);
      positions.setXYZ(i,.81*a,.69*b,.67*z);
    }
    const front=[],back=[],index=geometry.index.array;
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=[index[i],index[i+1],index[i+2]];
      (positions.getZ(a)+positions.getZ(b)+positions.getZ(c)>0?front:back).push(a,b,c);
    }
    geometry.setIndex(front.concat(back));geometry.addGroup(0,front.length,0);geometry.addGroup(front.length,back.length,1);geometry.computeVertexNormals();
    const face=new T.Mesh(geometry,[faceMat,skinMat]);face.name='kkuik-face';model.add(face);
    addInk(face,1.032,'kkuik-outline');
    for(const side of [-1,1])part(model,skinMat,side*.76,-.04,.04,.16,.19,.14,1.08);
    // A single shared hair material and four sculpted silhouettes (designed to look great from behind in VIEW-01 too).
    const hairs=hairNames.map((name,i)=>{
      const group=new T.Group();group.name='hair-'+i;model.add(group);
      part(group,hairMat,0,.29,-.14,.89,.62,.73,1.032);
      // Soft curved top highlight band so dark hair has readable volume from above/behind.
      const sheen=part(group,hairSheenMat,0,.64,-.11,.56,.15,.44);sheen.rotation.x=-.22;
      const tuft=(x,y,z,w,h,d,angle=0,ink=0)=>{const p=part(group,hairMat,x,y,z,w,h,d,ink);p.rotation.z=angle;return p};
      if(i===0){
        tuft(-.43,.44,.40,.47,.26,.30,.53);
        tuft(.29,.45,.43,.59,.28,.31,-.38);
        tuft(0,-.04,-.39,.83,.52,.44,0,1.035);
        // Neat nape layers + playful crown tuft visible from behind.
        tuft(-.28,-.30,-.48,.24,.22,.20,.25);
        tuft(.26,-.30,-.48,.24,.22,.20,-.25);
        tuft(.08,.85,-.08,.18,.15,.16,-.35);
      }else{
        for(let j=-2;j<=2;j++)tuft(j*.262,.42+.025*j*j,.54-.048*j*j,.195,.275,.175,j*.12);
        if(i===1){
          for(const side of [-1,1])tuft(side*.67,-.12,-.09,.24,.48,.37,side*-.10,1.04);
          tuft(0,-.14,-.44,.78,.48,.36,0,1.035);
        }else if(i===2){
          tuft(0,-.08,-.42,.79,.50,.38,0,1.035);
          for(const side of [-1,1]){
            tuft(side*.64,-.38,-.40,.27,.42,.26,side*.32,1.05);
            part(group,ribbonMat,side*.64,-.22,-.25,.19,.075,.19,1.07);
          }
        }else{
          tuft(0,.85,-.26,.33,.31,.32,0,1.05);
          part(group,ribbonMat,0,.70,-.20,.27,.075,.27,1.07);
          tuft(0,-.08,-.43,.78,.53,.36,0,1.035);
        }
      }
      return group;
    });
    const collarMat=new T.MeshStandardMaterial({color:0xfff7e6,roughness:.92});
    const collar=new T.Mesh(new T.TorusGeometry(.36,.065,10,24),collarMat);
    collar.rotation.x=Math.PI/2;collar.position.set(0,.84,.02);collar.name='wardrobe-collar';body.add(collar);
    const skirt=new T.Mesh(new T.CylinderGeometry(.46,.67,.37,32),coat.material);skirt.position.set(0,.40,0);skirt.name='wardrobe-skirt';body.add(skirt);
    const scarf=part(body,ribbonMat,0,.77,0,.55,.13,.46);scarf.name='wardrobe-scarf';
    const knot=part(body,ribbonMat,.20,.62,.40,.10,.22,.08);knot.rotation.z=.30;
    const accentMat=new T.MeshStandardMaterial({roughness:.92});
    scarf.material=knot.material=accentMat;
    // CHAR-02 pajama set: notched collar, chest pocket, buttons, long sleeves and trousers with piped cuffs.
    // Built once and only shown/hidden, so changing clothes never adds meshes.
    const pajama=new T.Group();pajama.name='wardrobe-pajama';body.add(pajama);
    const buttonMat=new T.MeshStandardMaterial({color:0x111014,roughness:.5});
    const collarParts=[];
    for(const side of [-1,1]){
      const lapel=part(pajama,coat.material,side*.13,.9,.31,.17,.06,.12);lapel.rotation.set(-.5,0,side*-.65);collarParts.push(lapel);
      const piping=part(pajama,accentMat,side*.15,.885,.335,.15,.018,.11);piping.rotation.set(-.5,0,side*-.65);
    }
    collarParts[0].name='pajama-collar';
    const pocket=part(pajama,coat.material,-.2,.69,.405,.11,.09,.025);pocket.name='pajama-pocket';
    part(pajama,accentMat,-.2,.77,.415,.11,.016,.022);
    for(const y of [.8,.67])part(pajama,buttonMat,0,y,.44,.028,.028,.014);
    const limbs=[];
    for(const arm of rig.arms||[]){
      const j=Math.sign(arm.position.x);
      const sleeve=part(arm,coat.material,j*.064,-.15,.045,.142,.21,.165);sleeve.name='pajama-sleeve';
      const cuff=part(arm,accentMat,j*.064,-.33,.045,.13,.03,.152);cuff.name='pajama-cuff';
      limbs.push(sleeve,cuff);
    }
    for(const leg of rig.legs||[]){
      const trouser=part(leg,coat.material,0,-.11,.045,.19,.15,.232);trouser.name='pajama-trouser';
      const cuff=part(leg,accentMat,0,-.235,.045,.175,.03,.215);cuff.name='pajama-cuff';
      limbs.push(trouser,cuff);
    }
    let lastSkin=-1,lastSuit=null;
    const texture=canvas=>{const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map};
    let faces={}
    function expression(mode){if(faces[mode])faceMat.map=faces[mode]}
    function drawFace(tone,mode) {
      const canvas=makeCanvas();canvas.width=canvas.height=512;
      const g=canvas.getContext('2d');g.scale(2,2);
      g.fillStyle=skin[tone];g.fillRect(0,0,256,256);
      g.lineCap=g.lineJoin='round';g.strokeStyle='#2a202b';
      function oval(x,y,w,h,color){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=color;g.fill()}
      for(const side of [-1,1]){
        g.save();g.translate(128,0);g.scale(side,1);
        // Soft layered blush (outer glow + warm cheek core).
        g.globalAlpha=.34;oval(68,159,park?20:15,park?13:9,'#f79488');
        g.globalAlpha=.78;oval(68,158,park?13:10,park?8.5:5.5,'#f79488');
        g.globalAlpha=1;
        if(mode!=='open'){
          g.lineWidth=6.5;g.beginPath();g.moveTo(18,135);g.quadraticCurveTo(41,mode==='joy'?108:143,64,135);g.stroke();
        }else if(park){
          oval(41,133,27,18.5,'#2a202b');oval(40,131,18.5,10.5,'#fffaf2');
          oval(33,128,4.2,2.6,'#ffffff');
          g.lineWidth=4.5;g.beginPath();g.moveTo(20,108);g.quadraticCurveTo(41,102,59,109);g.stroke();
        }else{
          g.beginPath();g.moveTo(15,127);g.quadraticCurveTo(37,132,66,123);g.bezierCurveTo(62,152,25,158,15,127);g.fillStyle='#2a202b';g.fill();
          oval(31,134,7.5,3.2,'#fffaf2');oval(47,140,3.2,2,'#fffaf2');
          g.lineWidth=5.2;g.beginPath();g.moveTo(17,114);g.quadraticCurveTo(42,108,60,104);g.stroke();
        }
        g.restore();
      }
      g.lineWidth=5.2;g.beginPath();
      if(park||mode==='joy'){
        g.moveTo(97,164);g.quadraticCurveTo(128,157,158,164);g.bezierCurveTo(156,200,103,202,97,164);g.fillStyle='#f68d96';g.fill();g.stroke();
      }else{
        g.moveTo(127,137);g.lineTo(125,149);g.stroke();
        g.beginPath();g.moveTo(101,168);g.quadraticCurveTo(132,187,157,162);g.lineTo(164,166);g.stroke();
      }
      return texture(canvas);
    }
    function drawSuit(code) {
      const canvas=makeCanvas();canvas.width=512;canvas.height=256;
      paintSuit(canvas.getContext('2d'),code);
      return texture(canvas);
    }
    function style(look,suit) {
      if(typeof look!=='string'||!/^\d{5}$/.test(look)||!/^[0-3]{4}[012]$/.test(look)||!Outfit.isSuit(suit))return false;
      const tone=+look[0];
      if(tone!==lastSkin){
        Object.values(faces).forEach(map=>map.dispose());
        for(const mode of ['open','blink','joy'])faces[mode]=drawFace(tone,mode);
        expression('open');faceMat.needsUpdate=true;
        skinMat.color.set(skin[tone]);
        for(const arm of rig.arms||[]){const mesh=arm.children[0];if(mesh?.material?.color)mesh.material.color.set(skin[tone]);}
        lastSkin=tone;
      }
      const hairIdx=+look[1];
      hairMat.color.set(hairColors[hairIdx]);
      hairSheenMat.color.set(hairSheens[hairIdx]);
      hairs.forEach((group,i)=>group.visible=i===+look[2]);
      if(suit!==lastSuit){
        coat.material.map?.dispose();coat.material.map=drawSuit(suit);coat.material.color.set(0xffffff);coat.material.needsUpdate=true;
        accentMat.color.set('#'+suit.slice(6,12));
        collar.visible=suit[13]!=='2'&&suit[13]!=='3';
        skirt.visible=suit[13]==='1';scarf.visible=knot.visible=suit[13]==='2';
        pajama.visible=suit[13]==='3';for(const p of limbs)p.visible=pajama.visible;lastSuit=suit;
      }
      return true;
    }
    style(defaults[profile].look,defaults[profile].suit);
    return {style,model,expression,hideLimbs(){for(const p of limbs)p.visible=false;}};
  }
  // Keep player-only visuals separate from the animal meshes and their cached clothing.
  // The game can keep the existing movement, sync and outfit controls unchanged.
  function attachPlayerWardrobe(T, actor, legacyWear, makeCanvas) {
    if(actor.p?.scale)actor.p.scale.setScalar(playerScale);
    if(actor.shadow?.scale)actor.shadow.scale.setScalar(playerScale);
    const legacyStyle=actor.style, legacyAnimate=actor.animate, legacyExpress=actor.express;
    const models=new Map();
    let current=null, look=null, suit=null, profile='yun';
    function followHead() {
      if(!current)return;
      current.head.position.copy(actor.head.position);
      current.head.quaternion.copy(actor.head.quaternion);
      current.head.scale.copy(actor.head.scale);
    }
    function getModel(name) {
      if(models.has(name))return models.get(name);
      const body=new T.Group();body.name='wardrobe-player-'+name;actor.body.add(body);
      const head=new T.Group();head.name='wardrobe-player-head';body.add(head);
      const coat=actor.coat.clone(true);
      coat.material=actor.coat.material.clone();coat.material.map=null;
      body.add(coat);
      const wardrobe=createKkuikWardrobe(T,{body,head,coat,arms:actor.arms,legs:actor.legs},name,makeCanvas);
      const model={body,head,wardrobe};models.set(name,model);return model;
    }
    function legacyClothes(visible) {
      if(actor.skirt)actor.skirt.visible=visible&&suit?.[13]==='1';
      if(actor.scarf)actor.scarf.visible=visible&&suit?.[13]==='2';
      if(actor.ribbon)actor.ribbon.visible=visible&&suit?.[13]==='2';
    }
    // CHAR-01: players are always 꾸익씨. The fifth look digit (old bear/person/rabbit choice)
    // is kept in the save untouched; it no longer changes the player body.
    function refresh() {
      const human=true;
      const next=getModel(profile);
      if(current&&current!==next){current.body.visible=false;current.wardrobe.hideLimbs();}
      current=next;
      actor.head.visible=actor.coat.visible=!human;
      if(human){
        current.body.visible=true;current.wardrobe.style(look,suit||defaults[profile].suit);
        legacyClothes(false);followHead();
      }else{
        if(suit)legacyWear(actor,suit);
        legacyClothes(true);
      }
    }
    actor.style=(value,slot)=>{
      const name=slot===1?'park':'yun';
      const next=value||defaults[name].look;
      if(typeof next!=='string'||!/^[0-3]{4}[012]$/.test(next))return false;
      legacyStyle(next,slot);look=next;profile=name;refresh();return true;
    };
    actor.animate=(...args)=>{
      legacyAnimate(...args);followHead();
      const t=args[2]||0;
      current?.wardrobe.expression((t+(profile==='park'?1570:420))%3680<175?'blink':'open');
    };
    actor.celebrate=()=>current?.wardrobe.expression('joy');
    actor.express=(...args)=>{legacyExpress(...args);followHead();if(args[0])actor.celebrate()};
    return {wear(code){
      if(!Outfit.isSuit(code))return false;
      suit=code;refresh();return true;
    }};
  }
  const api={createKkuikWardrobe,attachPlayerWardrobe,playerScale,defaults,hairNames,hairColorNames,shirtNames,patternNames,cutNames,tops,paintSuit,outfits:Outfit.outfits};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.KkuikWardrobe=api;
})(typeof globalThis!=='undefined'?globalThis:this);
