/**
 * Generates designers-pandora-box/catalog-card-demos.js — vanilla + GSAP per liveKind.
 * Run: node scripts/gen-catalog-card-demos.mjs
 */
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "../designers-pandora-box/catalog-card-demos.js");

const ELEMENT_KEYS = [
  "kokonut_cards_card_flip",
  "kokonut_cards_stack",
  "kokonut_cards_liquid_glass",
  "kokonut_cards_apple_activity",
  "kokonut_cards_mouse_effect",
  "kokonut_cards_x_card",
  "kokonut_cards_bento_grid",
  "kokonut_cards_spotlight",
  "kokonut_cards_currency_transfer",
  "kokonut_cards_carousel",
  "kokonut_nav_morphic",
  "kokonut_nav_toolbar",
  "kokonut_nav_smooth_tab",
  "kokonut_nav_profile_dropdown",
  "kokonut_nav_search_bar",
  "kokonut_nav_smooth_drawer",
  "kokonut_inputs_file_upload",
  "kokonut_inputs_avatar_picker",
  "kokonut_inputs_team_selector",
  "kokonut_inputs_loader",
  "kokonut_buttons_particle",
  "kokonut_buttons_v0",
  "kokonut_buttons_gradient",
  "kokonut_buttons_magnet",
  "kokonut_buttons_hold",
  "kokonut_buttons_social",
  "kokonut_buttons_command",
  "kokonut_buttons_switch",
  "kokonut_buttons_slide_text",
  "magic_marquee",
  "magic_terminal",
  "magic_hero_video_dialog",
  "magic_bento_grid",
  "magic_animated_list",
  "magic_dock",
  "magic_globe",
  "magic_tweet_card",
  "magic_orbiting_circles",
  "magic_avatar_circles",
  "magic_icon_cloud",
  "magic_lens",
  "magic_pointer",
  "magic_smooth_cursor",
  "magic_progressive_blur",
  "reactbits_animated_list",
  "reactbits_scroll_stack",
  "reactbits_bubble_menu",
  "reactbits_magic_bento",
  "reactbits_circular_gallery",
  "reactbits_reflective_card",
  "reactbits_card_nav",
  "reactbits_stack",
  "reactbits_fluid_glass",
  "reactbits_pill_nav",
  "reactbits_tilted_card",
  "reactbits_masonry",
  "reactbits_glass_surface",
  "reactbits_dome_gallery",
  "reactbits_chroma_grid",
  "reactbits_folder",
  "reactbits_staggered_menu",
  "reactbits_model_viewer",
  "reactbits_lanyard",
  "reactbits_profile_card",
  "reactbits_dock",
  "reactbits_gooey_nav",
  "reactbits_pixel_card",
  "reactbits_carousel",
  "reactbits_spotlight_card",
  "reactbits_border_glow",
  "reactbits_flying_posters",
  "reactbits_card_swap",
  "reactbits_glass_icons",
  "reactbits_decay_card",
  "reactbits_flowing_menu",
  "reactbits_elastic_slider",
  "reactbits_counter",
  "reactbits_infinite_menu",
  "reactbits_stepper",
  "reactbits_bounce_cards",
  "gsap_ui_flip",
  "gsap_ui_draggable",
  "gsap_ui_inertia",
  "gsap_ui_observer",
  "gsap_ui_splittext",
  "gsap_svg_drawsvg",
  "gsap_svg_morphsvg",
  "gsap_svg_motionpath",
  "gsap_svg_motionpath_helper",
  "gsap_svg_draggable_inertia",
  "readdy_hover_cards",
  "readdy_cursor_widgets",
  "readdy_click_blocks",
];

const BG_KEYS = [
  "bg_gdemo_flip",
  "bg_gdemo_draggable",
  "bg_gdemo_inertia",
  "bg_gdemo_physics2d",
  "bg_gdemo_observer",
  "bg_gdemo_morphsvg",
  "bg_magic_flickering_grid",
  "bg_magic_animated_grid_pattern",
  "bg_magic_retro_grid",
  "bg_magic_ripple",
  "bg_magic_dot_pattern",
  "bg_magic_grid_pattern",
  "bg_magic_hexagon_pattern",
  "bg_magic_striped_pattern",
  "bg_magic_interactive_grid",
  "bg_magic_light_rays",
  "bg_kokonut_beams",
  "bg_kokonut_background_paths",
  "bg_kokonut_shapes_hero",
  "bg_kokonut_flow_field",
  "bg_motion_ticker",
  "bg_motion_scroll",
  "bg_motion_heros",
  "bg_motion_cursor",
  "bg_motion_carousel",
];

/** Map each catalog key to a recipe id (unique per row; GSAP SVG rows are distinct). */
const ELEM_RECIPE = {};
const pool = [
  "flipY",
  "stack3",
  "glassSheen",
  "ringsDual",
  "glowSpot",
  "tweetMq",
  "bentoK",
  "spotCone",
  "currency",
  "fan3",
  "pillMorph",
  "dock6",
  "tabGlide",
  "layers4",
  "searchList",
  "drawerSlide",
  "upload",
  "orbitPick",
  "teamDock",
  "loaderSpin",
  "particles",
  "v0Pulse",
  "gradShimmer",
  "magnetTilt",
  "holdArc",
  "social3",
  "kbd",
  "toggleKnob",
  "slideTextMq",
  "mqA",
  "termA",
  "videoPulse",
  "bentoM",
  "listA",
  "dock7",
  "globeDots",
  "mqTweet",
  "orbitMany",
  "orbitRing",
  "cloud",
  "lensBand",
  "arrowPulse",
  "cursorDots",
  "blurLayers",
  "listB",
  "scrollStack",
  "dock5",
  "bentoR",
  "circGallery",
  "reflectBand",
  "pillNav",
  "stack5",
  "glassLiquid",
  "pillB",
  "tiltCard",
  "masonry8",
  "glassPanel",
  "orbitDome",
  "chromaFlash",
  "folder3d",
  "staggerDock",
  "spinCube",
  "lanyardPath",
  "profileFan",
  "dock6b",
  "gooeyBlobs",
  "pixelGrid",
  "fan5",
  "spotPulse",
  "borderBeam",
  "posterFan",
  "cardSwap2",
  "glassIcons",
  "decayFlick",
  "waveDock",
  "elasticBar",
  "digitTick",
  "mqInf",
  "stepDots",
  "bounceStack",
  "flipX",
  "dragBox",
  "inertiaSlide",
  "observerScrub",
  "splitChars",
  "drawSvgZig",
  "morphBlob",
  "motionPathDot",
  "pathHelperDemo",
  "dragOnPath",
  "hoverLift",
  "cursorGlow",
  "clickRipple",
];

ELEMENT_KEYS.forEach((k, i) => {
  if (k === "gsap_svg_drawsvg") ELEM_RECIPE[k] = "drawSvgZig";
  else if (k === "gsap_svg_morphsvg") ELEM_RECIPE[k] = "morphBlob";
  else if (k === "gsap_svg_motionpath") ELEM_RECIPE[k] = "motionPathDot";
  else if (k === "gsap_svg_motionpath_helper") ELEM_RECIPE[k] = "pathHelperDemo";
  else if (k === "gsap_svg_draggable_inertia") ELEM_RECIPE[k] = "dragOnPath";
  else ELEM_RECIPE[k] = pool[i % pool.length];
});

/** reactbits.dev/text-animations — liveKind → recipe (not in ELEMENT_KEYS pool). */
Object.assign(ELEM_RECIPE, {
  reactbits_text_split: "rbSplitLift",
  reactbits_text_blur: "rbBlurReveal",
  reactbits_text_circular: "rbCircularText",
  reactbits_text_count_up: "rbCountUpLite",
  reactbits_text_curved_loop: "rbCurvedLoopText",
  reactbits_text_decrypted: "rbDecryptText",
  reactbits_text_falling: "rbFallingChars",
  reactbits_text_fuzzy: "rbFuzzyText",
  reactbits_text_glitch: "rbGlitchRgb",
  reactbits_text_gradient: "rbGradientSweepText",
  reactbits_text_rotating: "rbRotatingPhrases",
  reactbits_text_scrambled: "rbScrambleHover",
  reactbits_text_typewriter: "rbTypewriterCaret",
});

const BG_RECIPE = {};
const bgPool = [
  "flipCells",
  "pillDrag",
  "spinDecay",
  "ballsUp",
  "parallax2",
  "morphBg",
  "gridFlicker",
  "scanLines",
  "retroPersp",
  "rippleRings",
  "dotDrift",
  "lineGridMove",
  "hexSparkle",
  "stripesDiag",
  "gridPointer",
  "lightCone",
  "beamsWash",
  "svgLanes",
  "shapeBlobs",
  "flowArrows",
  "tickerText",
  "parallaxStack",
  "heroWash",
  "cursorGlowBg",
  "stripCarousel",
];
BG_KEYS.forEach((k, i) => {
  BG_RECIPE[k] = bgPool[i % bgPool.length];
});

