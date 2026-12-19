(function(root){
  'use strict';
  // Local movement only. The caller resets when following resumes or the visible island changes.
  function createCompanionRoam(index=0){
    const result={x:0,z:0};
    let anchor=null,targetX=0,targetZ=0,nextAt=0,turn=0;
    const radius=2.2,pace=1.15;
    function reset(){anchor=null;turn=0;nextAt=0}
    function pathClear(x,z,tx,tz,canWalk){
      const count=Math.max(1,Math.ceil(Math.hypot(tx-x,tz-z)/.2));
      for(let i=1;i<=count;i++)if(!canWalk(x+(tx-x)*i/count,z+(tz-z)*i/count))return false;
      return true;
    }
    function step(position,player,t,dt,canWalk){
      let {x,z}=position;
      if(!canWalk(x,z)){
        if(anchor&&canWalk(anchor.x,anchor.z)){x=anchor.x;z=anchor.z}
        else if(canWalk(player.x,player.z)){x=player.x;z=player.z}
        else {result.x=x;result.z=z;return result}
      }
      if(!anchor){anchor={x,z};targetX=x;targetZ=z;nextAt=t}
      if(t>=nextAt){
        targetX=x;targetZ=z;
        const angle=turn++*2.399963+index*Math.PI;
        // A small pier or clearing may not fit the full roaming radius.
        search: for(const reach of [radius,radius*.5,radius*.25]){
          for(let i=0;i<8;i++){
            const a=angle+i*Math.PI/4;
            const tx=anchor.x+reach*Math.cos(a),tz=anchor.z+reach*Math.sin(a);
            if(pathClear(x,z,tx,tz,canWalk)){targetX=tx;targetZ=tz;break search}
          }
        }
        nextAt=t+3300+index*270;
      }
      const dx=targetX-x,dz=targetZ-z,d=Math.hypot(dx,dz);
      const speed=pace*Math.min(.1,Math.max(0,Number.isFinite(dt)?dt:0));
      const k=d>.01?Math.min(1,speed/d):0;
      const nx=x+dx*k,nz=z+dz*k;
      if(pathClear(x,z,nx,nz,canWalk)){result.x=nx;result.z=nz}
      else {result.x=x;result.z=z;nextAt=t}
      return result;
    }
    return {step,reset};
  }
  const api={createCompanionRoam};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.KkuikCompanionRoam=api;
})(typeof globalThis!=='undefined'?globalThis:this);
