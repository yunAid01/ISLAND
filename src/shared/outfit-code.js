// Outfit code shared by the server (save/sync checks) and the screen (wardrobe drawing).
// Code = base colour (6 hex) + accent colour (6 hex) + pattern digit + cut digit, e.g. '1e1b20d7303a53'.
(function(root){
  'use strict'
  const patternNames=['단색','줄무늬','도트','체크','하트','핀스트라이프']
  const cutNames=['티셔츠','원피스','목도리 세트','잠옷']
  const suitPattern=new RegExp('^[a-f0-9]{12}[0-'+(patternNames.length-1)+'][0-'+(cutNames.length-1)+']$')
  const isSuit=code=>typeof code==='string'&&suitPattern.test(code)
  // Ready-made outfits: black satin with red pinstripes (CHAR-02).
  const outfits=Object.freeze({pajama:'1e1b20d7303a53'})
  const api={patternNames,cutNames,suitPattern,isSuit,outfits}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.OutfitCode=api
})(typeof globalThis!=='undefined'?globalThis:this)