const HELPERS = String.raw`
function K(fn){return function(){try{fn();}catch(e){}}}
function needG(host){
  var g=w.gsap;
  if(!g||!g.to){host.innerHTML='<div style="padding:10px;font-size:.65rem;color:var(--muted);text-align:center">GSAP</div>';return null;}
  return g;
}
function killAll(g,targets){return K(function(){g.killTweensOf(targets);});}

function mq(host,g,txt,dur){
  host.innerHTML='<div style="overflow:hidden;height:100%;display:flex;align-items:center;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)"><div class="_mq" style="display:flex;white-space:nowrap;gap:1.4rem;font-size:.58rem;font-weight:800;color:var(--cyan)"><span>'+txt+txt+'</span></div></div>';
  var row=host.querySelector("._mq"),tw=g.to(row,{xPercent:-50,duration:dur,ease:"none",repeat:-1});
  return K(function(){tw.kill();});
}
function dock(host,g,n,gap){
  host.innerHTML='<div style="display:flex;height:100%;padding-bottom:10px;align-items:flex-end;justify-content:center;gap:'+gap+'px"></div>';
  var row=host.firstElementChild,ds=[],i;
  for(i=0;i<n;i++){var d=document.createElement("div");d.style.cssText="width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--accent))";row.appendChild(d);ds.push(d);}
  var tl=g.timeline({repeat:-1});tl.to(ds,{y:"-=11",stagger:.04,duration:.32}).to(ds,{y:"+=11",stagger:.04,duration:.44,ease:"bounce.out"});
  return K(function(){tl.kill();g.killTweensOf(ds);});
}
function flipAxis(host,g,ax){
  host.innerHTML='<div style="perspective:480px;height:100%;display:flex;align-items:center;justify-content:center"><div class="_ff" style="width:74%;height:50px;border-radius:9px;background:linear-gradient(135deg,rgba(124,156,255,.5),rgba(56,189,248,.35));border:1px solid rgba(255,255,255,.1);transform-style:preserve-3d"/></div>';
  var el=host.querySelector("._ff"),p=ax==="x"?"rotationX":"rotationY",tl=g.timeline({repeat:-1,repeatDelay:.35}),a={},b={};a[p]=180;b[p]=0;a.duration=b.duration=.95;a.ease=b.ease="power3.inOut";tl.to(el,a).to(el,b);
  return K(function(){tl.kill();});
}
function bento(host,g,key){
  var L=key==="k"?[["38%28","10%","10%"],["38%28","52%","10%"],["38%40","10%","42%"],["38%40","52%","40%"]]:key==="r"?[["30%38","12%","10%"],["30%38","52%","10%"],["30%42","12%","44%"],["30%42","52%","42%"]]:[["42%36","8%","10%"],["26%36","54%","10%"],["28%44","8%","42%"],["36%44","44%","40%"]];
  var u,h="";for(u=0;u<4;u++){var wh=L[u][0].split("%");h+='<div class="_bx" style="position:absolute;top:'+L[u][2]+";left:"+L[u][1]+";width:"+wh[0]+"%;height:"+wh[1]+'%;border-radius:7px;background:rgba(124,156,255,.24);border:1px solid rgba(255,255,255,.08)"></div>';}
  host.innerHTML=h;var cells=g.utils.toArray(host.querySelectorAll("._bx")),tl=g.timeline({repeat:-1});
  tl.fromTo(cells,{scale:.5,opacity:0},{scale:1,opacity:1,stagger:.08,duration:.42,ease:"back.out(1.35)"}).to(cells,{y:"-=2",stagger:.04,duration:.22}).to(cells,{y:"+=2",duration:.3});
  return K(function(){tl.kill();});
}
function orbit(host,g,cnt,r,spd){
  host.innerHTML='<div style="position:relative;margin:12px auto;width:'+(r*2)+'px;height:'+(r*2)+'px"></div>';
  var w=host.firstElementChild,i,aa;
  for(i=0;i<cnt;i++){var d=document.createElement("div");d.style.cssText="position:absolute;top:50%;left:50%;margin:-5px;width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--pink))";aa=(i/cnt)*Math.PI*2-Math.PI/2;g.set(d,{x:Math.cos(aa)*r,y:Math.sin(aa)*r*.88});w.appendChild(d);}
  var tw=g.to(w,{rotation:360,duration:spd,repeat:-1,ease:"linear"});
  return K(function(){tw.kill();});
}
function listLines(host,g,n,hue){
  host.innerHTML="";var r,row,br,hc=typeof hue==="number"?"hsl("+hue+",70%,65%)":hue;
  for(r=0;r<n;r++){row=document.createElement("div");row.style.cssText="height:8px;margin:6px 8px;border-radius:3px;background:rgba(255,255,255,.07);overflow:hidden;width:"+(32+(r*17)%48)+"%";row.innerHTML='<div style="height:100%;width:26%;background:'+hc+'"></div>';host.appendChild(row);br=row.firstElementChild;g.to(br,{xPercent:140,repeat:-1,duration:1.4+r*.06,repeatDelay:.5,ease:"power2.inOut",delay:r*.09});}
  return K(function(){g.killTweensOf(host.querySelectorAll("div>div:first-child"));});
}
function fan(host,g,n){
  host.innerHTML="";var cols=["#7c9cff44","#38bdf844","#e879f944"],cards=[],j;
  n=Math.max(2,Math.min(n,5));for(j=0;j<n;j++){var c=document.createElement("div");c.style.cssText="position:absolute;top:40%;margin-top:-26px;width:56%;height:52px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(125deg,#fff1,"+cols[j%3]+")";g.set(c,{left:14+j*10+"%",rotation:-5+j*8,transformOrigin:"50% 100%"});host.appendChild(c);cards.push(c);}
  host.style.perspective="400px";var tl=g.timeline({repeat:-1,repeatDelay:.4});tl.to(cards,{rotationX:28,y:-4,stagger:.05,duration:.34}).to(cards,{rotationX:0,y:3,stagger:.06,duration:.5,ease:"elastic.out(1,.55)"});
  return K(function(){tl.kill();});
}
function stack(host,g,n,sh){
  host.innerHTML="";sh=sh||4.2;var i,ls=[];for(i=0;i<n;i++){var el=document.createElement("div");el.style.cssText="position:absolute;top:"+(5+i*sh)+"%;left:"+(5+i*(sh+.9))+"%;width:56%;height:48px;border-radius:9px;border:1px solid rgba(255,255,255,.08);background:linear-gradient(130deg,rgba(124,156,255,"+(.12+i*.08)+"),transparent)";host.appendChild(el);ls.push(el);}
  var tl=g.timeline({repeat:-1});tl.to(ls,{y:"-=8",stagger:.07,duration:.3}).to(ls,{y:"+=8",stagger:.07,duration:.42});
  return K(function(){tl.kill();});
}
function pillMorph(host,g){
  host.innerHTML='<div style="position:relative;margin:18px 12px;height:34px;border-radius:999px;background:#171926;border:1px solid rgba(255,255,255,.08)"><div class="_pl" style="position:absolute;top:3px;left:5px;height:28px;width:44px;background:linear-gradient(135deg,#7c9cffaa,#38bdf8aa);border-radius:999px"></div><div style="display:flex;font-size:.55rem;height:100%;align-items:center"><span style="flex:1;text-align:center;z-index:1">A</span><span style="flex:1;text-align:center;z-index:1">B</span><span style="flex:1;text-align:center;z-index:1">C</span></div></div>';
  var pl=host.querySelector("._pl"),tl=g.timeline({repeat:-1,repeatDelay:.45});tl.to(pl,{left:"32%",width:"38px",duration:.48}).to(pl,{left:"64%",width:"36px",duration:.46}).to(pl,{left:"6px",width:"44px",duration:.48});
  return K(function(){tl.kill();});
}
function tabGlide(host,g){
  host.innerHTML='<div style="position:relative;width:80%;margin:12px auto;height:36px;background:#12131a;border-radius:8px;border:1px solid rgba(255,255,255,.08)"><div class="_tg" style="position:absolute;top:3px;left:3px;width:30%;height:calc(100% - 6px);border-radius:6px;background:linear-gradient(135deg,rgba(124,156,255,.45),rgba(56,189,248,.28))"></div><div style="position:relative;z-index:1;display:flex;height:100%;font-size:.58rem"><span style="flex:1;display:flex;align-items:center;justify-content:center">A</span><span style="flex:1;display:flex;align-items:center;justify-content:center">B</span><span style="flex:1;display:flex;align-items:center;justify-content:center">C</span></div></div>';
  var gl=host.querySelector("._tg"),tl=g.timeline({repeat:-1,repeatDelay:.4});tl.to(gl,{left:"3px",duration:.28}).to(gl,{left:"34%",duration:.4,ease:"power2.inOut"}).to(gl,{left:"65%",duration:.4,ease:"power2.inOut"});
  return K(function(){tl.kill();});
}
function term(host,g,rows,col){
  var h='<div style="padding:6px 10px;font:600 .55rem ui-monospace,monospace;color:'+col+'">> log</div>',r,vv;
  for(r=0;r<rows;r++){vv=36+((r*29)%50);h+='<div class="_tb" style="height:10px;margin:4px 8px;width:'+vv+'%;border-radius:3px;background:rgba(255,255,255,.07);overflow:hidden"><div style="height:100%;width:30%;opacity:.5;background:'+col+'"></div></div>';}
  host.innerHTML=h;var bars=host.querySelectorAll("._tb div"),tl=g.timeline({repeat:-1});tl.to(bars,{xPercent:150,stagger:.12,duration:rows*.75,ease:"none",repeatDelay:0}).to({},{duration:0});
  return K(function(){tl.kill();g.killTweensOf(bars);});
}
function cloudDots(host,g,cnt){
  host.innerHTML="";var rnd=g.utils.random,dots=[],i;
  for(i=0;i<cnt;i++){var d=document.createElement("div");d.style.cssText="position:absolute;width:5px;height:5px;border-radius:50%;opacity:"+rnd(.35,.9)+";left:"+(6+((i*47)%82))+"%;top:"+(8+((i*31)%70))+"%";host.appendChild(d);dots.push(d);g.to(d,{x:rnd(-12,12),y:rnd(-18,-5),repeat:-1,yoyo:true,duration:rnd(.85,1.7)});}
  return K(function(){g.killTweensOf(dots);});
}
function videoMini(host,g){
  host.innerHTML='<div style="display:flex;height:100%;justify-content:center;align-items:center"><div style="width:48px;height:48px;border-radius:12px;background:#0f1220;border:1px solid rgba(255,255,255,.09);display:flex;align-items:center;justify-content:center;position:relative"><div style="width:0;height:0;border-top:8px solid transparent;border-bottom:8px solid transparent;border-left:12px solid var(--accent);margin-left:3px"></div><div class="_vp" style="position:absolute;inset:-6px;border:2px solid rgba(124,156,255,.35);border-radius:14px"></div></div></div>';
  var vp=host.querySelector("._vp"),tw=g.to(vp,{scale:1.06,opacity:.4,repeat:-1,yoyo:true,duration:.55});
  return K(function(){tw.kill();});
}
function drawSvgZig(host,g){
  host.innerHTML='<svg viewBox="0 0 100 48" width="100%" height="100%"><defs><linearGradient id="gZ"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#e879f9"/></linearGradient></defs><path class="_pzig" fill="none" stroke="url(#gZ)" stroke-width="3" d="M4 38 L28 12 L52 38 L76 10 L96 32"/></svg>';
  var p=host.querySelector("._pzig"),L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;var tl=g.timeline({repeat:-1});tl.to(p,{strokeDashoffset:0,duration:1.5,ease:"power2.inOut"}).to(p,{strokeDashoffset:L,duration:1,ease:"power2.in"},"+=.2");
  return K(function(){tl.kill();});
}
function morphBlob(host,g){
  host.innerHTML='<svg viewBox="0 0 100 52"><ellipse class="_e1" cx="50" cy="28" rx="26" ry="20" fill="rgba(56,189,248,.55)"/><ellipse class="_e2" cx="50" cy="28" rx="10" ry="36" opacity="0" fill="rgba(232,121,249,.55)"/></svg>';
  var e1=host.querySelector("._e1"),e2=host.querySelector("._e2"),tl=g.timeline({repeat:-1,repeatDelay:.3});tl.to(e1,{attr:{rx:36,ry:10},opacity:.25,duration:.8}).to(e2,{attr:{rx:22,ry:32},opacity:.9,duration:.8},"<").to(e1,{attr:{rx:26,ry:20},opacity:1}).to(e2,{attr:{rx:10,ry:36},opacity:0});
  return K(function(){tl.kill();});
}
function motionPathDot(host,g){
  var d="M8 40 Q 50 8 92 36";
  host.innerHTML='<svg viewBox="0 0 100 48" width="100%" height="100%"><path class="_mp" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="1.5" d="'+d+'"/><circle class="_md" r="4.5" fill="#fef3c7"/></svg>';
  var path=host.querySelector("._mp"),dot=host.querySelector("._md"),len=path.getTotalLength(),o={t:0},tl=g.to(o,{t:1,repeat:-1,duration:2.2,ease:"none",onUpdate:function(){var pt=path.getPointAtLength(o.t*len);dot.setAttribute("cx",pt.x.toFixed(2));dot.setAttribute("cy",pt.y.toFixed(2));}});
  return K(function(){tl.kill();});
}
function pathHelperDemo(host,g){
  host.innerHTML='<svg viewBox="0 0 100 48" width="100%"><path class="_ph" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3" d="M6 24 C 30 6, 70 42, 94 22"/><line class="_ln" x1="6" y1="24" x2="22" y2="18" stroke="#38bdf8" stroke-width="2"/></svg>';
  var ln=host.querySelector("._ln"),tl=g.timeline({repeat:-1,yoyo:true});tl.to(ln,{attr:{x2:40,y2:8,x1:20,y1:30},duration:.9,ease:"sine.inOut"});
  return K(function(){tl.kill();});
}
function dragOnPath(host,g){
  var d="M10 38 C 35 8, 65 8, 90 38";
  host.innerHTML='<svg viewBox="0 0 100 48" width="100%"><path fill="none" stroke="rgba(124,156,255,.4)" stroke-width="1.5" d="'+d+'"/><circle class="_dh" r="5" fill="linear-gradient(135deg,#7c9cff,#e879f9)"/></svg>';
  var path=host.querySelector("path"),dot=host.querySelector("._dh"),len=path.getTotalLength(),o={t:0},tl=g.to(o,{t:1,repeat:-1,yoyo:true,duration:1.8,ease:"power2.inOut",onUpdate:function(){var pt=path.getPointAtLength(o.t*len);dot.setAttribute("cx",pt.x);dot.setAttribute("cy",pt.y);}});
  return K(function(){tl.kill();});
}
function splitChars(host,g,txt){
  txt=(txt||"MOOD").slice(0,6);host.innerHTML='<div style="display:flex;justify-content:center;align-items:center;height:100%;gap:6px;font-size:1rem;font-weight:800;color:var(--cyan)">'+txt.split("").map(function(ch){return"<span>"+(ch===" "?"&nbsp;":ch)+"</span>";}).join("")+"</div>";
  var sp=host.querySelectorAll("span"),tl=g.timeline({repeat:-1});tl.fromTo(sp,{y:14,opacity:0},{y:0,opacity:1,stagger:.06,duration:.28,ease:"back.out(1.4)"}).to(sp,{y:-5,repeat:-1,yoyo:true,stagger:.04,duration:.4,ease:"sine.inOut",delay:.1});
  return K(function(){tl.kill();g.killTweensOf(sp);});
}
function dragBox(host,g){
  host.innerHTML='<div class="_db" style="width:68px;height:68px;margin:10px auto;border-radius:10px;background:linear-gradient(135deg,#7c9cff33,#38bdf833);cursor:grab"></div>';
  var b=host.querySelector("._db"),tw=g.to(b,{x:22,y:-8,rotation:4,repeat:-1,yoyo:true,duration:.85,ease:"sine.inOut"});
  return K(function(){tw.kill();});
}
function inertiaSlide(host,g){
  host.innerHTML='<div style="width:72%;margin:22px auto;height:36px;border-radius:8px;border:1px solid rgba(255,255,255,.1);background:#141522"></div>';
  var bx=host.firstElementChild,tl=g.timeline({repeat:-1});tl.to(bx,{x:48,duration:.4,ease:"power3.out"}).to(bx,{x:-8,duration:.85,ease:"elastic.out(1,.38)"}).to(bx,{x:0,duration:.28,ease:"power2.inOut"},'+=.15');
  return K(function(){tl.kill();});
}
function observerScrub(host,g){
  host.innerHTML='<div style="position:relative;height:100%"><div style="margin-top:48px;height:2px;background:rgba(148,163,184,.3)"></div><div class="_os" style="position:absolute;top:34px;width:38%;height:18px;background:linear-gradient(90deg,var(--cyan),transparent);opacity:.55;border-radius:2px"></div></div>';
  var os=host.querySelector("._os"),tw=g.fromTo(os,{left:"-4%"},{left:"62%",repeat:-1,duration:2.6,ease:"none"});
  return K(function(){tw.kill();});
}
function rbSafeTitle(title,fallback,max){
  var t=String(title||fallback||"MOOD").replace(/[<>&]/g,"").trim();
  return t.slice(0,max||6)||fallback||"MOOD";
}
function rbSplitLift(host,g,title){
  var txt=rbSafeTitle(title,"SPLIT",6),parts=txt.split("").map(function(ch){return'<span style="display:inline-block">'+(ch===" "?"&nbsp;":ch)+"</span>";}).join("");
  host.innerHTML='<div style="display:flex;justify-content:center;align-items:center;height:100%;gap:2px;font-size:.82rem;font-weight:800;color:var(--cyan)">'+parts+"</div>";
  var sp=host.querySelectorAll("span"),tl=g.timeline({repeat:-1,repeatDelay:.42});
  tl.fromTo(sp,{x:-18,opacity:0},{x:0,opacity:1,stagger:.06,duration:.32,ease:"power3.out"}).to(sp,{y:-3,repeat:-1,yoyo:true,stagger:.04,duration:.48,ease:"sine.inOut"},"+=.12");
  return K(function(){tl.kill();g.killTweensOf(sp);});
}
function rbBlurReveal(host,g,title){
  var t=rbSafeTitle(title,"Blur",8);
  host.innerHTML='<div class="_brb" style="text-align:center;font-size:.84rem;font-weight:800;color:var(--cyan);will-change:filter,opacity">'+t+"</div>";
  var el=host.querySelector("._brb"),tl=g.timeline({repeat:-1,repeatDelay:.75});
  tl.fromTo(el,{filter:"blur(9px)",opacity:.15},{filter:"blur(0px)",opacity:1,duration:1.05,ease:"power2.out"}).to(el,{filter:"blur(7px)",opacity:.25,duration:.82,ease:"power2.in"});
  return K(function(){tl.kill();});
}
function rbCircularText(host,g,title){
  var txt=rbSafeTitle(title,"ORBIT",8),n=Math.max(1,txt.length),R=34,cx=46,cy=46,i,s="";
  s+='<div style="position:relative;width:96px;height:96px;margin:2px auto">';
  s+='<div class="_ax" style="position:absolute;left:'+cx+"px;top:"+cy+'px;width:1px;height:1px">';
  for(i=0;i<n;i++){var deg=(i/n)*360-90;s+='<span style="position:absolute;left:0;top:0;font-size:10px;font-weight:800;color:#7c9cff;line-height:1;transform:rotate('+deg+"deg) translateY(-"+R+'px);transform-origin:0 0">'+txt[i]+"</span>";}
  s+="</div></div>";
  host.innerHTML=s;var ax=host.querySelector("._ax"),tw=g.to(ax,{rotation:360,duration:11,repeat:-1,ease:"linear",transformOrigin:"0 0"});
  return K(function(){tw.kill();});
}
function rbCountUpLite(host,g){
  host.innerHTML='<div style="text-align:center;font-size:1.05rem;font-weight:900;font-variant-numeric:tabular-nums;color:var(--accent)"><span class="_cu">0</span></div>';
  var el=host.querySelector("._cu"),o={v:0},tw=g.to(o,{v:142,repeat:-1,repeatDelay:.55,duration:1.65,ease:"power2.out",onUpdate:function(){el.textContent=String(o.v|0);}});
  return K(function(){tw.kill();});
}
function rbCurvedLoopText(host,g){
  var uid="tp"+((Math.random()*1e9)|0);
  host.innerHTML='<svg viewBox="0 0 140 44" width="100%" height="100%"><defs><path id="'+uid+'" d="M2,38 C42,2 98,2 138,38" fill="none"/></defs><text font-size="8.5" fill="#a5b4fc"><textPath href="#'+uid+'">mood · motion · vibe · flow · </textPath></text></svg>';
  var tp=host.querySelector("textPath");
  if(!tp){return K(function(){});}
  var o={p:0},tw=g.to(o,{p:1,repeat:-1,duration:6,ease:"none",onUpdate:function(){tp.setAttribute("startOffset",o.p*60+"%");}});
  return K(function(){tw.kill();});
}
function rbDecryptText(host,g,title){
  var final=rbSafeTitle(title,"MOOD",6),chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",el,h=0,j,ph="";
  for(j=0;j<final.length;j++)ph+=chars[(Math.random()*chars.length)|0];
  host.innerHTML='<div class="_dcx" style="font-size:.7rem;font-weight:800;font-family:ui-monospace,monospace;color:var(--cyan);text-align:center;line-height:1.2">'+ph+"</div>";
  el=host.querySelector("._dcx");
  var iv=setInterval(function(){h++;var out="",k;for(k=0;k<final.length;k++)out+=h>16-k?final[k]:chars[(Math.random()*chars.length)|0];el.textContent=out;if(h>22){clearInterval(iv);}},85);
  return K(function(){clearInterval(iv);});
}
function rbFallingChars(host,g,title){
  var txt=rbSafeTitle(title,"DROP",5),parts=txt.split("").map(function(ch){return'<span style="display:inline-block">'+(ch===" "?"&nbsp;":ch)+"</span>";}).join("");
  host.innerHTML='<div style="display:flex;justify-content:center;align-items:flex-end;height:100%;gap:3px;font-size:.88rem;font-weight:800;color:var(--pink)">'+parts+"</div>";
  var sp=host.querySelectorAll("span"),tl=g.timeline({repeat:-1,repeatDelay:.5});
  tl.fromTo(sp,{y:-36,opacity:0,rotation:function(){return g.utils.random(-12,12);}},{y:0,opacity:1,stagger:.1,duration:.58,ease:"bounce.out"});
  return K(function(){tl.kill();g.killTweensOf(sp);});
}
function rbFuzzyText(host,g,title){
  var txt=rbSafeTitle(title,"FUZZ",5);
  host.innerHTML='<div class="_fzx" style="text-align:center;font-size:.92rem;font-weight:900;color:var(--pink)">'+txt+"</div>";
  var el=host.querySelector("._fzx"),o={n:0},tw=g.to(o,{n:1,repeat:-1,duration:.08,ease:"none",onRepeat:function(){el.style.transform="translate("+(Math.random()*5-2.5)+"px,"+(Math.random()*4-2)+"px)";}});
  return K(function(){tw.kill();el.style.transform="";});
}
function rbGlitchRgb(host,g,title){
  var t=rbSafeTitle(title,"GLITCH",6);
  host.innerHTML='<div style="position:relative;text-align:center;font-weight:900;font-size:.78rem;height:100%;display:flex;align-items:center;justify-content:center"><span class="_g0" style="color:#f8fafc">'+t+'</span><span class="_g1" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#22d3ee;mix-blend-mode:screen;opacity:.72">'+t+'</span><span class="_g2" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#e879f9;mix-blend-mode:screen;opacity:.72">'+t+"</span></div>";
  var g1=host.querySelector("._g1"),g2=host.querySelector("._g2"),tl=g.timeline({repeat:-1});
  tl.to(g1,{x:4,y:-1,duration:.05}).to(g1,{x:-5,y:2,duration:.05}).to(g1,{x:0,y:0,duration:.04}).to(g2,{x:-4,y:1,duration:.05},"<");
  return K(function(){tl.kill();});
}
function rbGradientSweepText(host,g,title){
  var t=rbSafeTitle(title,"shine",10);
  host.innerHTML='<div style="text-align:center"><span class="_gsw" style="display:inline-block;font-size:.84rem;font-weight:900;background:linear-gradient(95deg,#22d3ee,#e879f9,#7c9cff,#22d3ee);background-size:280% 100%;background-position:0% 50%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">'+t+"</span></div>";
  var el=host.querySelector("._gsw");g.set(el,{backgroundPosition:"0% 50%"});var tw=g.to(el,{backgroundPosition:"100% 50%",repeat:-1,duration:2.4,yoyo:true,ease:"sine.inOut"});
  return K(function(){tw.kill();});
}
function rbRotatingPhrases(host,g){
  var phrases=["motion","mood","flow"],ix=0;
  host.innerHTML='<div style="perspective:260px;height:100%;display:flex;align-items:center;justify-content:center"><div class="_rp" style="transform-style:preserve-3d;font-weight:800;font-size:.72rem;color:var(--cyan);text-align:center">'+phrases[0]+"</div></div>";
  var el=host.querySelector("._rp");
  g.set(el,{transformPerspective:320});
  var tl=g.timeline({repeat:-1,repeatDelay:.55});
  tl.to(el,{rotationX:-88,duration:.28,ease:"power2.in"}).call(function(){ix=(ix+1)%phrases.length;el.textContent=phrases[ix];}).to(el,{rotationX:0,duration:.34,ease:"power2.out"});
  return K(function(){tl.kill();});
}
function rbScrambleHover(host,g,title){
  var lab=rbSafeTitle(title,"wave",10);
  host.innerHTML='<div class="_sh0" style="text-align:center;font-weight:800;font-size:.76rem;letter-spacing:.06em;color:var(--accent)">'+lab+"</div>";
  var el=host.querySelector("._sh0"),last=0,mv=function(){var n=Date.now();if(n-last<72)return;last=n;g.to(el,{skewX:g.utils.random(-9,9),x:g.utils.random(-3,3),duration:.12,yoyo:true,repeat:1,ease:"none"});};
  host.addEventListener("pointermove",mv);
  return K(function(){host.removeEventListener("pointermove",mv);g.killTweensOf(el);});
}
function rbTypewriterCaret(host,g,title){
  var full=rbSafeTitle(title,"Flow",7);
  host.innerHTML='<div style="display:flex;justify-content:center;align-items:center;height:100%;font-size:.74rem;font-weight:700;white-space:nowrap"><span class="_tw"></span><span class="_ca" style="display:inline-block;width:2px;height:.9em;background:var(--cyan);margin-left:2px"></span></div>';
  var twEl=host.querySelector("._tw"),ca=host.querySelector("._ca"),ix=0,id=setInterval(function(){ix=(ix+1)%(full.length+5);twEl.textContent=full.slice(0,Math.min(ix,full.length));},200);
  var cp=g.to(ca,{opacity:.15,repeat:-1,yoyo:true,duration:.4});
  return K(function(){clearInterval(id);cp.kill();});
}
`;

