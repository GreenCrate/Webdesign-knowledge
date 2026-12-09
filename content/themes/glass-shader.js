// Glass shader: draws a glass theme's background and every glass surface on one WebGL canvas behind the page,
// in place of CSS backdrop-filter and SVG displacement filters. One full-screen pass a frame, whatever the number
// of surfaces. Runs while <html> has data-theme (or the site's data-ui-site-theme) set to liquid-glass, real-glass
// or prism-glass; sets data-ui-glass-gl on <html> while it draws. Without WebGL, or with reduced transparency,
// it does nothing and the CSS glass stays. Everything it draws is read from the theme's CSS, so the two match.
(() => {
  if (window.__uiGlassGl) return;
  window.__uiGlassGl = true;
  const root = document.documentElement;
  // Per theme: the custom properties that hold the scene and the filters, and how the scene behaves.
  const THEMES = {
    'liquid-glass': { scene: '--ui-glass-scene', frost: '--ui-glass-blur' },
    'real-glass': { scene: '--ui-glass-scene', frost: '--ui-glass-blur', refract: '--ui-glass-refract', panel: 1 },
    'prism-glass': { scene: '--ui-prism-caustics', frost: '--ui-prism-blur', refract: '--ui-prism-refract', lensFilter: '--ui-prism-lens', panel: 2, layer: 0.3, drift: true, grain: true },
  };
  // Surfaces that keep CSS blur: content scrolls under them (the site's top bar) or they float over other content
  // (modals, the site's sidebar, a drawer on phones), and the canvas only knows the background.
  const KEEP = '.topbar, .sidebar, .ui-modal__panel, [data-ui-glass-keep]';
  const PANELS = '.ui-card, .ui-alert';
  const CONTROLS = '.ui-button, .ui-field__input, .ui-input';
  const MAX = 48;

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 u_res;uniform float u_px;uniform vec2 u_view;uniform float u_time;
uniform vec3 u_bg;uniform vec4 u_pool[6];uniform vec4 u_pcol[6];uniform float u_pstop[6];uniform int u_np;
uniform float u_layer;uniform float u_drift;uniform vec4 u_grain;
uniform vec4 u_rect[${MAX}];uniform vec2 u_rp[${MAX}];uniform int u_n;
uniform vec2 u_frost;uniform vec2 u_refr;uniform vec2 u_lens;uniform vec3 u_w[7];
float sdr(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 scene(vec2 p){
  vec2 o=-u_layer*u_view, s=(1.+2.*u_layer)*u_view; vec3 c=u_bg;
  for(int i=5;i>=0;i--){ if(i>=u_np) continue;
    vec4 g=u_pool[i]; float f=float(i);
    vec2 d=u_drift*vec2(sin(u_time*(.05+.013*f)+f*1.7),cos(u_time*(.04+.011*f)+f*2.3))*.12*u_view;
    float t=length((p-(o+g.xy*s+d))/(g.zw*s));
    c=mix(c,u_pcol[i].rgb,u_pcol[i].a*clamp(1.-t/u_pstop[i],0.,1.)); }
  return c;}
vec3 filt(vec3 c,vec2 v){float l=dot(c,vec3(.2126,.7152,.0722));return max(mix(vec3(l),c,v.x)*v.y,0.);}
vec3 glass(vec2 p,vec4 r,float kind){
  if(kind<.5) return filt(scene(p),u_frost);
  vec2 uv=(p-r.xy)/r.zw; bool lens=kind>2.5;
  // The CSS edge map: x and y ramps, flattened to "no shift" inside a soft rounded rectangle.
  float m=1.-smoothstep(lens?-.16:-.08,lens?.16:.08,sdr(uv-.5,vec2(lens?.3:.4),lens?.3:.12));
  vec2 o=(uv-.5)*(1.-m)*r.zw;
  if(kind<1.5) return filt(vec3(scene(p+o*.13).r,scene(p+o*.115).g,scene(p+o*.1).b),u_refr);
  vec3 c=vec3(0.); float k=lens?.36:.17, st=lens?.03:.015;
  for(int i=0;i<7;i++){c+=u_w[i]*scene(p+o*(k-st*float(i)));}
  return filt(c,lens?u_lens:u_refr);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_px;
  for(int i=0;i<${MAX};i++){ if(i>=u_n) break; vec4 r=u_rect[i];
    if(sdr(p-r.xy-r.zw*.5,r.zw*.5,u_rp[i].x)<0.){gl_FragColor=vec4(glass(p,r,u_rp[i].y),1.);return;} }
  vec3 c=scene(p);
  if(u_grain.a>0.){float n=.5+(hash(floor(p))-.5)*.45;c=mix(c,u_grain.rgb,clamp(.8*n-.3,0.,1.)*u_grain.a);}
  gl_FragColor=vec4(c,1.);}`;

  const media = (q) => matchMedia(q);
  const lessGlass = media('(prefers-reduced-transparency: reduce)');
  const stillMotion = media('(prefers-reduced-motion: reduce)');

  // Colours: let the browser resolve any CSS colour, then read its numbers (sRGB 0-1 or 0-255, optional alpha).
  let probe;
  const colour = (value) => {
    if (!probe) { probe = document.createElement('i'); probe.hidden = true; document.body.append(probe); }
    probe.style.color = '';
    probe.style.color = value;
    const v = getComputedStyle(probe).color;
    const n = (v.match(/-?[\d.]+(e-?\d+)?/g) || []).map(Number);
    const unit = v.startsWith('color(') ? 1 : 255;
    return [n[0] / unit || 0, n[1] / unit || 0, n[2] / unit || 0, n.length > 3 ? n[3] : 1];
  };
  // Top-level comma split, so nested color-mix() stays whole.
  const split = (s) => { const out = []; let d = 0, start = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (ch === ',' && d === 0) { out.push(s.slice(start, i).trim()); start = i + 1; } } out.push(s.slice(start).trim()); return out; };
  // radial-gradient(RX% RY% at CX% CY%, <colour>, transparent STOP%) -> one pool.
  const pools = (scene) => split(scene).filter((g) => g.startsWith('radial-gradient(')).slice(0, 6).map((g) => {
    const [head, from, to] = split(g.slice(16, -1));
    const [rx, ry, , cx, cy] = head.split(/\s+/).map(parseFloat);
    return { pos: [cx / 100, cy / 100, rx / 100, ry / 100], col: colour(from), stop: (parseFloat(to.split(/\s+/).pop()) || 100) / 100 };
  });
  const filterOf = (v) => [parseFloat((v.match(/saturate\(([\d.]+)%?\)/) || [])[1] || 100) / (/saturate\([\d.]+%/.test(v) ? 100 : 1), parseFloat((v.match(/brightness\(([\d.]+)\)/) || [])[1] || 1)];
  const W = [[.4, 0, 0], [.35, .1, 0], [.25, .25, 0], [0, .4, 0], [0, .25, .25], [0, 0, .4], [0, 0, .35]];

  let gl, prog, canvas, u = {}, cfg = null, items = [], raf = 0, active = false, t0 = performance.now();

  const setup = () => {
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('data-ui-glass-gl-canvas', '');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none';
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (console.warn('glass-shader:', gl.getShaderInfoLog(s)), null); };
    const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!v || !f) return false;
    prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['res', 'px', 'view', 'time', 'bg', 'pool', 'pcol', 'pstop', 'np', 'layer', 'drift', 'grain', 'rect', 'rp', 'n', 'frost', 'refr', 'lens', 'w']) u[n] = gl.getUniformLocation(prog, `u_${n}`);
    gl.uniform3fv(u.w, W.flat());
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); gl = null; });
    document.body.prepend(canvas);
    return true;
  };

  const themeId = () => [root.getAttribute('data-ui-site-theme'), root.getAttribute('data-theme')].find((t) => t in THEMES);

  // Read the theme's scene and filters from its CSS. Null when the theme's CSS is not loaded (yet).
  const read = (id) => {
    const t = THEMES[id], cs = getComputedStyle(root), get = (k) => (k ? cs.getPropertyValue(k).trim() : '');
    const p = pools(get(t.scene));
    if (!p.length) return null;
    const bg = colour('var(--ui-palette-bg)');
    const light = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] > 0.4;
    const grain = t.grain ? [light ? 0 : 1, light ? 0 : 1, light ? 0 : 1, parseFloat(getComputedStyle(root, '::after').opacity) || 1] : [0, 0, 0, 0];
    return { ...t, id, pools: p, bg, grain, frost: filterOf(get(t.frost)), refr: filterOf(get(t.refract)), lens: filterOf(get(t.lensFilter)) };
  };

  // Glass surfaces are the elements the theme gives a backdrop-filter; the canvas takes over their glass.
  const kindOf = (el) => {
    if (!cfg.panel) return 0;
    if (el.matches(PANELS)) return cfg.panel;
    if (cfg.lensFilter && el.matches(CONTROLS) && !el.parentElement.closest(PANELS)) return 3;
    return 0;
  };
  const take = (scope) => {
    for (const el of [scope, ...scope.querySelectorAll('*')]) {
      if (el.nodeType !== 1 || el === canvas || items.some((i) => i.el === el) || el.closest(KEEP)) continue;
      const cs = getComputedStyle(el), bf = cs.backdropFilter || cs.webkitBackdropFilter;
      if (!bf || bf === 'none') continue;
      items.push({ el, kind: kindOf(el) });
      el.style.setProperty('backdrop-filter', 'none');
      el.style.setProperty('-webkit-backdrop-filter', 'none');
    }
  };
  const release = () => {
    items.forEach(({ el }) => { el.style.removeProperty('backdrop-filter'); el.style.removeProperty('-webkit-backdrop-filter'); });
    items = [];
  };

  const rects = new Float32Array(MAX * 4), rp = new Float32Array(MAX * 2);
  const draw = (now) => {
    raf = 0;
    if (!active || !gl) return;
    // One canvas pixel per CSS pixel: the scene is soft and the crisp edges are the page's own borders, so a Retina
    // resolution would cost four times the work for no visible change.
    const px = 1, w = innerWidth, h = innerHeight;
    const cw = Math.round(w * px), ch = Math.round(h * px);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    gl.viewport(0, 0, cw, ch);
    let n = 0;
    items = items.filter((i) => i.el.isConnected);
    for (const { el, kind } of items) {
      if (n === MAX) break;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.bottom < 0 || r.top > h || r.right < 0 || r.left > w) continue;
      const rad = getComputedStyle(el).borderTopLeftRadius;
      const radius = Math.min(rad.endsWith('%') ? (parseFloat(rad) / 100) * Math.min(r.width, r.height) : parseFloat(rad) || 0, r.width / 2, r.height / 2);
      rects.set([r.left, r.top, r.width, r.height], n * 4); rp.set([radius, kind], n * 2); n++;
    }
    const P = cfg.pools;
    gl.uniform2f(u.res, cw, ch); gl.uniform1f(u.px, px); gl.uniform2f(u.view, w, h);
    gl.uniform1f(u.time, (now - t0) / 1000);
    gl.uniform3f(u.bg, ...cfg.bg.slice(0, 3));
    gl.uniform4fv(u.pool, P.flatMap((p) => p.pos).concat(Array(24 - P.length * 4).fill(1)));
    gl.uniform4fv(u.pcol, P.flatMap((p) => p.col).concat(Array(24 - P.length * 4).fill(0)));
    gl.uniform1fv(u.pstop, P.map((p) => p.stop).concat(Array(6 - P.length).fill(1)));
    gl.uniform1i(u.np, P.length);
    gl.uniform1f(u.layer, cfg.layer || 0);
    const moving = cfg.drift && !stillMotion.matches;
    gl.uniform1f(u.drift, moving ? 1 : 0);
    gl.uniform4fv(u.grain, cfg.grain);
    gl.uniform4fv(u.rect, rects); gl.uniform2fv(u.rp, rp); gl.uniform1i(u.n, n);
    gl.uniform2fv(u.frost, cfg.frost); gl.uniform2fv(u.refr, cfg.refr); gl.uniform2fv(u.lens, cfg.lens);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // The light drifts over 20-40 seconds, so 30 frames a second look the same as 60 or 120 at a fraction of the work.
    if (moving && !document.hidden) { last = now; raf = requestAnimationFrame(tick); }
  };
  let last = 0;
  const tick = (t) => (t - last >= 30 ? draw(t) : (raf = requestAnimationFrame(tick)));
  const schedule = () => { if (active && !raf) raf = requestAnimationFrame(draw); };

  const stop = () => {
    active = false;
    if (raf) cancelAnimationFrame(raf), (raf = 0);
    release();
    root.removeAttribute('data-ui-glass-gl');
    if (canvas) canvas.style.display = 'none';
  };
  const refresh = () => {
    const id = themeId();
    if (!id || lessGlass.matches || (!gl && canvas)) return stop();
    if (!gl && !setup()) return stop();
    const next = read(id);
    if (!next) return stop();
    cfg = next;
    if (!active) {
      active = true;
      take(document.body);
      root.setAttribute('data-ui-glass-gl', '');
      canvas.style.display = 'block';
    }
    schedule();
  };

  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());
  ready(() => {
    refresh();
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'data-palette', 'data-ui-site-theme', 'data-ui-site-palette'] });
    // Look CSS that arrives after the attributes (preview frames) re-reads the scene.
    document.addEventListener('load', (e) => { if (e.target.tagName === 'LINK') refresh(); }, true);
    new MutationObserver((list) => {
      if (!active) return;
      for (const m of list) m.addedNodes.forEach((node) => node.nodeType === 1 && take(node));
      schedule();
    }).observe(document.body, { childList: true, subtree: true });
    [lessGlass, stillMotion, media('(prefers-color-scheme: dark)')].forEach((q) => q.addEventListener?.('change', refresh));
    addEventListener('scroll', schedule, { passive: true, capture: true });
    addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
  });
})();
