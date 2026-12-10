// Shared behaviour for the editorial pages: solid header after the hero, reveal on scroll.
(()=>{
  const hd=document.querySelector('.hd');
  if(hd&&!hd.classList.contains('light')){
    const f=()=>hd.classList.toggle('solid',scrollY>innerHeight*.6);
    addEventListener('scroll',f,{passive:true});f();
  }
  const els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
})();
