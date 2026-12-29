(()=>{
 const $=s=>document.querySelector(s), hero=$('.hero'), pots=$('.brewers'), reduce=matchMedia('(prefers-reduced-motion:reduce)')
 function shift(x,y){
  pots.style.setProperty('--dx',x+'px')
  pots.style.setProperty('--dy',y+'px')
 }
 hero.onpointermove=e=>{
  if(reduce.matches||e.pointerType!=='mouse')return
  const r=hero.getBoundingClientRect()
  shift((e.clientX/r.width-.5)*36,((e.clientY-r.top)/r.height-.5)*32)
 }
 hero.onpointerleave=()=>shift(0,0)
 const zoom=$('#zoom')
 zoom.onclick=()=>zoom.close()
 document.querySelectorAll('.walk').forEach(w=>{
  const switches=w.querySelectorAll('.seg button'),shots=w.querySelector('.shots')
  switches.forEach((b,mode)=>b.onclick=()=>{
   switches.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
   shots.classList.toggle('desktop',!!mode)
   shots.querySelectorAll('img').forEach((img,i)=>{
    img.width=mode?1280:390
    img.src='dripwise/094/'+(Number(w.dataset.start)+15*mode+i)+'.png?v=clean094'
   })
  })
  shots.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const img=b.querySelector('img'),large=zoom.querySelector('img')
   large.alt=img.alt;large.src=img.src;zoom.showModal()
  })
 })
})()
