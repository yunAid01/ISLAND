'use strict';
const field=[[-8,5],[-6.3,5],[-8,7],[-6.3,7]];
// Match the existing four saved plot stamps; only the display crop varies by plot.
const kinds=Object.freeze(['carrot','carrot','carrot','sunflower']);
const growMs=20000;
const fresh=()=>field.map(()=>0);
const valid=value=>Array.isArray(value)&&value.length===field.length&&value.every((n,i)=>Object.hasOwn(value,i)&&Number.isSafeInteger(n)&&n>=0);
function act(plots,player,action,now){
  const hit=/^farm(Plant|Water|Pick)([0-3])$/.exec(action||'');
  if(!hit)return null;
  const i=+hit[2], [x,z]=field[i], stamp=plots[i];
  if(player.room||player.voyage?.land||player.voyage?.arrive>now||player.ring||player.sitting||player.bench||Math.hypot(player.x-x,player.z-z)>1.05)return null;
  if(hit[1]==='Plant'&&player.tool===2&&stamp===0){plots[i]=1;return 'plant';}
  if(hit[1]==='Water'&&player.tool===3&&stamp===1){plots[i]=now+growMs;return 'water';}
  if(hit[1]==='Pick'&&!player.tool&&stamp>1&&stamp<=now){
    plots[i]=0;player.crops=(player.crops||0)+1;return 'pick';
  }
  return null;
}
module.exports={field,kinds,growMs,fresh,valid,act};