const RECIPE_IMPL = {
  flipY: "return flipAxis(host,g,'y');",
  flipX: "return flipAxis(host,g,'x');",
  stack3: "return stack(host,g,3,4.8);",
  glassSheen:
    'host.innerHTML=\'<div style="width:76%;margin:12px auto;height:54px;border-radius:12px;background:rgba(124,156,255,.08);border:1px solid rgba(255,255,255,.12);overflow:hidden;position:relative"><div class="_sh" style="position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.25)52%,transparent 66%)"/></div>\';var s=host.querySelector("._sh"),tw=g.fromTo(s,{xPercent:-50},{xPercent:50,repeat:-1,duration:1.7,ease:"power2.inOut"});return K(function(){tw.kill();});',
  ringsDual:
    'host.innerHTML=\'<svg width="86%" style="margin:10px auto;display:block" viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="none" stroke="rgba(56,189,248,.5)" stroke-width="4"/><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(232,121,249,.45)" stroke-width="2.5" stroke-dasharray="40 120"/></svg>\';var c=host.querySelectorAll("circle"),t1=g.to(c[0],{rotation:360,transformOrigin:"50% 50%",duration:3.2,repeat:-1,ease:"linear"}),t2=g.to(c[1],{rotation:-360,transformOrigin:"50% 50%",duration:4.6,repeat:-1,ease:"linear"});return K(function(){t1.kill();t2.kill();});',
  glowSpot:
    'host.innerHTML=\'<div style="position:relative;width:88%;height:70px;margin:6px auto;border-radius:10px;background:#151722;overflow:hidden;border:1px solid rgba(255,255,255,.08)"><div class="_gx" style="position:absolute;width:100px;height:100px;margin:-50px;background:radial-gradient(circle,rgba(56,189,248,.75),transparent 70%);mix-blend-mode:screen"></div></div>\';var gx=host.querySelector("._gx"),mv=function(ev){var r=host.getBoundingClientRect();gx.style.left=ev.clientX-r.left-50+"px";gx.style.top=ev.clientY-r.top-50+"px";};host.addEventListener("pointermove",mv);return K(function(){host.removeEventListener("pointermove",mv);});',
  tweetMq: 'return mq(host,g,"Post · ",6.2);',
  bentoK: "return bento(host,g,'k');",
  spotCone:
    'host.innerHTML=\'<div style="position:relative;margin:10px auto;width:88%;height:68px;border-radius:10px;background:#12131c;overflow:hidden"><div class="_sc" style="position:absolute;width:160%;height:160%;left:-30%;top:-30%;opacity:.5;background:conic-gradient(from 0deg,transparent,hsla(220,90%,70%,.35),transparent)"></div></div>\';var sc=host.querySelector("._sc"),tw=g.to(sc,{rotation:360,duration:7,repeat:-1,ease:"linear"});return K(function(){tw.kill();});',
  currency:
    'host.innerHTML=\'<div style="display:flex;height:100%;align-items:center;justify-content:center;gap:10px;font-weight:800;color:var(--accent)"><span>€</span><div class="_cx" style="width:40px;height:3px;background:linear-gradient(90deg,var(--cyan),transparent)"></div><span>$</span></div>\';var cx=host.querySelector("._cx"),tw=g.fromTo(cx,{x:-20,opacity:0},{x:52,opacity:1,duration:.75,repeat:-1,repeatDelay:.55,ease:"power2.out"});return K(function(){tw.kill();});',
  fan3: "return fan(host,g,3);",
  pillMorph: "return pillMorph(host,g);",
  dock6: "return dock(host,g,6,10);",
  tabGlide: "return tabGlide(host,g);",
  layers4: "return stack(host,g,4,5.2);",
  searchList: "return listLines(host,g,5,210);",
  drawerSlide:
    'host.innerHTML=\'<div style="position:relative;height:100%;overflow:hidden"><div class="_dr" style="position:absolute;top:12%;bottom:12%;width:70%;left:-72%;border-radius:9px;background:linear-gradient(135deg,#1a1c2e,#0f1018);border:1px solid rgba(124,156,255,.22)"/></div>\';var dr=host.querySelector("._dr"),tl=g.timeline({repeat:-1,repeatDelay:.4});tl.to(dr,{left:"6%",duration:.55,ease:"power3.out"}).to(dr,{left:"-72%",duration:.48,ease:"power3.in"},\'+=.3\');return K(function(){tl.kill();});',
  upload:
    'host.innerHTML=\'<div style="margin:18px auto;width:72%;height:50px;border:2px dashed rgba(148,163,184,.4);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="_up" style="width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:12px solid var(--cyan)"></div></div>\';var u=host.querySelector("._up"),tl=g.timeline({repeat:-1});tl.to(u,{y:-6,opacity:.5,duration:.45}).to(u,{y:0,opacity:1,duration:.55,ease:"bounce.out"});return K(function(){tl.kill();});',
  orbitPick: "return orbit(host,g,8,30,4.2);",
  teamDock: "return dock(host,g,8,9);",
  loaderSpin:
    'host.innerHTML=\'<svg viewBox="0 0 44 44" width="64" style="margin:18px auto;display:block"><circle cx="22" cy="22" r="16" fill="none" stroke="rgba(124,156,255,.85)" stroke-width="4" stroke-dasharray="36 88"/></svg>\';var c=host.querySelector("circle"),tw=g.to(c,{rotation:360,transformOrigin:"50% 50%",duration:.85,repeat:-1,ease:"linear"});return K(function(){tw.kill();});',
  particles:
    'host.innerHTML=\'<div style="position:relative;width:84%;height:40px;margin:16px auto;border-radius:10px;background:#151722;border:1px solid rgba(255,255,255,.07)"></div>\';var w=host.firstElementChild,ps=[],k;for(k=0;k<12;k++){var p=document.createElement("div");p.style.cssText="position:absolute;top:50%;left:50%;width:4px;height:4px;border-radius:50%;background:"+["#7c9cff","#22d3ee","#e879f9","#bef264"][k%4];w.appendChild(p);ps.push(p);}var tl=g.timeline({repeat:-1,repeatDelay:.55});tl.to(ps,{x:function(){return (Math.random()-.5)*100;},y:function(){return -48-Math.random()*36;},opacity:0,stagger:.016,duration:.75,ease:"power2.out"}).set(ps,{x:0,y:0,opacity:1});return K(function(){tl.kill();});',
  v0Pulse:
    'host.innerHTML=\'<div style="width:76%;margin:20px auto;height:38px;border-radius:9px;background:linear-gradient(135deg,#1e293b,#0f172a);border:1px solid rgba(56,189,248,.35);display:flex;align-items:center;justify-content:center;font-size:.58rem;font-weight:700;color:var(--cyan)">V0</div>\';var b=host.firstElementChild,tl=g.timeline({repeat:-1,yoyo:true});tl.to(b,{boxShadow:"0 0 22px rgba(56,189,248,.45)",scale:1.03,duration:.55}).to(b,{boxShadow:"none",scale:1,duration:.6});return K(function(){tl.kill();});',
  gradShimmer:
    'host.innerHTML=\'<div style="width:78%;margin:18px auto;height:40px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,.1);position:relative;background:#12131c"><div class="_gs" style="position:absolute;inset:0;background:linear-gradient(100deg,transparent,rgba(232,121,249,.35),transparent)"></div></div>\';var gs=host.querySelector("._gs"),tw=g.to(gs,{xPercent:180,repeat:-1,duration:1.35,ease:"power2.inOut"});return K(function(){tw.kill();});',
  magnetTilt:
    'host.innerHTML=\'<div style="display:flex;height:100%;justify-content:center;align-items:center"><div class="_mg" style="width:64px;height:44px;border-radius:8px;background:linear-gradient(135deg,#7c9cff33,#22d3ee33);border:1px solid rgba(255,255,255,.12)"></div></div>\';var m=host.querySelector("._mg"),tw=g.to(m,{rotation:-6,x:-4,repeat:-1,yoyo:true,duration:.7,ease:"sine.inOut"});return K(function(){tw.kill();});',
  holdArc:
    'host.innerHTML=\'<svg width="72" height="72" style="margin:8px auto;display:block"><circle cx="36" cy="36" r="22" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="4"/><circle class="_ha" cx="36" cy="36" r="22" fill="none" stroke="url(#hg)" stroke-width="4" stroke-dasharray="70 70"/></svg><defs><linearGradient id="hg"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs>\';var ha=host.querySelector("._ha"),tw=g.fromTo(ha,{strokeDashoffset:70},{strokeDashoffset:0,duration:1.2,repeat:-1,ease:"power1.inOut"});return K(function(){tw.kill();});',
  social3:
    'host.innerHTML="";var i,or=[];for(i=0;i<3;i++){var o=document.createElement("div");o.style.cssText="position:absolute;top:42%;left:"+(22+i*22)+"%;width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--accent))";host.appendChild(o);or.push(o);}g.to(or,{y:-12,stagger:.06,repeat:-1,yoyo:true,duration:.44,ease:"power2.out"});return K(function(){g.killTweensOf(or);});',
  kbd:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%;gap:5px">\'+["⌘","K","↵"].map(function(x){return\'<div style="min-width:26px;padding:5px 7px;border-radius:5px;background:#1a1c2a;border:1px solid rgba(255,255,255,.1);font-size:.52rem;font-weight:700">\'+x+"</div>";}).join("")+"</div>";var ks=g.utils.toArray(host.firstElementChild.children),tl=g.timeline({repeat:-1});tl.to(ks,{y:-2,stagger:.06,duration:.18}).to(ks,{y:0,stagger:.06,duration:.32,ease:"bounce.out"});return K(function(){tl.kill();});',
  toggleKnob:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div style="position:relative;width:56px;height:28px;border-radius:999px;background:#1e2030;border:1px solid rgba(255,255,255,.1)"><div class="_kn" style="position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#7c9cff,#38bdf8)"></div></div></div>\';var kn=host.querySelector("._kn"),tl=g.timeline({repeat:-1,repeatDelay:.3});tl.to(kn,{left:"3px",duration:.22}).to(kn,{left:"31px",duration:.35,ease:"power2.inOut"});return K(function(){tl.kill();});',
  slideTextMq: 'return mq(host,g,"Slide · ",5.4);',
  mqA: 'return mq(host,g,"Magic · ",7.2);',
  termA: 'return term(host,g,4,"#bef264");',
  videoPulse: "return videoMini(host,g);",
  bentoM: "return bento(host,g,'m');",
  listA: "return listLines(host,g,6,199);",
  dock7: "return dock(host,g,7,11);",
  globeDots: "return cloudDots(host,g,22);",
  mqTweet: 'return mq(host,g,"Tweet · ",6.5);',
  orbitMany: "return orbit(host,g,11,36,5.5);",
  orbitRing: "return orbit(host,g,14,34,9);",
  cloud: "return cloudDots(host,g,26);",
  lensBand:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div style="position:relative;width:60px;height:60px;border-radius:50%;border:2px solid rgba(248,250,252,.35);overflow:hidden"><div class="_lb" style="position:absolute;top:42%;width:220%;height:16%;background:rgba(248,113,113,.7);mix-blend-mode:screen"></div></div></div>\';var lb=host.querySelector("._lb"),tw=g.to(lb,{xPercent:35,rotate:-5,repeat:-1,yoyo:true,duration:1.1,ease:"sine.inOut"});return K(function(){tw.kill();});',
  arrowPulse:
    'host.innerHTML=\'<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--accent)"><svg class="_ar" width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8h-6v8h-4v-8H4l8-8z"/></svg></div>\';var ar=host.querySelector("._ar"),tw=g.to(ar,{scale:1.15,opacity:.55,repeat:-1,yoyo:true,duration:.55});return K(function(){tw.kill();});',
  cursorDots:
    'host.innerHTML=\'<div style="position:relative;margin:24px auto;width:90%;height:36px"></div>\';var row=host.firstElementChild,ds=[],d;for(d=0;d<6;d++){var dt=document.createElement("div");dt.style.cssText="position:absolute;top:40%;left:"+(8+d*14)+"%;width:6px;height:6px;border-radius:50%;opacity:."+String(75-d*8)+";background:linear-gradient(135deg,var(--cyan),var(--pink))";row.appendChild(dt);ds.push(dt);}g.to(ds,{y:-10,stagger:-.03,repeat:-1,yoyo:true,duration:.62,ease:"sine.inOut"});return K(function(){g.killTweensOf(ds);});',
  blurLayers:
    'host.innerHTML="";var b,r=[];for(b=0;b<4;b++){var x=document.createElement("div");x.style.cssText="position:absolute;left:8%;top:"+(10+b*18)+"%;width:84%;height:12%;border-radius:6px;background:rgba(124,156,255,.1);filter:blur("+(b*.9)+"px)";host.appendChild(x);r.push(x);}var tl=g.timeline({repeat:-1});tl.to(r,{opacity:function(i){return i%2?.9:.25;},stagger:{each:.05,repeat:1,yoyo:true},duration:.65});return K(function(){tl.kill();g.killTweensOf(r);});',
  listB: "return listLines(host,g,10,270);",
  scrollStack: "return stack(host,g,5,4.6);",
  dock5: "return dock(host,g,5,12);",
  bentoR: "return bento(host,g,'r');",
  circGallery: "return orbit(host,g,9,32,7);",
  reflectBand:
    'host.innerHTML=\'<div style="position:relative;margin:16px auto;width:78%;height:42px;border-radius:9px;background:linear-gradient(135deg,#1b1d32,#0a0b12);overflow:hidden;border:1px solid rgba(255,255,255,.1)"><div class="_rf" style="position:absolute;top:-40%;left:-35%;width:45%;height:160%;opacity:.55;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent)"></div></div>\';var rf=host.querySelector("._rf"),tw=g.to(rf,{xPercent:260,repeat:-1,duration:1.55,ease:"power2.inOut"});return K(function(){tw.kill();});',
  pillNav: "return pillMorph(host,g);",
  stack5: "return stack(host,g,5,4.9);",
  glassLiquid:
    'host.innerHTML=\'<div style="width:74%;margin:12px auto;height:56px;border-radius:12px;background:rgba(124,156,255,.06);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.12);overflow:hidden"><div class="_li" style="position:absolute;inset:0;background:linear-gradient(110deg,transparent,rgba(255,255,255,.22),transparent)"></div></div>\';var li=host.querySelector("._li"),tw=g.fromTo(li,{xPercent:-45},{xPercent:45,repeat:-1,duration:1.65,ease:"power2.inOut"});return K(function(){tw.kill();});',
  pillB: "return pillMorph(host,g);",
  tiltCard:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_tc" style="width:72%;height:50px;border-radius:10px;background:linear-gradient(125deg,rgba(124,156,255,.22),rgba(232,121,249,.18));border:1px solid rgba(255,255,255,.1)"/></div>\';var tc=host.querySelector("._tc"),tl=g.timeline({repeat:-1,yoyo:true});tl.to(tc,{skewX:-6,rotation:-3,duration:.5}).to(tc,{skewX:5,rotation:4,duration:.55});return K(function(){tl.kill();});',
  masonry8:
    'host.innerHTML="";var mi,cells=[];for(mi=0;mi<8;mi++){var cell=document.createElement("div");cell.style.cssText="position:absolute;left:"+(5+(mi%3)*30)+"%;top:"+(6+((mi/3)|0)*22)+"%;width:26%;height:16%;border-radius:4px;background:hsl("+(180+mi*28)+",60%,45%,.28);border:1px solid rgba(255,255,255,.08)";host.appendChild(cell);cells.push(cell);}g.fromTo(cells,{scale:.4,opacity:0},{scale:1,opacity:1,stagger:.04,duration:.28,repeat:-1,repeatDelay:.4,yoyo:true});return K(function(){g.killTweensOf(cells);});',
  glassPanel: "return RECIPE_IMPL.glassLiquid(host,g);",
  orbitDome: "return orbit(host,g,10,28,11);",
  chromaFlash:
    'host.innerHTML="";var ci,ch=[];for(ci=0;ci<15;ci++){var ce=document.createElement("div");ce.style.cssText="position:absolute;left:"+(4+(ci%5)*18)+"%;top:"+(8+((ci/5)|0)*26)+"%;width:16%;height:18%;border-radius:3px;opacity:.15;background:hsl("+((ci*47)%360)+",85%,58%)";host.appendChild(ce);ch.push(ce);}var ctl=g.timeline({repeat:-1});ctl.to(ch,{opacity:function(){return g.utils.random(.15,.85);},stagger:{each:.03,repeat:1,yoyo:true},duration:.5});return K(function(){ctl.kill();g.killTweensOf(ch);});',
  folder3d:
    'host.innerHTML=\'<div style="display:flex;height:100%;justify-content:center;align-items:center;perspective:480px"><div style="width:48px;height:58px;background:linear-gradient(135deg,#23263d,#101118);border-radius:5px;border:1px solid rgba(255,255,255,.1)"></div><div class="_f2" style="width:48px;height:58px;margin-left:-26px;background:linear-gradient(135deg,#2d3250,#12141f);border-radius:5px;border:1px solid rgba(255,255,255,.12);transform-origin:left center"></div></div>\';var f2=host.querySelector("._f2"),tl=g.timeline({repeat:-1,repeatDelay:.35});tl.to(f2,{rotateY:-52,duration:.5,ease:"power2.inOut"}).to(f2,{rotateY:0,duration:.52,ease:"power2.out"});return K(function(){tl.kill();});',
  staggerDock: "return dock(host,g,7,13);",
  spinCube:
    'host.innerHTML=\'<div style="display:flex;height:100%;justify-content:center;align-items:center;perspective:500px"><div class="_scb" style="width:56px;height:56px;border-radius:8px;background:linear-gradient(145deg,#7c9cff44,#e879f944);border:1px solid rgba(255,255,255,.18)"/></div>\';var scb=host.querySelector("._scb"),tw=g.to(scb,{rotateY:360,duration:3.4,repeat:-1,ease:"linear"});return K(function(){tw.kill();});',
  lanyardPath:
    'host.innerHTML=\'<svg viewBox="0 0 72 72" width="64" style="margin:12px auto;display:block"><path class="_lnp" fill="none" stroke="url(#lg2)" stroke-width="3.2" d="M36 6 Q8 36 36 66 Q64 36 36 6"/><defs><linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs></svg>\';var p=host.querySelector("._lnp"),L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;var tl=g.timeline({repeat:-1});tl.to(p,{strokeDashoffset:0,duration:1.1,ease:"power2.inOut"}).to(p,{strokeDashoffset:L,duration:.8,ease:"power2.in"},\'+=.15\');return K(function(){tl.kill();});',
  profileFan: "return fan(host,g,3);",
  dock6b: "return dock(host,g,6,8);",
  gooeyBlobs: "return dock(host,g,9,6);",
  pixelGrid:
    'host.innerHTML="";var pi,px=[];for(pi=0;pi<20;pi++){var cell=document.createElement("div");cell.style.cssText="position:absolute;left:"+(4+(pi%5)*18)+"%;top:"+(8+((pi/5)|0)*14)+"%;width:14%;height:11%;border-radius:2px;background:rgba(124,156,255,.2);border:1px solid rgba(255,255,255,.07)";host.appendChild(cell);px.push(cell);}g.to(px,{opacity:function(){return g.utils.random(.12,1);},repeat:-1,yoyo:true,stagger:{each:.02,from:"random"},duration:.42});return K(function(){g.killTweensOf(px);});',
  fan5: "return fan(host,g,5);",
  spotPulse:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_spb" style="width:74%;height:48px;border-radius:9px;background:#12131a"></div></div>\';var spb=host.querySelector("._spb"),tl=g.timeline({repeat:-1});tl.to(spb,{boxShadow:"0 0 0 1px rgba(124,156,255,.5),0 0 20px rgba(56,189,248,.35)",duration:.5}).to(spb,{boxShadow:"0 0 0 1px rgba(232,121,249,.45),0 0 18px rgba(232,121,249,.32)",duration:.5});return K(function(){tl.kill();});',
  borderBeam:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_bb" style="width:74%;height:48px;border-radius:8px;background:#101118;position:relative"></div></div>\';var bb=host.querySelector("._bb"),tl=g.timeline({repeat:-1});tl.to(bb,{boxShadow:"0 0 0 1px rgba(56,189,248,.55),0 0 18px rgba(56,189,248,.3)",duration:.45}).to(bb,{boxShadow:"0 0 0 1px rgba(244,114,182,.55),0 0 16px rgba(244,114,182,.28)",duration:.45});return K(function(){tl.kill();});',
  posterFan: "return fan(host,g,4);",
  cardSwap2:
    'host.innerHTML="";var a=document.createElement("div"),b2=document.createElement("div");a.style.cssText=b2.style.cssText="position:absolute;top:30%;width:48%;height:50px;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(130deg,rgba(124,156,255,.25),rgba(56,189,248,.12))";a.style.left="12%";b2.style.left="40%";host.appendChild(a);host.appendChild(b2);var tl=g.timeline({repeat:-1});tl.to(a,{x:18,zIndex:2,duration:.4}).to(b2,{x:-18,duration:.4},"<").to([a,b2],{x:0,duration:.5,ease:"power2.inOut"},\'+=.2\');return K(function(){tl.kill();});',
  glassIcons:
    'host.innerHTML="";var gi,ic=[];for(gi=0;gi<3;gi++){var icn=document.createElement("div");icn.style.cssText="position:absolute;top:38%;left:"+(18+gi*26)+"%;width:20%;height:40px;border-radius:7px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 0 10px rgba(124,156,255,.2)";host.appendChild(icn);ic.push(icn);}g.to(ic,{y:-4,stagger:.07,repeat:-1,yoyo:true,duration:.5,ease:"sine.inOut"});return K(function(){g.killTweensOf(ic);});',
  decayFlick:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_dc" style="width:76%;height:48px;border-radius:9px;background:#141522;border:1px solid rgba(255,255,255,.1)"/></div>\';var dc=host.querySelector("._dc"),tl=g.timeline({repeat:-1});tl.to(dc,{opacity:.35,filter:"blur(1.5px)",duration:.55}).to(dc,{opacity:1,filter:"blur(0px)",duration:.85});return K(function(){tl.kill();});',
  waveDock: "return dock(host,g,6,14);",
  elasticBar:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_eb" style="width:72%;height:11px;border-radius:999px;background:linear-gradient(90deg,var(--cyan),var(--pink))"/></div>\';var eb=host.querySelector("._eb"),tl=g.timeline({repeat:-1,yoyo:true});tl.to(eb,{scaleX:1.4,duration:.5,ease:"elastic.out(1,.35)"}).to(eb,{scaleX:.65,duration:.45,ease:"elastic.in(1,.42)"});return K(function(){tl.kill();});',
  digitTick:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%;font-size:1.5rem;font-weight:900;color:var(--accent)"><span class="_dg">0</span></div>\';var dg=host.querySelector("._dg"),n=0,id=setInterval(function(){n=(n+1)%10;dg.textContent=String(n);},380);return K(function(){clearInterval(id);});',
  mqInf: 'return mq(host,g,"∞ · ",8);',
  stepDots:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%;gap:10px">\'+Array(4).fill(\'<div class="_sd" style="width:9px;height:9px;border-radius:50%;background:rgba(148,163,184,.3)"></div>\').join("")+"</div>";var sds=host.querySelectorAll("._sd"),si=0,ih=setInterval(function(){var j;for(j=0;j<sds.length;j++){sds[j].style.background=j===si?"linear-gradient(135deg,var(--cyan),var(--accent))":"rgba(148,163,184,.3)";sds[j].style.transform=j===si?"scale(1.2)":"scale(1)";}si=(si+1)%sds.length;},360);return K(function(){clearInterval(ih);});',
  bounceStack: "return stack(host,g,4,5.4);",
  drawSvgZig: "return drawSvgZig(host,g);",
  morphBlob: "return morphBlob(host,g);",
  motionPathDot: "return motionPathDot(host,g);",
  pathHelperDemo: "return pathHelperDemo(host,g);",
  dragOnPath: "return dragOnPath(host,g);",
  hoverLift:
    'host.innerHTML=\'<div style="display:flex;justify-content:center;align-items:center;height:100%"><div class="_hl" style="width:76%;height:50px;border-radius:10px;background:linear-gradient(135deg,#1e2133,#12131c);border:1px solid rgba(255,255,255,.1)"/></div>\';var hl=host.querySelector("._hl"),tl=g.timeline({repeat:-1,yoyo:true});tl.to(hl,{y:-6,boxShadow:"0 14px 24px rgba(124,156,255,.16)",duration:.52,ease:"power2.out"}).to(hl,{y:0,boxShadow:"none",duration:.55,ease:"power2.in"});return K(function(){tl.kill();});',
  cursorGlow:
    'host.innerHTML=\'<div style="position:relative;width:88%;height:64px;margin:8px auto;border-radius:10px;background:#12131c;overflow:hidden"><div class="_cg" style="position:absolute;width:120px;height:120px;margin:-60px;background:radial-gradient(circle,rgba(232,121,249,.55),transparent 68%)"></div></div>\';var cg=host.querySelector("._cg"),mv=function(ev){var r=host.getBoundingClientRect();cg.style.left=ev.clientX-r.left-60+"px";cg.style.top=ev.clientY-r.top-60+"px";};host.addEventListener("pointermove",mv);return K(function(){host.removeEventListener("pointermove",mv);});',
  rbSplitLift: "return rbSplitLift(host,g,title);",
  rbBlurReveal: "return rbBlurReveal(host,g,title);",
  rbCircularText: "return rbCircularText(host,g,title);",
  rbCountUpLite: "return rbCountUpLite(host,g,title);",
  rbCurvedLoopText: "return rbCurvedLoopText(host,g,title);",
  rbDecryptText: "return rbDecryptText(host,g,title);",
  rbFallingChars: "return rbFallingChars(host,g,title);",
  rbFuzzyText: "return rbFuzzyText(host,g,title);",
  rbGlitchRgb: "return rbGlitchRgb(host,g,title);",
  rbGradientSweepText: "return rbGradientSweepText(host,g,title);",
  rbRotatingPhrases: "return rbRotatingPhrases(host,g,title);",
  rbScrambleHover: "return rbScrambleHover(host,g,title);",
  rbTypewriterCaret: "return rbTypewriterCaret(host,g,title);",
  clickRipple:
    'host.innerHTML=\'<div style="position:relative;margin:14px auto;width:86%;height:54px;border-radius:10px;background:#141522;overflow:hidden;border:1px solid rgba(255,255,255,.08)"><div class="_cr" style="position:absolute;left:50%;top:50%;margin:-18px;width:36px;height:36px;border-radius:50%;border:2px solid rgba(56,189,248,.5)"></div></div>\';var cr=host.querySelector("._cr"),tw=g.fromTo(cr,{scale:.2,opacity:.85},{scale:2.2,opacity:0,duration:1.05,repeat:-1,ease:"power2.out"});return K(function(){tw.kill();});',
};

