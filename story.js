const steps = [...document.querySelectorAll('.step')];
const scenes = [...document.querySelectorAll('.scene')];
const marks = document.querySelector('.marks');
const story = document.querySelector('.story');
const narrow = matchMedia('(max-width: 820px)');
let current = -1;

const buttons = steps.map((step, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', `Step ${i + 1}: ${step.querySelector('h2').textContent}`);
  b.addEventListener('click', () => {
    // put the step's text on the same reading line that activates it
    const at = step.getBoundingClientRect().top + scrollY - (narrow.matches ? innerHeight * 0.5 : 0);
    scrollTo({ top: at });
  });
  marks.append(b);
  return b;
});

function show(i) {
  if (i === current) return;
  current = i;
  steps.forEach((s, n) => s.classList.toggle('on', n === i));
  scenes.forEach((s, n) => {
    s.classList.toggle('on', n === i);
    s.setAttribute('aria-hidden', n !== i);
  });
  buttons.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
}

// The active step is the last one whose top has passed the reading line.
function update() {
  const line = innerHeight * (narrow.matches ? 0.72 : 0.55);
  let i = 0;
  steps.forEach((s, n) => { if (s.getBoundingClientRect().top < line) i = n; });
  const started = story.getBoundingClientRect().top < innerHeight * 0.85;
  show(started ? i : -1);
}

let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; update(); });
}, { passive: true });
addEventListener('resize', update);
update();

const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); reveal.unobserve(e.target); } });
}, { threshold: 0.25 });
document.querySelectorAll('.fade').forEach((el) => reveal.observe(el));

// draw the hero chart once the page is up
requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector('.hero-art').classList.add('on')));
