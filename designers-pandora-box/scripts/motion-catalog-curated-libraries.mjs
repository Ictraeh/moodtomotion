/**
 * Curated catalog rows for libraries without a single machine-readable index
 * like React Bits. Slugs align with registry-enrichment.mjs where applicable.
 */

export const gsapRows = [
  {
    slug: "scrolltrigger-basics",
    title: "GSAP ScrollTrigger — pin and scrub",
    animation_types: "element animation",
    prompt:
      "Use ScrollTrigger to pin a section, scrub a timeline tied to scroll position, and release on exit. Pair with gsap.to / from for transforms and opacity.",
    code_usage: "npm i gsap; register ScrollTrigger plugin; create timelines in useLayoutEffect or module scope.",
    code_javascript:
      "import gsap from 'gsap';\nimport { ScrollTrigger } from 'gsap/ScrollTrigger';\ngsap.registerPlugin(ScrollTrigger);\ngsap.to('.panel', { x: 400, scrollTrigger: { trigger: '.panel', scrub: true } });",
    code_css: "/* Layout: sections tall enough to scroll; overflow on container as needed */",
    interactive: "yes",
    preview_link: "https://gsap.com/docs/v3/Plugins/ScrollTrigger/",
    look_description: "Scroll-driven narrative sections, product storytelling, long-form landing pages.",
    style_description: "Professional motion tooling; imperative API.",
  },
];

export const animeJsRows = [
  {
    slug: "stagger-grid",
    title: "Anime.js — staggered grid reveal",
    animation_types: "element animation",
    prompt:
      "Animate a grid of cells with staggered delay, scale, and opacity for a choreographed entrance.",
    code_usage: "npm i animejs; import { animate, stagger } from 'animejs'; target DOM nodes or SVG.",
    code_javascript:
      "import { animate, stagger } from 'animejs';\nanimate('.cell', { opacity: [0, 1], scale: [0.8, 1], delay: stagger(40) });",
    code_css: "",
    interactive: "no",
    preview_link: "https://animejs.com/",
    look_description: "Modular staggered UI reveals, galleries, bento grids.",
    style_description: "Lightweight timeline-style API.",
  },
];

export const magicUiRows = [
  {
    slug: "border-beam",
    title: "Magic UI — Border Beam",
    animation_types: "special effects/component animation",
    prompt:
      "Animated gradient border trace around a card or button for highlight and focus.",
    code_usage: "npx shadcn@latest add https://magicui.design/r/border-beam.json (or Magic UI docs).",
    code_javascript: "See Magic UI registry JSON when ENRICH_REGISTRY=1.",
    code_css: "Often combines Tailwind with conic-gradient and keyframed rotation.",
    interactive: "no",
    preview_link: "https://magicui.design/docs/components/border-beam",
    look_description: "SaaS cards, pricing tiers, featured CTAs.",
    style_description: "Shadcn + Tailwind ecosystem.",
  },
];

export const kokonutRows = [
  {
    slug: "gradient-button",
    title: "Kokonut UI — gradient CTA",
    animation_types: "special effects/component animation; element animation",
    prompt: "Primary button with animated gradient border or fill and subtle hover scale.",
    code_usage: "Follow Kokonut install; add component via CLI or copy from registry.",
    code_javascript: "See Kokonut registry when ENRICH_REGISTRY=1.",
    code_css: "Tailwind utilities plus optional @keyframes for shimmer.",
    interactive: "yes",
    preview_link: "https://kokonutui.com/",
    look_description: "Marketing heroes, onboarding, checkout emphasis.",
    style_description: "Modern rounded UI, high contrast.",
  },
];

export const animateUiRows = [
  {
    slug: "accordion-motion",
    title: "Animate UI — accordion height",
    animation_types: "element animation; special effects/component animation",
    prompt: "Collapsible panel with height animation and optional chevron rotation using motion primitives.",
    code_usage: "Use Animate UI docs; typically Radix + motion or CSS grid 0fr→1fr trick.",
    code_javascript: "Implementation varies by primitive — see animate-ui.com.",
    code_css: "grid-template-rows, overflow-hidden, transition on grid.",
    interactive: "yes",
    preview_link: "https://animate-ui.com/",
    look_description: "FAQ, settings panels, nested navigation.",
    style_description: "Accessible disclosure patterns with motion.",
  },
];
