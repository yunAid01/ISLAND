'use strict';
// Build the real island scene from index.html with Three.js and no browser or GPU,
// the same way tests/voyage-scene.test.cjs does. Returns the VM context.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function loadScene() {
  const html = fs.readFileSync('public/index.html', 'utf8');
  const noop = () => {};
  function dummy(tag = '') {
    return new Proxy({ tag, append(n) { this.children.push(n); }, replaceChildren() { this.children = []; }, open: false, textContent: '',
      style: { setProperty: noop }, children: [], querySelectorAll: () => [], getBoundingClientRect: () => ({ width: 1, height: 1 }),
      showModal() { this.open = true; }, close() { this.open = false; } }, { get: (o, k) => k in o ? o[k] : () => dummy() });
  }
  const ctx = { console, matchMedia: () => ({ matches: false }), THREE: { ...require(process.cwd()+'/public/vendor/three.min.js'), WebGLRenderer: class { constructor() { return dummy(); } } },
    devicePixelRatio: 1, innerWidth: 960, innerHeight: 640, document: dummy(), Option: class {}, Path2D: class {}, requestAnimationFrame: noop,
    location: { pathname: '/private/' }, performance, sessionStorage: { getItem: noop }, localStorage: {}, crypto, setTimeout, clearTimeout,
    addEventListener: noop, assert };
  for (const m of html.matchAll(/\bid=["']?([\w-]+)/g)) ctx[m[1]] = dummy();
  ctx.document.body = dummy();
  ctx.document.createElement = tag => dummy(tag);
  ctx.document.querySelector = k => ctx[k.slice(1)] || dummy();
  ctx.document.getElementById = k => ctx[k] || dummy();
  ctx.window = ctx;
  vm.createContext(ctx);
  // Follow the actual script order; Three.js is already provided with a stub renderer.
  for (const [, path] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
    if (path !== 'three.min.js') vm.runInContext(fs.readFileSync(path, 'utf8'), ctx);
  }
  const js = html.split('<script>')[1].split('</script>')[0].replace("import('./src/client/picnic/seat.mjs')", 'new Promise(()=>{})');
  vm.runInContext(js, ctx);
  return ctx;
}
module.exports = { loadScene };