RECIPE_IMPL.glassPanel = RECIPE_IMPL.glassLiquid;

const BG_IMPL = {
  flipCells:
    'host.innerHTML="";var r,c,grid=[];for(r=0;r<3;r++)for(c=0;c<3;c++){var cell=document.createElement("div");cell.style.cssText="position:absolute;left:"+(8+c*28)+"%;top:"+(12+r*24)+"%;width:24%;height:20%;border-radius:4px;background:rgba(124,156,255,.16);border:1px solid rgba(255,255,255,.08);transform-origin:center";host.appendChild(cell);grid.push(cell);}var gtl=g.timeline({repeat:-1,repeatDelay:.1});gtl.to(grid,{scaleY:.1,stagger:{each:.03,repeat:1,yoyo:true},duration:.4,ease:"power3.inOut"});return K(function(){gtl.kill();});',
  pillDrag:
    'host.innerHTML=\'<div class="_pd" style="position:absolute;top:40%;left:8%;width:56px;height:38px;border-radius:999px;background:linear-gradient(135deg,#7c9cff44,#38bdf844);border:1px solid rgba(255,255,255,.12)"></div>\';var pd=host.querySelector("._pd"),tw=g.to(pd,{x:72,repeat:-1,yoyo:true,duration:1.6,ease:"sine.inOut"});return K(function(){tw.kill();});',
  spinDecay:
    'host.innerHTML=\'<div style="display:flex;height:100%;align-items:center;justify-content:center"><div class="_sd" style="width:96px;height:96px;border-radius:50%;border:3px solid rgba(56,189,248,.4);border-top-color:rgba(248,113,249,.9)"/></div>\';var sd=host.querySelector("._sd"),tw=g.to(sd,{rotation:400,repeat:-1,duration:6.5,ease:"power4.out"});return K(function(){tw.kill();});',
  ballsUp:
    'host.innerHTML="";var b,bx=[];for(b=0;b<6;b++){var ball=document.createElement("div");ball.style.cssText="position:absolute;top:58%;left:"+(12+b*14)+"%;width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,var(--cyan),var(--pink))";host.appendChild(ball);bx.push(ball);}g.set(bx,{y:0});g.to(bx,{y:function(i){return -18-(i%3)*6;},repeat:-1,yoyo:true,stagger:.07,duration:.5,ease:"power2.out"});return K(function(){g.killTweensOf(bx);});',
  parallax2:
    'host.innerHTML=\'<div class="_b1" style="position:absolute;inset:-18%;opacity:.7;background:radial-gradient(circle at 28% 28%,rgba(56,189,248,.55),transparent 55%)"/><div class="_b2" style="position:absolute;inset:-8%;opacity:.55;background:radial-gradient(circle at 72% 38%,rgba(232,121,249,.55),transparent 52%)"/>\';var b1=host.querySelector("._b1"),b2=host.querySelector("._b2"),t=g.timeline({repeat:-1,yoyo:true});t.to(b1,{xPercent:10,duration:3.6,ease:"sine.inOut"}).to(b2,{xPercent:-12,duration:3.8,ease:"sine.inOut"},0);return K(function(){t.kill();});',
  morphBg:
    'host.innerHTML=\'<svg viewBox="0 0 100 52"><ellipse class="_m1" cx="50" cy="28" rx="28" ry="18" fill="rgba(56,189,248,.45)"/><ellipse class="_m2" cx="50" cy="28" rx="12" ry="34" opacity="0" fill="rgba(232,121,249,.5)"/></svg>\';var m1=host.querySelector("._m1"),m2=host.querySelector("._m2"),tl=g.timeline({repeat:-1,repeatDelay:.25});tl.to(m1,{attr:{rx:40,ry:8},opacity:.2,duration:.75}).to(m2,{attr:{rx:24,ry:30},opacity:.85,duration:.75},"<").to(m1,{attr:{rx:28,ry:18},opacity:1}).to(m2,{attr:{rx:12,ry:34},opacity:0});return K(function(){tl.kill();});',
  gridFlicker:
    'if(typeof w.anime==="undefined"){host.innerHTML=\'<div style="padding:8px;font-size:.6rem;color:var(--muted)">anime.js</div>\';return K(function(){});}var cols=8,rows=4,els="",z;for(z=0;z<cols*rows;z++)els+=\'<div style="background:rgba(255,255,255,.06);min-height:8px"></div>\';host.innerHTML=\'<div style="display:grid;width:104%;height:104%;margin:-2%;grid-template-columns:repeat(\'+cols+\',1fr);grid-template-rows:repeat(\'+rows+\',1fr);gap:2px;transform:skewY(-6deg)">\'+els+"</div>";var gc=w.anime({targets:host.querySelectorAll("div>div"),opacity:[.06,.75],delay:w.anime.stagger(32,{grid:[cols,rows],from:2}),duration:function(){return 320+Math.random()*400;},direction:"alternate",easing:"easeInOutQuad",loop:true});return K(function(){gc.pause();});',
  scanLines:
    'var sl=document.createElement("div");sl.style.cssText="position:absolute;inset:0;opacity:.14;background:repeating-linear-gradient(180deg,rgba(255,255,255,.04) 0 1px,transparent 1px 4px)";host.appendChild(sl);var tw=g.to(sl,{yPercent:12,repeat:-1,duration:2.2,ease:"none"});return K(function(){tw.kill();});',
  retroPersp:
    'var rg=document.createElement("div");rg.style.cssText="position:absolute;inset:-12%;opacity:.36;background:linear-gradient(transparent 58%,rgba(124,156,255,.22)59%,transparent 59%),linear-gradient(90deg,transparent,rgba(255,255,255,.05),transparent);transform-origin:bottom;transform:perspective(100px) rotateX(58deg)";host.appendChild(rg);var tw=g.to(rg,{yPercent:6,repeat:-1,duration:3.6,ease:"linear"});return K(function(){tw.kill();});',
  rippleRings:
    'host.innerHTML="";var rv,rings=[];for(rv=0;rv<3;rv++){var ring=document.createElement("div");ring.style.cssText="position:absolute;top:52%;left:50%;border-radius:50%;border:1px solid rgba(56,189,248,.45);width:"+(24+rv*28)+"px;height:"+(24+rv*28)+"px;margin:"+(-12-rv*14)+"px 0 0 "+(-12-rv*14)+"px;opacity:."+String(85-rv*22);host.appendChild(ring);rings.push(ring);}var tl=g.timeline({repeat:-1});tl.fromTo(rings,{scale:.25,opacity:.4},{scale:2.8,opacity:0,stagger:.18,duration:1.2,ease:"power2.out"});return K(function(){tl.kill();});',
  dotDrift: "return cloudDots(host,g,32);",
  lineGridMove:
    'var lg=document.createElement("div");lg.style.cssText="position:absolute;inset:-8%;opacity:.2;background:linear-gradient(90deg,rgba(248,250,252,.07) 1px,transparent 1px);background-size:11px 11px";host.appendChild(lg);var lg2=document.createElement("div");lg2.style.cssText=lg.style.cssText.replace("90deg","0deg");host.appendChild(lg2);var tw=g.to([lg,lg2],{xPercent:8,yPercent:-6,repeat:-1,duration:5.2,ease:"none"});return K(function(){tw.kill();});',
  hexSparkle:
    'host.innerHTML="";var hx,hxs=[];for(hx=0;hx<12;hx++){var h=document.createElement("div");h.style.cssText="position:absolute;left:"+(5+(hx%4)*23)+"%;top:"+(10+((hx/4)|0)*24)+"%;width:18%;height:16%;opacity:.2;border-radius:3px;background:linear-gradient(125deg,#7c9cff,#38bdf8);transform:rotate(-10deg)";host.appendChild(h);hxs.push(h);}var htw=g.to(hxs,{opacity:function(){return g.utils.random(.08,.5);},repeat:-1,yoyo:true,stagger:{each:.04,from:"random"},duration:.48});return K(function(){htw.kill();g.killTweensOf(hxs);});',
  stripesDiag:
    'var sd=document.createElement("div");sd.style.cssText="position:absolute;inset:-100%;opacity:.32;rotate:-20deg;background:repeating-linear-gradient(118deg,rgba(255,255,255,.05) 0 2px,transparent 2px 9px)";host.appendChild(sd);var tw=g.to(sd,{yPercent:24,repeat:-1,duration:4.6,ease:"linear"});return K(function(){tw.kill();});',
  gridPointer:
    'host.innerHTML=\'<div class="_gk" style="display:grid;width:100%;height:100%;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(4,1fr);gap:2px;padding:2px">\'+Array(24).fill(\'<div style="border-radius:2px;background:rgba(255,255,255,.05)"></div>\').join("")+"</div>";var cells=host.querySelectorAll("._gk > div"),lite=function(ev){var rc=host.getBoundingClientRect(),gx=6*((ev.clientX-rc.left)/rc.width),gy=4*((ev.clientY-rc.top)/rc.height);cells.forEach(function(el,ix){var cx=ix%6,ry=(ix/6)|0;var dd=Math.hypot(cx-gx,ry-gy);el.style.background=dd<1.2?"rgba(56,189,248,.28)":dd<2.4?"rgba(124,156,255,.14)":"rgba(255,255,255,.05)";});};host.addEventListener("pointermove",lite);return K(function(){host.removeEventListener("pointermove",lite);});',
  lightCone:
    'var lr=document.createElement("div");lr.style.cssText="position:absolute;inset:-35%;opacity:.55;background:conic-gradient(from 8deg,transparent 0 62%,rgba(124,156,255,.36)66%,transparent 72% 100%)";host.appendChild(lr);var tw=g.to(lr,{rotation:360,duration:13,repeat:-1,ease:"linear"});return K(function(){tw.kill();});',
  beamsWash:
    'var bm=document.createElement("div");bm.style.cssText="position:absolute;inset:-15%;opacity:.42;background:radial-gradient(circle at 50% -8%,rgba(248,250,252,.22),transparent 45%),linear-gradient(118deg,rgba(56,189,248,.12),transparent 52%)";host.appendChild(bm);var tw=g.to(bm,{scale:1.1,xPercent:3,repeat:-1,yoyo:true,duration:2.7,ease:"sine.inOut"});return K(function(){tw.kill();});',
  svgLanes:
    'host.innerHTML=\'<svg viewBox="0 0 140 56" width="100%" height="100%" preserveAspectRatio="none"><path class="_wl" fill="none" stroke="url(#wg)" stroke-width="1.4" d="M0 40 Q 40 8 140 28"/><defs><linearGradient id="wg"><stop stop-color="#38bdf8"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs></svg>\';var p=host.querySelector("._wl"),L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;var tl=g.timeline({repeat:-1});tl.to(p,{strokeDashoffset:0,duration:2,ease:"power2.inOut"}).to(p,{strokeDashoffset:L,duration:1.1,ease:"power2.in"},\'+=.15\');return K(function(){tl.kill();});',
  shapeBlobs:
    'host.innerHTML="";var sb,blobs=[];for(sb=0;sb<2;sb++){var bl=document.createElement("div");bl.style.cssText="position:absolute;width:58%;height:58%;border-radius:999px;filter:blur("+(9+sb*3)+"px);opacity:"+(sb?".38":".55")+";mix-blend-mode:screen;background:"+(sb%2?"radial-gradient(circle at 30% 30%,rgba(56,189,248,.85),transparent 65%)":"radial-gradient(circle at 70% 45%,rgba(232,121,249,.82),transparent 66%)");bl.style.left=14+sb*10+"%";bl.style.top=10+sb*8+"%";host.appendChild(bl);blobs.push(bl);}g.fromTo(blobs,{xPercent:-15,yPercent:-5},{xPercent:25,yPercent:22,stagger:-.15,duration:7.8,repeat:-1,yoyo:true,ease:"sine.inOut"});return K(function(){g.killTweensOf(blobs);});',
  flowArrows:
    'host.innerHTML="";var fa,kills=[];for(fa=0;fa<10;fa++){var ar=document.createElement("div");ar.style.cssText="position:absolute;top:"+(14+((fa*53)%52))+"%;left:0;width:70%;height:2px;background:linear-gradient(90deg,var(--cyan),transparent);opacity:.45";host.appendChild(ar);kills.push(g.fromTo(ar,{xPercent:-20,opacity:.1},{xPercent:110,opacity:.85,duration:1.9+fa*.04,repeat:-1,ease:"none",delay:fa*.06}));}return K(function(){kills.forEach(function(tw){tw.kill();});});',
  tickerText: 'return mq(host,g,"ticker · motion · ",9);',
  parallaxStack:
    'host.innerHTML="";var sk,st=[];for(sk=0;sk<4;sk++){var k=document.createElement("div");k.style.cssText="position:absolute;top:"+(20+sk*5)+"%;left:8%;width:84%;height:16%;border-radius:8px;background:rgba(124,156,255,"+String(.1+sk*.06)+");border:1px solid rgba(255,255,255,.07)";host.appendChild(k);st.push(k);}var tl=g.timeline({repeat:-1});tl.to(st,{yPercent:"-=5",stagger:.07,duration:.48}).to(st,{yPercent:"+=5",stagger:.07,duration:.62,ease:"bounce.out"});return K(function(){tl.kill();});',
  heroWash:
    'host.innerHTML=\'<div class="_hv" style="position:absolute;inset:0;opacity:.88;background:radial-gradient(ellipse at 50% -15%,rgba(124,156,255,.5),transparent 58%),linear-gradient(125deg,#0b0c12,#131a2e 50%,#1a1230)"/>\';var hv=host.querySelector("._hv"),tw=g.to(hv,{scale:1.12,rotate:4,repeat:-1,yoyo:true,duration:4.5,ease:"sine.inOut"});return K(function(){tw.kill();});',
  cursorGlowBg:
    'host.innerHTML=\'<div style="position:absolute;inset:0;background:#0e1018"></div><div class="_cbg" style="position:absolute;width:140px;height:140px;margin:-70px;background:radial-gradient(circle,rgba(56,189,248,.5),transparent 68%);opacity:.6"></div>\';var cbg=host.querySelector("._cbg"),mv=function(ev){var rc=host.getBoundingClientRect();cbg.style.left=ev.clientX-rc.left+"px";cbg.style.top=ev.clientY-rc.top+"px";};host.addEventListener("pointermove",mv);return K(function(){host.removeEventListener("pointermove",mv);});',
  stripCarousel:
    'host.innerHTML="";var stx,sls=[];for(stx=0;stx<3;stx++){var sl=document.createElement("div");sl.style.cssText="position:absolute;top:28%;margin-top:-18px;margin-left:-120px;width:110%;height:42px;border-radius:8px;background:"+["rgba(124,156,255,.2)","rgba(56,189,248,.16)","rgba(232,121,249,.18)"][stx]+";opacity:.85;border:1px solid rgba(255,255,255,.06)";sl.style.rotate=(-3+stx*3)+"deg";host.appendChild(sl);sls.push(sl);}var sxw=g.to(sls,{xPercent:16,stagger:-.1,repeat:-1,yoyo:true,duration:1.55,ease:"sine.inOut"});return K(function(){sxw.kill();g.killTweensOf(sls);});',
};

