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
    img.src='dripwise/094/'+(Number(w.dataset.start)+15*mode+i)+'.png'
   })
  })
  shots.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const img=b.querySelector('img'),large=zoom.querySelector('img')
   large.alt=img.alt;large.src=img.src;zoom.showModal()
  })
 })
 const wheel=$('#wheel'),choices=$('#choices'),back=$('#rewind')
 const route=[],query=$('#findNote')
 const notes=dwFlavors.flatMap(f=>f.children.flatMap(g=>g.children.map(n=>[f,g,n])))
 const norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
 query.oninput=()=>{
  const q=norm(query.value)
  if(!q)return paint()
  choices.replaceChildren()
  const matches=notes.filter(parts=>parts.some(p=>norm(p.name).includes(q)))
  $('#senseHint').textContent=matches.length?'Выбери ноту из списка':'Такой ноты нет. Попробуй другое название.'
  for(const parts of matches){
   const btn=document.createElement('button')
   btn.type='button';btn.style.setProperty('--swatch',parts[0].color)
   btn.textContent=parts[2].name
   btn.onclick=()=>{route.splice(0,route.length,...parts);paint()}
   choices.append(btn)
  }
 }

 function paint(){
  query.value=""
  const depth=route.length,items=(depth===3?route[1]:route.at(-1))?.children||dwFlavors
  const selected=route[2],title=$('#senseTitle')
  title.textContent=selected?.name||['Выбери семейство','Уточни группу','Выбери ноту'][depth]
  $('#senseHint').textContent=depth?route.map(o=>o.name).join(' → ')+(selected?' · В приложении эту ноту можно добавить к оценке чашки.':''):'Попробуй найти бергамот. Начни с фруктовых ароматов, затем выбери цитрусовые.'
  back.hidden=!depth
  back.onclick=()=>{route.pop();paint()}
  choices.replaceChildren()
  let paths='',labels=''
  const actions=[]
  items.forEach((item,i)=>{
   const step=360/items.length,angle=-90+step*i
   const color=item.color||'color-mix(in srgb,'+route[0].color+',white '+(i*9)+'%)'
   const pt=(a,r)=>[240+r*Math.cos(a*Math.PI/180),240+r*Math.sin(a*Math.PI/180)].join(' ')
   const a=angle-step/2,b=angle+step/2
   const shape='M'+pt(a,57)+'L'+pt(a,231)+'A231 231 0 0 1 '+pt(b,231)+'L'+pt(b,57)+'A57 57 0 0 0 '+pt(a,57)+'Z'
   paths+='<path data-n="'+i+'" d="'+shape+'" fill="'+color+'" opacity="'+(selected && selected!==item?'.42':'1')+'"/>'
   if(depth<2){
    const leaves=item.children.flatMap(c=>c.children||[c])
    const stepLeaf=step/leaves.length
    const ring=(r,R,u,v,shade)=>'<path data-n="'+i+'" d="M'+pt(u,r)+'L'+pt(u,R)+'A'+R+' '+R+' 0 0 1 '+pt(v,R)+'L'+pt(v,r)+'A'+r+' '+r+' 0 0 0 '+pt(u,r)+'Z" fill="color-mix(in srgb,'+color+',white '+shade+'%)" style="stroke-width:.6"/>'
    let start=a
    item.children.forEach((g,j)=>{
     const end=start+(g.children?.length||1)*stepLeaf
     if(!depth)paths+=ring(190,210,start,end,j%2?25:12)
     start=end
    })
    leaves.forEach((l,j)=>paths+=ring(depth?197:210,231,a+j*stepLeaf,a+(j+1)*stepLeaf,j%3*13+22))
   }
   const tilt=angle>90?angle+180:angle
   labels+='<text transform="translate('+pt(angle,depth<2?124:145)+') rotate('+tilt+')" text-anchor="middle" '+(item.name.length>14?'textLength="121" lengthAdjust="spacingAndGlyphs"':'')+' dy=".35em">'+item.name+'</text>'
   const btn=document.createElement('button')
   btn.type='button';btn.textContent=item.name;btn.style.setProperty('--swatch',color)
   btn.onclick=()=>{
    const keyboard=btn.matches(':focus-visible');if(depth===3)route.pop()
    route.push(item);paint()
    if(!reduce.matches)wheel.animate([{opacity:.55,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:240})
    if(keyboard)choices.firstChild.focus({preventScroll:true})
   }
   actions.push(btn);choices.append(btn)
  })
  wheel.innerHTML='<svg viewBox="0 0 480 480" aria-hidden="true">'+paths+labels+'<text x="240" y="245" text-anchor="middle" style="fill:var(--ink)">'+(depth?'Назад':'Вкус')+'</text></svg>'
  wheel.querySelectorAll('path').forEach((el,i)=>el.onclick=()=>actions[Number(el.dataset.n)].click())
  if(depth)wheel.querySelector('svg').onclick=e=>{if(e.target.tagName==='svg')back.click()}
 }
 paint()
})()
