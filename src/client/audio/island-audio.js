// SOUND-01: zero-asset Web Audio synthesizer for footsteps (by ground surface),
// shore ambient volume calculation, and soft tactile interaction chimes.
// Safe in headless/Node environments and always respects mute state & user-gesture unlock.
(function(root){
  'use strict'
  function surfaceAt({inRoom=false,onSand=false,onPath=false}={}){
    if(inRoom)return 'wood'
    if(onSand)return 'sand'
    if(onPath)return 'path'
    return 'grass'
  }
  function shoreGain(distToCoast){
    if(!Number.isFinite(distToCoast)||distToCoast>=18)return 0
    const t=Math.max(0,1-Math.max(0,distToCoast)/18)
    return Math.round(t*t*.14*10000)/10000
  }
  const STEP_PROFILES={
    grass:{freq:950,q:1.1,dur:.055,gain:.045},
    sand:{freq:1750,q:1.6,dur:.065,gain:.055},
    path:{freq:520,q:2.2,dur:.042,gain:.05},
    wood:{freq:340,q:3.0,dur:.05,gain:.06}
  }
  const POP_PROFILES={
    ui:[{f:660,d:.06,g:.05}],
    plant:[{f:520,d:.07,g:.06},{f:780,d:.09,g:.05,at:.05}],
    water:[{f:440,d:.06,g:.05},{f:620,d:.08,g:.05,at:.045}],
    harvest:[{f:587,d:.07,g:.06},{f:880,d:.11,g:.06,at:.055}],
    chat:[{f:740,d:.055,g:.045}]
  }
  function createAudio({AudioContext=root.AudioContext||root.webkitAudioContext,muted=false}={}){
    let ctx=null,isMuted=!!muted
    function ensure(){
      if(isMuted||!AudioContext)return null
      if(!ctx)ctx=new AudioContext()
      return ctx
    }
    function unlock(){
      const c=ensure()
      if(c&&typeof c.resume==='function')c.resume()
    }
    function step(surface='grass'){
      const c=ensure()
      if(!c)return
      const p=STEP_PROFILES[surface]||STEP_PROFILES.grass
      const len=Math.max(1,Math.floor(c.sampleRate*p.dur))
      const buf=c.createBuffer(1,len,c.sampleRate)
      const data=buf.getChannelData(0)
      for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len)
      const src=c.createBufferSource(),flt=c.createBiquadFilter(),g=c.createGain()
      const at=c.currentTime
      src.buffer=buf
      flt.type='bandpass'
      flt.frequency.setValueAtTime(p.freq*(.92+Math.random()*.16),at)
      flt.Q.setValueAtTime(p.q,at)
      g.gain.setValueAtTime(p.gain,at)
      g.gain.exponentialRampToValueAtTime(.0008,at+p.dur)
      src.connect(flt);flt.connect(g);g.connect(c.destination)
      src.start(at);src.stop(at+p.dur+.01)
    }
    function pop(kind='ui'){
      const c=ensure()
      if(!c)return
      for(const n of POP_PROFILES[kind]||POP_PROFILES.ui){
        const osc=c.createOscillator(),g=c.createGain()
        const at=c.currentTime+(n.at||0)
        osc.type='sine'
        osc.frequency.setValueAtTime(n.f,at)
        osc.frequency.exponentialRampToValueAtTime(n.f*1.12,at+n.d)
        g.gain.setValueAtTime(n.g,at)
        g.gain.exponentialRampToValueAtTime(.0008,at+n.d)
        osc.connect(g);g.connect(c.destination)
        osc.start(at);osc.stop(at+n.d+.01)
      }
    }
    return {unlock,step,pop,setMuted(v){isMuted=!!v},isMuted(){return isMuted}}
  }
  const api={surfaceAt,shoreGain,createAudio}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.IslandAudio=api
})(typeof globalThis!=='undefined'?globalThis:this)