let body = `(function(w){\n'use strict';\n
${HELPERS}
var RECIPE_IMPL={\n`;
for (const [name, code] of Object.entries(RECIPE_IMPL)) {
  body += `  ${JSON.stringify(name)}: function(host,g,title){ ${code} },\n`;
}
body += `};\nvar BG_IMPL={\n`;
for (const [name, code] of Object.entries(BG_IMPL)) {
  body += `  ${JSON.stringify(name)}: function(host,g){ ${code} },\n`;
}
body += `};
function seed32(s){var h=5381;for(var i=0;i<String(s||"").length;i++)h=(((h<<5)+h)^String(s).charCodeAt(i))>>>0;return h;}
function fallbackElem(host,g,lk,title){
  var m=seed32(lk)%9,txt=(title||lk||"demo").slice(0,18);
  if(m<3)return mq(host,g,txt+" · ",4+((seed32(lk)>>5)%80)/25);
  if(m<5)return dock(host,g,5+((seed32(lk)>>7)%4),9);
  if(m===5)return flipAxis(host,g,(seed32(lk)%2)?"x":"y");
  if(m===6)return listLines(host,g,4+((seed32(lk)>>9)%5),seed32(lk)%300);
  if(m===7)return orbit(host,g,6+((seed32(lk)>>11)%6),28+((seed32(lk)>>13)%14),3+((seed32(lk)%40)/20));
  return drawSvgZig(host,g);
}
function fallbackBg(host,g,lk){
  var m=seed32(lk)%5;
  if(m===0)return cloudDots(host,g,28);
  if(m===1){var s=document.createElement("div");s.style.cssText="position:absolute;inset:0;opacity:.2;background:conic-gradient(from 0deg,transparent,rgba(124,156,255,.25),transparent)";host.appendChild(s);var tw=g.to(s,{rotation:360,duration:10,repeat:-1,ease:"linear"});return K(function(){tw.kill();});}
  if(m===2)return BG_IMPL["rippleRings"](host,g);
  if(m===3)return BG_IMPL["scanLines"](host,g);
  return BG_IMPL["parallax2"](host,g);
}
var ELEM_MAP=${JSON.stringify(ELEM_RECIPE)};
var BG_MAP=${JSON.stringify(BG_RECIPE)};
w.mountCatalogElementDemo=function(host,lk,title){
  var g=needG(host); if(!g)return K();
  var id=ELEM_MAP[lk],fn=id&&RECIPE_IMPL[id];
  var rb=String(lk||"").indexOf("reactbits_text_")===0;
  if(rb){
    if(fn){ try{ return fn(host,g,title);}catch(e){} }
    host.innerHTML='<div style="padding:10px;font-size:.65rem;color:var(--muted);text-align:center">Text preview unavailable</div>';
    return K(function(){});
  }
  try{ if(fn) return fn(host,g,title); return fallbackElem(host,g,lk,title); }
  catch(e){ return fallbackElem(host,g,lk,title); }
};
w.mountCatalogBgDemo=function(host,lk){
  var g=needG(host); if(!g)return K();
  var id=BG_MAP[lk],fn=id&&BG_IMPL[id];
  try{ if(fn) return fn(host,g); return fallbackBg(host,g,lk); }
  catch(e){ return fallbackBg(host,g,lk); }
};
})(typeof window!=="undefined"?window:this);
`;

writeFileSync(outPath, "/* Auto-generated by scripts/gen-catalog-card-demos.mjs — do not edit by hand */\n" + body, "utf8");
console.log("Wrote", outPath);
