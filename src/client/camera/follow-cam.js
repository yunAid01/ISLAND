// VIEW-01: close follow camera. A perspective camera sits behind the player (always to the south, so the
// view never spins) about 30° above, and looks at a point a little above their feet.
// Zoom (fishing close-ups, raft crossing) shortens the distance instead of changing the angle.
(function(root){
  'use strict'
  const defaults=Object.freeze({pitch:30,distance:13,lift:.8,fov:38})
  const views=Object.freeze(['close','map'])
  const view=name=>views.includes(name)?name:'close'
  function place(T,cam,target,{pitch=defaults.pitch,distance=defaults.distance,lift=defaults.lift,zoom=1}={}){
    const a=pitch*Math.PI/180,d=distance/zoom
    const look=new T.Vector3(target.x,target.y+lift,target.z)
    cam.position.set(look.x,look.y+d*Math.sin(a),look.z+d*Math.cos(a))
    cam.lookAt(look)
    return cam
  }
  const api={defaults,views,view,place}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.FollowCam=api
})(typeof globalThis!=='undefined'?globalThis:this)
