(function (root) {
  const Outfit = typeof module === 'object' && module.exports ? require('../../shared/outfit-code.js') : root.OutfitCode;
  'use strict';
  const defaults = Object.freeze({
    yun: Object.freeze({look:'03001',suit:'81bdddfff3db00'}),
    park: Object.freeze({look:'03231',suit:'b1d65afff3db01'})
  });
  const skin = ['#ffe0c3','#fff0d9','#d99b73','#9b6649'];
  const hairColors = [0x51332e,0x925d3d,0xe5b461,0x30272e];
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
  }
  function createKkuikWardrobe(T, rig, profile, makeCanvas=()=>document.createElement('canvas')) {
    const park = profile === 'park';
    if (!defaults[profile]) throw new TypeError('Unknown profile');
    const {head,body,coat}=rig;
    // Keep the original actor joints; only conceal its previous head meshes.
    for (const child of head.children) child.visible=false;
    const model=new T.Group();model.name='kkuik-head';head.add(model);
    const faceMat=new T.MeshStandardMaterial({roughness:.92}),skinMat=new T.MeshStandardMaterial({roughness:.92});
    const hairMat=new T.MeshStandardMaterial({roughness:.96}), ribbonMat=new T.MeshStandardMaterial({color:park?0xef91a8:0x9dcbd7});
    function part(parent,material,x,y,z,w,h,d) {
      const m=new T.Mesh(new T.SphereGeometry(1,24,18),material);
      m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
    }
    const geometry=new T.SphereGeometry(1,48,36), positions=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const a=x*(1+.2*Math.max(0,-y)**2),b=Math.sign(y)*Math.abs(y)**.92;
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
    for(const side of [-1,1])part(model,skinMat,side*.76,-.04,.04,.16,.19,.14);
    // A single shared hair material and four static silhouettes avoid reallocating meshes on selection.
    const hairs=hairNames.map((name,i)=>{
      const group=new T.Group();group.name='hair-'+i;model.add(group);
      part(group,hairMat,0,.29,-.14,.89,.61,.72);
      const tuft=(x,y,z,w,h,d,angle=0)=>{const p=part(group,hairMat,x,y,z,w,h,d);p.rotation.z=angle;return p};
      if(i===0){
        tuft(-.43,.44,.40,.46,.25,.29,.53);
        tuft(.29,.45,.43,.58,.27,.30,-.38);
        tuft(0,-.04,-.38,.82,.51,.43);
      }else{
        for(let j=-2;j<=2;j++)tuft(j*.262,.42+.025*j*j,.54-.048*j*j,.19,.27,.17,j*.12);
        if(i===1){
          for(const side of [-1,1])tuft(side*.67,-.12,-.09,.23,.47,.36,side*-.10);
        }else if(i===2){
          for(const side of [-1,1]){
            tuft(side*.64,-.40,-.39,.26,.43,.24,side*.32);
            part(group,ribbonMat,side*.65,-.24,-.23,.18,.065,.18);
          }
        }else{
          tuft(0,.84,-.26,.32,.30,.31);
          part(group,ribbonMat,0,.69,-.2,.26,.07,.26);
          tuft(0,-.08,-.43,.77,.53,.35);
        }
      }
      return group;
    });
    const skirt=new T.Mesh(new T.CylinderGeometry(.46,.67,.37,32),coat.material);skirt.position.set(0,.40,0);skirt.name='wardrobe-skirt';body.add(skirt);
    const scarf=part(body,ribbonMat,0,.77,0,.55,.13,.46);scarf.name='wardrobe-scarf';
    const knot=part(body,ribbonMat,.20,.62,.40,.10,.22,.08);knot.rotation.z=.30;
    const accentMat=new T.MeshStandardMaterial({roughness:.96});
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
      const canvas=makeCanvas();canvas.width=canvas.height=384;
      const g=canvas.getContext('2d');g.scale(1.5,1.5);
      g.fillStyle=skin[tone];g.fillRect(0,0,256,256);
      g.lineCap=g.lineJoin='round';g.strokeStyle='#2c222b';
      function oval(x,y,w,h,color){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=color;g.fill()}
      for(const side of [-1,1]){
        g.save();g.translate(128,0);g.scale(side,1);
        oval(68,158,park?14:11,park?9:6,'#f79b8c');
        if(mode!=='open'){
          g.lineWidth=6;g.beginPath();g.moveTo(19,135);g.quadraticCurveTo(41,mode==='joy'?110:142,63,135);g.stroke();
        }else if(park){
          oval(41,133,27,18,'#2c222b');oval(40,131,18,10,'#fff9ef');
        }else{
          g.beginPath();g.moveTo(15,127);g.quadraticCurveTo(37,132,66,123);g.bezierCurveTo(62,151,25,157,15,127);g.fillStyle='#2c222b';g.fill();
          oval(32,134,7,3,'#fff9ef');
          g.lineWidth=5;g.beginPath();g.moveTo(18,115);g.quadraticCurveTo(42,109,59,105);g.stroke();
        }
        g.restore();
      }
      g.lineWidth=5;g.beginPath();
      if(park||mode==='joy'){
        g.moveTo(97,164);g.quadraticCurveTo(128,157,158,164);g.bezierCurveTo(156,200,103,202,97,164);g.fillStyle='#f68d96';g.fill();g.stroke();
      }else{
        g.moveTo(127,137);g.lineTo(125,150);g.stroke();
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
      hairMat.color.set(hairColors[+look[1]]);
      hairs.forEach((group,i)=>group.visible=i===+look[2]);
      if(suit!==lastSuit){
        coat.material.map?.dispose();coat.material.map=drawSuit(suit);coat.material.color.set(0xffffff);coat.material.needsUpdate=true;
        accentMat.color.set('#'+suit.slice(6,12));
        skirt.visible=suit[13]==='1';scarf.visible=knot.visible=suit[13]==='2';
        pajama.visible=suit[13]==='3';for(const p of limbs)p.visible=pajama.visible;lastSuit=suit;
      }
      return true;
    }
    style(defaults[profile].look,defaults[profile].suit);
    return {style,model,expression};
  }
  // Keep player-only visuals separate from the animal meshes and their cached clothing.
  // The game can keep the existing movement, sync and outfit controls unchanged.
  function attachPlayerWardrobe(T, actor, legacyWear, makeCanvas) {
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
      const wardrobe=createKkuikWardrobe(T,{body,head,coat},name,makeCanvas);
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
      if(current&&current!==next)current.body.visible=false;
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
  const api={createKkuikWardrobe,attachPlayerWardrobe,defaults,hairNames,hairColorNames,shirtNames,patternNames,cutNames,tops,paintSuit,outfits:Outfit.outfits};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.KkuikWardrobe=api;
})(typeof globalThis!=='undefined'?globalThis:this);
