// MUSIC-01: background music for each island, played live with Web Audio.
// No sound files: every note is an oscillator, so it is free and has no copyright.
// A theme is a small score (scale, tempo, melody, bass, drums) plus an instrument recipe.
// Safe in Node/headless: without AudioContext nothing plays and nothing throws.
(function(root){
  'use strict'
  const MAJOR=[0,2,4,5,7,9,11],PENTA=[0,2,4,7,9],DORIAN=[0,2,3,5,7,9,10],MIXO=[0,2,4,5,7,9,10],MINOR=[0,2,3,5,7,8,10]
  const _=null
  // melody: scale steps per eighth note (_ = rest), 32 steps = 4 bars of 8.
  // bass: one scale step per half bar. drums: one char per eighth (k kick, s shaker, t tom, . rest).
  const themes={
    home:{name:'꾸익 섬 · 우쿨렐레 산책',tempo:96,root:60,scale:MAJOR,wave:'triangle',decay:.35,level:.07,
      melody:[0,_,2,4,_,4,5,4, 2,_,0,_,1,2,_,_, 4,_,5,7,_,7,5,4, 2,_,4,_,1,_,0,_],
      bass:[0,3,4,0],drums:'k.s.k.s.',drumLevel:.25},
    mist:{name:'안개섬 · 몽글몽글 꿈길',tempo:68,root:62,scale:DORIAN,wave:'sine',decay:1.4,level:.07,
      melody:[4,_,_,_,3,_,2,_, _,_,0,_,_,_,_,_, 2,_,_,4,_,_,6,_, 5,_,_,_,4,_,_,_],
      bass:[0,0,3,4],drums:'........',drumLevel:0,pad:true},
    jungle:{name:'아마존 강섬 · 마림바 정글',tempo:116,root:55,scale:MIXO,wave:'sine',decay:.22,level:.09,
      melody:[0,2,4,_,4,2,4,6, 7,_,6,4,_,2,_,_, 4,4,6,7,_,9,7,6, 4,_,2,_,1,2,0,_],
      bass:[0,6,3,4],drums:'k.tsk.ts',drumLevel:.35},
    ice:{name:'얼음섬 · 반짝 종소리',tempo:80,root:64,scale:PENTA,wave:'sine',decay:1.1,level:.06,bell:true,
      melody:[4,_,_,3,_,_,2,_, 5,_,_,_,4,_,_,_, 2,_,3,_,4,_,7,_, 6,_,_,_,_,_,_,_],
      bass:[0,3,1,4],drums:'........',drumLevel:0},
    lava:{name:'용암섬 · 둥둥 화산 북',tempo:100,root:45,scale:MINOR,wave:'sawtooth',decay:.3,level:.045,filter:900,
      melody:[7,_,7,8,_,7,5,_, 4,_,_,_,3,_,4,_, 7,_,7,8,_,10,9,_, 7,_,_,_,_,_,_,_],
      bass:[0,0,5,4],drums:'k.tkk.t.',drumLevel:.5},
    squirrel:{name:'다람쥐 섬 · 도토리 통통',tempo:132,root:65,scale:MAJOR,wave:'square',decay:.12,level:.035,
      melody:[0,4,_,4,5,_,4,_, 2,_,2,4,_,1,_,_, 0,4,_,4,7,_,6,_, 5,_,4,2,1,_,0,_],
      bass:[0,4,3,4],drums:'ksk.kssk',drumLevel:.3},
    sea:{name:'항해 · 바닷바람',tempo:88,root:58,scale:PENTA,wave:'triangle',decay:.7,level:.06,
      melody:[0,_,_,2,_,3,_,_, 4,_,_,3,_,2,_,_, 0,_,_,2,_,4,_,5, 4,_,_,_,_,_,_,_],
      bass:[0,3,2,4],drums:'k....s..',drumLevel:.2}
  }
  const lands=['home','mist','jungle','ice','lava','squirrel']
  function sceneFor({land=0,sailing=false}={}){
    if(sailing)return 'sea'
    return lands[land]||'home'
  }
  const freq=midi=>440*Math.pow(2,(midi-69)/12)
  function degree(t,d,octave){
    const n=t.scale.length
    return t.root+octave*12+t.scale[((d%n)+n)%n]+12*Math.floor(d/n)
  }
  // The notes for one eighth-note step of a theme. Same input, same notes.
  function notesAt(key,step){
    const t=themes[key]||themes.home
    const d=t.melody[step%t.melody.length]
    const bassStep=step%8===0?t.bass[Math.floor(step/8)%t.bass.length]:null
    const drum=t.drums[step%t.drums.length]
    return {melody:d==null?null:degree(t,d,0),bass:bassStep==null?null:degree(t,bassStep,-1),drum:drum==='.'?null:drum}
  }

  function createMusic({AudioContext=root.AudioContext||root.webkitAudioContext,on=true,volume=.5}={}){
    let ctx=null,master=null,noise=null,isOn=!!on,level=clamp(volume)
    let scene=null,step=0,nextTime=0
    function clamp(v){v=Number(v);return Number.isFinite(v)?Math.min(1,Math.max(0,v)):.5}
    function ensure(){
      if(!isOn||!AudioContext)return null
      if(!ctx){
        ctx=new AudioContext()
        master=ctx.createGain();master.gain.value=level*.8;master.connect(ctx.destination)
        const len=Math.floor((ctx.sampleRate||44100)*.2),buf=ctx.createBuffer(1,len,ctx.sampleRate||44100),data=buf.getChannelData(0)
        for(let i=0;i<len;i++)data[i]=Math.random()*2-1
        noise=buf
      }
      return ctx
    }
    function gainTo(v,at){if(master)master.gain.setTargetAtTime(v,at??(ctx?ctx.currentTime:0),.08)}
    function tone(t,midi,at,len,gainLevel,wave=t.wave){
      const o=ctx.createOscillator(),g=ctx.createGain()
      o.type=wave;o.frequency.setValueAtTime(freq(midi),at)
      g.gain.setValueAtTime(0,at)
      g.gain.linearRampToValueAtTime(gainLevel,at+(t.pad?.25:.012))
      g.gain.exponentialRampToValueAtTime(.0005,at+len)
      let out=g
      if(t.filter){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(t.filter,at);g.connect(f);out=f}
      o.connect(g);out.connect(master)
      o.start(at);o.stop(at+len+.05)
    }
    function drum(t,kind,at){
      const v=t.drumLevel
      if(kind==='k'||kind==='t'){
        const o=ctx.createOscillator(),g=ctx.createGain()
        o.type='sine';o.frequency.setValueAtTime(kind==='k'?95:180,at)
        g.gain.setValueAtTime(v*(kind==='k'?.5:.3),at);g.gain.exponentialRampToValueAtTime(.0005,at+(kind==='k'?.25:.18))
        o.connect(g);g.connect(master);o.start(at);o.stop(at+.3)
      }else{
        const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
        src.buffer=noise;f.type='highpass';f.frequency.setValueAtTime(5000,at)
        g.gain.setValueAtTime(v*.18,at);g.gain.exponentialRampToValueAtTime(.0005,at+.06)
        src.connect(f);f.connect(g);g.connect(master);src.start(at);src.stop(at+.08)
      }
    }
    function play(key,s,at,beat){
      const t=themes[key],n=notesAt(key,s)
      if(n.melody!=null){
        tone(t,n.melody,at,t.decay+beat,t.level)
        if(t.bell)tone(t,n.melody+12,at,t.decay*.6,t.level*.35,'sine')
      }
      if(n.bass!=null)tone(t,n.bass,at,beat*(t.pad?8:3),t.level*.8,t.pad?'sine':'triangle')
      if(n.drum&&t.drumLevel)drum(t,n.drum,at)
    }
    function update(next){
      const c=ensure()
      if(!c)return
      const key=themes[next]?next:'home'
      if(key!==scene){
        scene=key;step=0
        gainTo(0,c.currentTime);gainTo(level*.8,c.currentTime+.12)
        nextTime=c.currentTime+.08
      }
      if(nextTime<c.currentTime)nextTime=c.currentTime+.05
      const beat=60/themes[scene].tempo/2
      while(nextTime<c.currentTime+.25){play(scene,step,nextTime,beat);step++;nextTime+=beat}
    }
    return {
      unlock(){const c=ensure();if(c&&typeof c.resume==='function')c.resume()},
      update,
      setOn(v){isOn=!!v;if(ctx)gainTo(isOn?level*.8:0);if(isOn&&ctx&&typeof ctx.resume==='function')ctx.resume();if(isOn)nextTime=0},
      isOn(){return isOn},
      setVolume(v){level=clamp(v);if(isOn)gainTo(level*.8)},
      get volume(){return level},
      get scene(){return scene},
      get title(){return scene?themes[scene].name:''},
      get context(){return ctx}
    }
  }
  const api={themes,sceneFor,notesAt,freq,createMusic}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.IslandMusic=api
})(typeof globalThis!=='undefined'?globalThis:this)
