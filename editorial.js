(()=>{const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const groups=['.project-grid','.stat-strip','.ai-chain','.lab-grid','.cert-grid','.dcv'];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ed-in');io.unobserve(e.target)}}),{threshold:.12});
groups.forEach(g=>document.querySelectorAll(g).forEach(p=>[...p.children].forEach((c,i)=>{if(rm)return;c.classList.add('ed-st');c.style.transitionDelay=(i%4)*110+'ms';io.observe(c)})));
document.querySelectorAll('.project-card,.ai-step,.lab-card,.stat,.contact-link').forEach(el=>{el.classList.add('ed-glow');el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')})});
const h1=document.querySelector('.hero h1'),st=document.querySelector('.hero-stage');
if(h1)h1.dataset.parallax='-.18';if(st)st.dataset.parallax='.12';
document.querySelectorAll('.section-heading h2').forEach(h=>h.dataset.parallax='-.06');
const px=[...document.querySelectorAll('[data-parallax]')];let t=0;
function f(){t=0;const vh=innerHeight;px.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;const d=(r.top+r.height/2-vh/2)*parseFloat(el.dataset.parallax);el.style.transform=`translate3d(0,${d.toFixed(1)}px,0)`})}
if(!rm){addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(f)},{passive:true});f()}})();
