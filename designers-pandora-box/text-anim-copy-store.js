/**
 * Copy payloads for Text animation tab (npm, prompt, usage, component).
 * Keys match mood-motion-demo.html card keys: text-anim-<slug>.
 */
(function (w) {
  "use strict";
  var U = {
    splitText:
      "https://reactbits.dev/text-animations/split-text",
    blurText: "https://reactbits.dev/text-animations/blur-text",
    circularText: "https://reactbits.dev/text-animations/circular-text",
    textType: "https://reactbits.dev/text-animations/text-type",
    shuffle: "https://reactbits.dev/text-animations/shuffle",
    shinyText: "https://reactbits.dev/text-animations/shiny-text",
    textPressure: "https://reactbits.dev/text-animations/text-pressure",
    curvedLoop: "https://reactbits.dev/text-animations/curved-loop",
    gradientText: "https://reactbits.dev/text-animations/gradient-text",
    scrollFloat: "https://reactbits.dev/text-animations/scroll-float",
    rotatingText: "https://reactbits.dev/text-animations/rotating-text",
    scrollVelocity: "https://reactbits.dev/text-animations/scroll-velocity",
    shimmerKokonut: "https://kokonutui.com",
    magicTextAnimate: "https://magicui.design/docs/components/text-animate",
    magicDia: "https://magicui.design/docs/components/dia-text-reveal",
    magic3d: "https://magicui.design/docs/components/text-3d-flip",
    animeSplit: "https://animejs.com/documentation/text/splittext",
    readdyTextEffects: "https://effects-cn.readdy.co/text-effects",
  };
  /** One-line link for humans; main copy stays plain language for any AI. */
  function ref(url) {
    return "\n\nMore detail / reference: " + url;
  }
  w.__TEXT_ANIM_COPY_STORE__ = {
    "text-anim-split-text": {
      npm: "npx shadcn@latest add @react-bits/SplitText-JS-TW",
      prompt:
        "Add a headline where each letter animates in when the user scrolls to it.\n\nWhat it should look like: letters start a bit lower and faded out, then move up into place one after another with a short delay between each letter.\n\nHow to build it: wrap each character of my headline in its own span (use a non-breaking space for spaces). Use GSAP or plain CSS keyframes. Trigger the animation once when the block enters the viewport (Intersection Observer is fine). Do not loop forever unless I ask.\n\nAccessibility: if prefers-reduced-motion is on, show the final text with no motion." +
        ref(U.splitText),
      code_usage:
        'import SplitText from "./SplitText";\n\nconst handleAnimationComplete = () => {\n  console.log("All letters have animated!");\n};\n\n<SplitText\n  text="Hello, you!"\n  className="text-2xl font-semibold text-center"\n  delay={50}\n  duration={1.25}\n  ease="power3.out"\n  splitType="chars"\n  from={{ opacity: 0, y: 40 }}\n  to={{ opacity: 1, y: 0 }}\n  threshold={0.1}\n  rootMargin="-100px"\n  textAlign="center"\n  onLetterAnimationComplete={handleAnimationComplete}\n  showCallback\n/>',
      code:
        "// Full SplitText implementation ships with the package (GSAP SplitText plugin + ScrollTrigger).\n// After install, open the file added under your components directory.",
    },
    "text-anim-blur-text": {
      npm: "npx shadcn@latest add @react-bits/BlurText-JS-TW",
      prompt:
        "Add a headline where words (or letters) fade in from a strong blur to sharp text.\n\nWhat it should look like: text starts very blurry and soft, then over about a second it becomes crisp and readable. I want a stagger so each word does this slightly after the previous one.\n\nHow to build it: split the line into spans per word or per character. Animate filter blur and opacity together. Trigger on scroll into view or on load once.\n\nAccessibility: respect prefers-reduced-motion — show sharp text immediately with no blur animation." +
        ref(U.blurText),
      code_usage:
        'import BlurText from "./BlurText";\n\nconst handleAnimationComplete = () => {\n  console.log("Animation completed!");\n};\n\n<BlurText\n  text="Isn\'t this so cool?!"\n  delay={200}\n  animateBy="words"\n  direction="top"\n  onAnimationComplete={handleAnimationComplete}\n  className="text-2xl mb-8"\n/>',
      code:
        "// motion/react BlurText — see installed component after shadcn add, or " + U.blurText,
    },
    "text-anim-circular-text": {
      npm: "npx shadcn@latest add @react-bits/CircularText-JS-TW",
      prompt:
        "Put my short phrase on a circle so it reads along a curved path, like text around a dial.\n\nWhat it should look like: words or characters follow a circular path. It can rotate slowly as a loop, and pause when I hover if that feels natural.\n\nHow to build it: SVG textPath on a circle, or absolutely positioned rotated spans. Keep it readable on mobile (smaller radius or fewer words).\n\nAccessibility: pause rotation under prefers-reduced-motion or show static straight text." +
        ref(U.circularText),
      code_usage:
        "import CircularText from './CircularText';\n\n<CircularText\n  text=\"Readdy*2*build*ur*site*\"\n  onHover=\"pause\"\n  spinDuration={20}\n  className=\"custom-class\"\n/>",
      code:
        "// motion/react CircularText — full source in package / " + U.circularText,
    },
    "text-anim-text-type": {
      npm: "npx shadcn@latest add @react-bits/TextType-JS-TW",
      prompt:
        "Add a classic typewriter / cycling lines effect for a hero line.\n\nWhat it should look like: characters appear one at a time like a typewriter, OR several short phrases take turns replacing each other. Include a blinking cursor at the end while typing.\n\nHow to build it: update text content on a timer or use GSAP / CSS. Let me configure typing speed and pause between phrases.\n\nAccessibility: respect prefers-reduced-motion — show the full final text without typing animation." +
        ref(U.textType),
      code_usage:
        'import TextType from "./TextType";\n\n<TextType\n  text={["Text typing effect", "for your websites", "Happy coding!"]}\n  typingSpeed={75}\n  pauseDuration={1500}\n  showCursor\n  cursorCharacter="_"\n/>',
      code:
        "// GSAP-based TextType — full source in package / " + U.textType,
    },
    "text-anim-shuffle": {
      npm: "npx shadcn@latest add @react-bits/Shuffle-JS-TW",
      prompt:
        "Add a headline that briefly scrambles random characters before locking into the real words.\n\nWhat it should look like: letters flip or change through nonsense symbols, then settle on my final headline. Can trigger once on scroll, or replay when I hover.\n\nHow to build it: split into characters, run a short timeline that swaps text or opacity, then reveal the final string.\n\nAccessibility: under prefers-reduced-motion, skip the scramble and show the final text only." +
        ref(U.shuffle),
      code_usage:
        'import Shuffle from "./Shuffle";\n\n<Shuffle\n  text="Hello World"\n  shuffleDirection="right"\n  duration={0.7}\n  animationMode="evenodd"\n  shuffleTimes={1}\n  ease="power3.out"\n  stagger={0.07}\n  threshold={0.1}\n  triggerOnce={true}\n  triggerOnHover\n  respectReducedMotion={true}\n  loop={false}\n  loopDelay={0}\n/>',
      code:
        "// GSAP SplitText-based Shuffle — upstream source is long; install package or open " + U.shuffle,
    },
    "text-anim-shiny-text": {
      npm: "npx shadcn@latest add @react-bits/ShinyText-JS-TW",
      prompt:
        "Add a shiny sweep across my headline so a bright highlight moves across the letters.\n\nWhat it should look like: the text stays readable but a soft light band travels across it on a loop, like polished metal.\n\nHow to build it: gradient text or a masked overlay that moves with CSS animation or GSAP. Works on dark and light backgrounds if I pick sensible base and highlight colors.\n\nAccessibility: under prefers-reduced-motion, use a static gradient or no moving shine." +
        ref(U.shinyText),
      code_usage:
        'import ShinyText from "./ShinyText";\n\n<ShinyText\n  text="✨ Shiny Text Effect"\n  speed={2}\n  delay={0}\n  color="#b5b5b5"\n  shineColor="#ffffff"\n  spread={120}\n  direction="left"\n  yoyo={false}\n  pauseOnHover={false}\n  disabled={false}\n/>',
      code: "// motion/react ShinyText — " + U.shinyText,
    },
    "text-anim-text-pressure": {
      npm: "npx shadcn@latest add @react-bits/TextPressure-JS-TW",
      prompt:
        "Make a headline that reacts to my mouse: letters get heavier or lighter and slightly scale as the pointer moves near them.\n\nWhat it should look like: the word feels elastic — weight and size follow the cursor distance from each letter.\n\nHow to build it: use a variable font if possible (wght axis), or fake it with CSS transform scale and font-weight steps. Track pointermove over the text area and update per letter.\n\nAccessibility: keep contrast good; under prefers-reduced-motion, disable the follow effect and show normal static text." +
        ref(U.textPressure),
      code_usage:
        '// Ported from https://codepen.io/JuanFuentes/full/rgXKGQ\nimport TextPressure from "./TextPressure";\n\n<div style={{ position: "relative", height: "300px" }}>\n  <TextPressure\n    text="Hello!"\n    flex\n    alpha={false}\n    stroke={false}\n    width\n    weight\n    italic\n    textColor="#ffffff"\n    strokeColor="#5227FF"\n    minFontSize={36}\n  />\n</div>',
      code: "// Variable-font pressure — " + U.textPressure,
    },
    "text-anim-curved-loop": {
      npm: "npx shadcn@latest add @react-bits/CurvedLoop-JS-TW",
      prompt:
        "Add a single line of text that follows a gentle upward curve and scrolls horizontally in a loop (marquee on a bowed path).\n\nWhat it should look like: the phrase repeats seamlessly along an arc, like a neon sign bend. Optional: let me drag to scroll faster or change direction.\n\nHow to build it: SVG textPath along a quadratic curve, animate startOffset for motion. Keep the curve visible on small widths.\n\nAccessibility: under prefers-reduced-motion, show static curved text without auto-scroll." +
        ref(U.curvedLoop),
      code_usage:
        'import CurvedLoop from "./CurvedLoop";\n\n<CurvedLoop\n  marqueeText="Be ✦ Creative ✦ With ✦ Readdy ✦"\n  speed={2}\n  curveAmount={400}\n  direction="right"\n  interactive\n  className="custom-text-style"\n/>',
      code: "// SVG textPath CurvedLoop — " + U.curvedLoop,
    },
    "text-anim-gradient-text": {
      npm: "npx shadcn@latest add @react-bits/GradientText-JS-TW",
      prompt:
        "Style my headline with two or more bright colors in a smooth gradient across the letters.\n\nWhat it should look like: the fill of the text is a horizontal or diagonal gradient. Optional slow shift of the gradient for subtle motion.\n\nHow to build it: background-image linear-gradient, background-clip text, color transparent. Works in React or plain CSS.\n\nAccessibility: keep enough contrast against the page background; reduce motion if the gradient slides." +
        ref(U.gradientText),
      code_usage:
        'import GradientText from "./GradientText";\n\n<GradientText\n  colors={["#3200fe", "#FF9FFC"]}\n  animationSpeed={2.5}\n  showBorder={false}\n  className="custom-class"\n>\n  Add a splash of color!\n</GradientText>',
      code: "// motion/react GradientText — " + U.gradientText,
    },
    "text-anim-scroll-float": {
      npm: "npx shadcn@latest add @react-bits/ScrollFloat-JS-TW",
      prompt:
        "Animate a headline so it drifts or tilts slightly as I scroll the page (scroll-linked, not a random loop).\n\nWhat it should look like: tied to scroll position — e.g. gentle rise, fade, or parallax between two scroll points.\n\nHow to build it: GSAP ScrollTrigger or CSS scroll-driven animations if my targets support them. Stagger words or letters slightly.\n\nAccessibility: under prefers-reduced-motion, skip scroll-linked motion." +
        ref(U.scrollFloat),
      code_usage:
        "import ScrollFloat from './ScrollFloat';\n\n<ScrollFloat\n  animationDuration={1}\n  ease='back.inOut(2)'\n  scrollStart='center bottom+=50%'\n  scrollEnd='bottom bottom-=40%'\n  stagger={0.06}\n>\n  React Bits\n</ScrollFloat>",
      code: "// GSAP ScrollTrigger ScrollFloat — " + U.scrollFloat,
    },
    "text-anim-rotating-text": {
      npm: "npx shadcn@latest add @react-bits/RotatingText-JS-TW",
      prompt:
        "Show a small set of words or phrases that take turns in one slot, like a ticker — one line visible at a time with a smooth swap.\n\nWhat it should look like: the next word slides or fades in while the previous leaves (vertical flip or slide is common).\n\nHow to build it: overflow hidden container, animate translateY or opacity on a timer. Loop through my list.\n\nAccessibility: respect prefers-reduced-motion — show first phrase only or instant swaps." +
        ref(U.rotatingText),
      code_usage:
        'import RotatingText from "./RotatingText";\n\n<RotatingText\n  texts={["React", "Bits", "Is", "Cool!"]}\n  mainClassName="px-2 sm:px-2 md:px-3 bg-cyan-300 text-black overflow-hidden py-0.5 sm:py-1 md:py-2 justify-center rounded-lg"\n  staggerFrom="last"\n  initial={{ y: "100%" }}\n  animate={{ y: 0 }}\n  exit={{ y: "-120%" }}\n  staggerDuration={0.025}\n  splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"\n  transition={{ type: "spring", damping: 30, stiffness: 400 }}\n  rotationInterval={1700}\n  splitBy="words"\n  auto\n  loop\n/>',
      code: "// motion/react RotatingText — " + U.rotatingText,
    },
    "text-anim-scroll-velocity": {
      npm: "npx shadcn@latest add @react-bits/ScrollVelocity-JS-TW",
      prompt:
        "Add a wide repeating headline that moves sideways faster when I scroll faster (velocity-linked marquee).\n\nWhat it should look like: duplicate text in a row; horizontal offset follows scroll speed with a little spring or smoothing.\n\nHow to build it: read scroll delta or velocity, map to x transform on a strip. Repeat the phrase enough times to fill the width.\n\nAccessibility: under prefers-reduced-motion, show a slow constant drift or static text." +
        ref(U.scrollVelocity),
      code_usage:
        "import ScrollVelocity from './ScrollVelocity';\n\n<ScrollVelocity\n  texts={['React Bits', 'Scroll Down']}\n  velocity={100}\n  className=\"custom-scroll-text\"\n  numCopies={6}\n  damping={50}\n  stiffness={400}\n/>",
      code: "// motion/react ScrollVelocity — " + U.scrollVelocity,
    },
    "text-anim-shimmer-text": {
      npm: "npx shadcn@latest add @kokonutui/shimmer-text",
      prompt:
        "Add Kokonut-style shimmer text: a soft highlight sweeps across my heading on a loop.\n\nWhat it should look like: neutral text with a brighter band moving through it (gradient mask or moving background).\n\nHow to build it: motion or CSS keyframes on background-position with gradient clipped to text.\n\nAccessibility: disable the moving shimmer under prefers-reduced-motion." +
        ref(U.shimmerKokonut),
      code_usage: "",
      code:
        '"use client";\nimport { motion } from "motion/react";\nimport { cn } from "@/lib/utils";\n\nexport default function ShimmerText({ text = "Text Shimmer", className }) {\n  return (\n    <div className="flex items-center justify-center p-8">\n      <motion.div animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} transition={{ duration: 0.5 }} className="relative overflow-hidden px-4 py-2">\n        <motion.h1\n          animate={{ backgroundPosition: ["200% center", "-200% center"] }}\n          className={cn("bg-[length:200%_100%] bg-gradient-to-r from-neutral-950 via-neutral-400 to-neutral-950 bg-clip-text font-bold text-3xl text-transparent dark:from-white dark:via-neutral-600 dark:to-white", className)}\n          transition={{ duration: 2.5, ease: "linear", repeat: Number.POSITIVE_INFINITY }}\n        >\n          {text}\n        </motion.h1>\n      </motion.div>\n    </div>\n  );\n}',
    },
    "text-anim-text-animate": {
      npm: "pnpm dlx shadcn@latest add @magicui/text-animate",
      prompt:
        "Use Magic UI style text entrance presets (e.g. blur in, slide in) on my headline, by letter or by word.\n\nWhat it should look like: pick one preset name and apply it so the line animates in once or on scroll.\n\nHow to build it: follow Magic UI TextAnimate patterns — character or word split, then staggered transition.\n\nAccessibility: honor prefers-reduced-motion with instant final state." +
        ref(U.magicTextAnimate),
      code_usage: 'import { TextAnimate } from "@/registry/magicui/text-animate";\n\nexport function TextAnimateDemo() {\n  return (\n    <TextAnimate animation="blurInUp" by="character" once>\n      Blur in by character\n    </TextAnimate>\n  );\n}',
      code: "// Magic UI registry path may differ — " + U.magicTextAnimate,
    },
    "text-anim-dia-text-reveal": {
      npm: "pnpm dlx shadcn@latest add @magicui/dia-text-reveal",
      prompt:
        "Add Magic UI Dia-style reveal: my headline draws in with colorful segment strokes or layered reveal (premium feel).\n\nWhat it should look like: bold text with animated color segments or outline that resolves to the final word.\n\nHow to build it: follow Magic UI DiaTextReveal component API — pass text and a small color array.\n\nAccessibility: ensure final text contrast; reduce motion variant." +
        ref(U.magicDia),
      code_usage:
        'import { DiaTextReveal } from "@/components/ui/dia-text-reveal";\n\nexport function DiaTextRevealDemo() {\n  return (\n    <div className="flex min-h-64 items-center justify-center p-8">\n      <DiaTextReveal\n        className="text-4xl font-bold tracking-tight"\n        text="Magic UI"\n        colors={["#A97CF8", "#F38CB8", "#FDCC92"]}\n      />\n    </div>\n  );\n}',
      code: "// Magic UI DiaTextReveal — " + U.magicDia,
    },
    "text-anim-text-3d-flip": {
      npm: "pnpm dlx shadcn@latest add @magicui/text-3d-flip",
      prompt:
        "Add a 3D flip row: a line of text flips like a sign board to show a second line (front/back).\n\nWhat it should look like: perspective, rotateX, springy timing, stagger per letter optional.\n\nHow to build it: Magic UI Text3DFlip or recreate with CSS transform-style preserve-3d and two faces.\n\nAccessibility: under prefers-reduced-motion, show only the primary line without flip." +
        ref(U.magic3d),
      code_usage:
        'import Text3DFlip from "@/components/ui/text-3d-flip";\n\nexport function Text3DFlipDemo() {\n  return (\n    <Text3DFlip\n      className="bg-background font-serif text-2xl sm:text-5xl md:text-[56px]"\n      textClassName="bg-background text-foreground"\n      flipTextClassName="bg-background text-foreground"\n      rotateDirection="top"\n      staggerDuration={0.03}\n      staggerFrom="first"\n      transition={{ type: "spring", damping: 25, stiffness: 160 }}\n    >\n      Stay hungry, stay foolish\n    </Text3DFlip>\n  );\n}',
      code: "// Magic UI Text3DFlip — " + U.magic3d,
    },
    "text-anim-anime-splittext": {
      npm: "",
      prompt:
        "Use anime.js splitText to split a paragraph into words and characters, then run a looping timeline: words slide from alternating up/down, then characters wiggle in a staggered way.\n\nWhat it should look like: playful editorial motion — lines trade places, then letters bounce slightly.\n\nHow to build it: official splitText helper and createTimeline from anime.js v4 docs.\n\nAccessibility: disable the loop under prefers-reduced-motion." +
        ref(U.animeSplit),
      code_usage: "",
      code:
        "import { createTimeline, stagger, splitText } from 'animejs';\n\nconst { words, chars } = splitText('p', {\n  words: { wrap: 'clip' },\n  chars: true,\n});\n\ncreateTimeline({\n  loop: true,\n  defaults: { ease: 'inOut(3)', duration: 650 }\n})\n.add(words, {\n  y: [$el => +$el.dataset.line % 2 ? '100%' : '-100%', '0%'],\n}, stagger(125))\n.add(chars, {\n  y: $el => +$el.dataset.line % 2 ? '100%' : '-100%',\n}, stagger(10, { from: 'random' }))\n.init();",
    },
    "text-anim-readdy-neon": {
      npm: "",
      prompt:
        "Neon sign text: my headline glows cyan and purple with a soft flicker, like a real tube sign.\n\nHow to build it: strong multi-layer text-shadow, optional subtle opacity or brightness pulse in CSS keyframes.\n\nAccessibility: no flicker for reduced motion; keep glow readable on the background." +
        ref(U.readdyTextEffects),
      code_usage:
        '<p class="neon">Hello, Readdy!</p>\n<style>\n.neon{color:#f8fafc;text-shadow:0 0 8px #60a5fa,0 0 20px #38bdf8,0 0 32px #6366f1;animation:neonFlicker 1.8s ease-in-out infinite}\n@keyframes neonFlicker{0%,100%{opacity:1;filter:brightness(1)}40%{opacity:.78;filter:brightness(1.4)}70%{opacity:.92}}\n@media(prefers-reduced-motion:reduce){.neon{animation:none}}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-typewriter": {
      npm: "",
      prompt:
        "Typewriter hero line: characters appear one by one with a blinking block cursor at the end, then pause and repeat or stop.\n\nHow to build it: slice string over time with setInterval or a small GSAP timeline.\n\nAccessibility: under prefers-reduced-motion, show the full line immediately." +
        ref(U.readdyTextEffects),
      code_usage:
        '<p id="tw"></p><span class="caret">|</span>\n<script>\nconst s="Hello, Readdy!";let i=0;const el=document.getElementById("tw");\nfunction tick(){el.textContent=s.slice(0,i);i=(i+1)%(s.length+1);setTimeout(tick,i<=s.length?55:900)}\ntick();\n</script>\n<style>.caret{animation:blink .8s step-end infinite}@keyframes blink{50%{opacity:0}}</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-gradient-flow": {
      npm: "",
      prompt:
        "Gradient flow headline: the fill is several bright colors and the gradient slowly travels across the letters (text is still readable).\n\nHow to build it: wide linear-gradient on the text, background-clip text, animate background-position in a smooth loop.\n\nAccessibility: stop the motion under prefers-reduced-motion (static gradient is fine)." +
        ref(U.readdyTextEffects),
      code_usage:
        '<h1 class="flow">Hello, Readdy!</h1>\n<style>\n.flow{background:linear-gradient(90deg,#22d3ee,#a78bfa,#f472b6,#22d3ee);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:flowShift 3.2s linear infinite}\n@keyframes flowShift{to{background-position:200% 0}}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-letter-bounce": {
      npm: "",
      prompt:
        "Bouncy letters: each character of my headline gently bobs up and down in a wave, slightly out of sync with neighbors.\n\nHow to build it: inline-block spans, CSS animation with per-letter animation-delay OR GSAP stagger yoyo.\n\nAccessibility: static text when prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '<div class="bounce-wrap"><span>H</span><span>e</span><span>l</span><span>l</span><span>o</span></div>\n<style>\n.bounce-wrap span{display:inline-block;animation:bounceY .85s ease-in-out infinite}\n.bounce-wrap span:nth-child(2){animation-delay:.06s}\n.bounce-wrap span:nth-child(3){animation-delay:.12s}\n@keyframes bounceY{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-shimmer-scan": {
      npm: "",
      prompt:
        "Shimmer sweep: a diagonal light band crosses my headline on repeat (metallic shine), text stays in place.\n\nHow to build it: overflow hidden wrapper, absolutely positioned gradient layer, translate animation across.\n\nAccessibility: hide moving sheen under prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '<div class="shimmer-host"><span>Hello, Readdy!</span><i class="shimmer-sheen" aria-hidden="true"></i></div>\n<style>\n.shimmer-host{position:relative;display:inline-block;overflow:hidden}\n.shimmer-sheen{position:absolute;inset:-40% -90%;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);animation:sheen 2.4s linear infinite}\n@keyframes sheen{to{transform:translateX(180%)}}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-wave-letters": {
      npm: "",
      prompt:
        "Wave motion on letters: characters move up and down in a smooth sine-like pattern so the whole line looks like a wave.\n\nHow to build it: per-letter CSS keyframes with staggered delay, or GSAP sine motion per span.\n\nAccessibility: no vertical oscillation under prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '<div class="wave"><span style="animation-delay:0s">W</span><span style="animation-delay:.06s">A</span><span style="animation-delay:.12s">V</span><span style="animation-delay:.18s">E</span></div>\n<style>.wave span{display:inline-block;animation:waveY 1.1s ease-in-out infinite}@keyframes waveY{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-blur-reveal": {
      npm: "",
      prompt:
        "Focus reveal: my headline starts very blurry and faint, then animates to sharp and fully visible (camera pulling focus).\n\nHow to build it: animate filter blur and opacity together; can replay on hover.\n\nAccessibility: start sharp under prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '<h1 class="focus-in">Hello, Readdy!</h1>\n<style>\n.focus-in{animation:focusIn 1.15s ease-out forwards;filter:blur(12px);opacity:.15}\n@keyframes focusIn{to{filter:blur(0);opacity:1}}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-stroke-draw": {
      npm: "",
      prompt:
        "Draw-on headline: the text is revealed as if a mask wipes from left to right (simple version of a draw effect).\n\nHow to build it: clip-path inset animation from fully clipped on the right to full width; or SVG stroke-dashoffset if I convert outlines.\n\nAccessibility: show final text immediately under prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '<h1 class="draw-clip">Hello, Readdy!</h1>\n<style>\n.draw-clip{display:inline-block;animation:drawClip 1.35s cubic-bezier(.65,0,.35,1) forwards;clip-path:inset(0 100% 0 0)}\n@keyframes drawClip{to{clip-path:inset(0 0 0 0)}}\n</style>',
      code: "// True SVG stroke-dashoffset on outlines: convert text to paths (e.g. figma/outliner). Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-slide-letters": {
      npm: "",
      prompt:
        "Slide-in letters: each character rises a little from below while fading in, in quick sequence (clean entrance).\n\nHow to build it: split to spans, initial translateY and opacity 0, staggered transition or GSAP.\n\nAccessibility: no stagger under prefers-reduced-motion." +
        ref(U.readdyTextEffects),
      code_usage:
        '// GSAP: split chars, then gsap.from(chars,{y:14,opacity:0,stagger:0.045,duration:0.55,ease:"power3.out"});',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-fly-in-chars": {
      npm: "",
      prompt:
        "Fly-in characters: each letter arrives from a random off-screen direction with slight rotation, then settles into the final line.\n\nHow to build it: random start x/y and rotation per span, staggered tween to zero.\n\nAccessibility: skip random flight under prefers-reduced-motion — simple fade-in only." +
        ref(U.readdyTextEffects),
      code_usage:
        '// GSAP: gsap.from(chars,{x:()=>gsap.utils.random(-120,120),y:()=>gsap.utils.random(-80,80),opacity:0,rotation:()=>gsap.utils.random(-25,25),stagger:{amount:0.55,from:"random"},duration:0.85,ease:"power3.out"});',
      code: "// Gallery: " + U.readdyTextEffects,
    },
    "text-anim-readdy-bilingual-hover": {
      npm: "",
      prompt:
        "Bilingual hover swap: show English by default; when I hover the block, crossfade to a second line in another language (same layout slot).\n\nHow to build it: two stacked lines, absolute positioning, opacity transitions on :hover or pointer events.\n\nAccessibility: provide both strings to screen readers appropriately (aria-label or single visible line with title attribute is not enough — prefer one visible language with a language toggle button for keyboard users)." +
        ref(U.readdyTextEffects),
      code_usage:
        '<div class="bi"><div class="bi-en">Hello, Readdy!</div><div class="bi-zh">你好，Readdy！</div></div>\n<style>\n.bi{position:relative;min-height:1.5em;cursor:default}\n.bi-zh{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s}\n.bi:hover .bi-en{opacity:0;transition:opacity .35s}\n.bi:hover .bi-zh{opacity:1}\n</style>',
      code: "// Gallery: " + U.readdyTextEffects,
    },
  };
})(typeof window !== "undefined" ? window : this);
