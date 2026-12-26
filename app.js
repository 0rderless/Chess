import {Chess} from './chess.js'
const $=id=>document.getElementById(id),files='abcdefgh',other=c=>c==='w'?'b':'w',colour=c=>c==='w'?'White':'Black'
const paths={play:'M5 3L21 12L5 21Z',stop:'M4 4H20V20H4Z',plus:'M5 12h14M12 5v14',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',bulb:'M9 18h6M10 21h4M9 15C9 13 5 12 5 8a7 7 0 1 1 14 0c0 4-4 5-4 7Z',undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12h-3',flip:'M4 10a8 8 0 0 1 14-4l2 2V3m0 5h-5M20 14a8 8 0 0 1-14 4l-2-2v5m0-5h5',settings:'M4 7h5m4 0h7M4 17h8m4 0h4M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const names='Pip Moss Dot Kip Basil Finn Pebble Hazel Echo Sage Jasper River Ember Nova Scout Orion Atlas Luna Comet Zenith Titan Vega Onyx Helix Apex'.split(' ')
const groups=['Beginner','Casual','Intermediate','Advanced','Expert','Master','Maximum']
const grade=l=>groups[l<=4?0:l<=8?1:l<=12?2:l<=16?3:l<=20?4:l<25?5:6]
const pieceNames={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'},values={p:1,n:3,b:3,r:5,q:9,k:0}
const src=p=>p.color+p.type+'.svg',img=p=>'<img draggable="false" alt="" src="'+src(p)+'">'
function avatar(l){
 const color=['#b8ea8c','#ffc471','#9bdbff','#ff9b85','#cab3ff'][(l-1)%5],face=['M21 30v4m14-4v4','M19 32l4-3m10 0 4 3','M19 31h5m8 0h5','M19 29l5 3m8 0 5-3','M20 32v.3m16-.3v.3'][(l-1)%5]
 const hat=l>20?'<path d="M16 16 13 5l10 5 5-9 5 9 10-5-3 11Z" fill="#ffce62"/>':'<path stroke="#172b27" stroke-width="3" d="M28 17V9"/><circle cx="28" cy="8" r="4" fill="#19342e"/>'
 return '<span class=avatar><svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" fill="'+color+'"/>'+hat+'<path d="M5 58q2-14 23-14t23 14" fill="#253e38"/><rect x="4" y="25" width="48" height="12" rx="4" fill="#34564d"/><rect x="8" y="14" width="40" height="33" rx="12" fill="#f5f7e9"/><rect x="12" y="21" width="32" height="19" rx="8" fill="#132822"/><path d="'+face+'" stroke="'+color+'" stroke-width="4"/><path d="M25 43h6" stroke="#6c9786" stroke-width="2"/></svg></span>'
}
const who=l=>'<span class=who>'+avatar(l)+'<span><strong>'+names[l-1]+'</strong><small>Level '+l+' · '+grade(l)+'</small></span></span>'
const modal=$('modal'),board=$('board'),key='knightlens.game.v1'
function pop(title,html){modal.innerHTML='<div class=row><h2>'+title+'</h2><button id=close class=icon aria-label=Close>✕</button></div>'+html;$('close').onclick=()=>modal.close();if(!modal.open)modal.showModal();modal.scrollTop=0}
let game=new Chess(),level=6,me='w',view='w',selected='',options=[],legal=[],history=[],finished='',hint=null,reveal=false,epoch=0,notice='',timer,drag=null
try{let saved=JSON.parse(localStorage.getItem(key));if(saved&&names[saved.level-1]&&['w','b'].includes(saved.me)){
 let g=new Chess();for(const m of saved.moves)g.move(m);game=g;me=view=saved.me;level=saved.level
}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({level,me,moves:game.history()}))}catch{}}
function ending(){
 if(game.isCheckmate())return game.turn()===me?'Checkmate · '+names[level-1]+' wins':'Checkmate · You win'
 if(game.isStalemate())return 'Draw · Stalemate'
 if(game.isThreefoldRepetition())return 'Draw · Threefold repetition'
 if(game.isInsufficientMaterial())return 'Draw · Insufficient material'
 if(game.isDrawByFiftyMoves())return 'Draw · Fifty-move rule'
 return ''
}
const mine=()=>game.turn()===me&&!finished
const square=i=>files[i%8]+(8-(i>>3))
function xy(s){let i=(8-Number(s[1]))*8+files.indexOf(s[0]);if(view==='b')i=63-i;return [i%8+.5,(i>>3)+.5]}
function showArrow(){
 $('arrow')?.remove()
 if(!hint||!reveal||!mine())return
 let [x,y]=xy(hint.from),[a,b]=xy(hint.to),d=Math.hypot(a-x,b-y)
 board.insertAdjacentHTML('beforeend','<svg id=arrow viewBox="0 0 8 8"><g fill="#ffad27" opacity=".94" transform="translate('+x+' '+y+') rotate('+Math.atan2(b-y,a-x)*180/Math.PI+')"><path d="M0 -.10 H'+(d-.44)+' v-.17 L'+d+' 0 l-.44 .27 v-.17 H0Z"/><circle r=".145"/></g></svg>')
}
function paint(){
 const last=history.at(-1),check=game.inCheck()
 board.innerHTML=''
 for(let j=0;j<64;j++){
  const s=square(view==='w'?j:63-j),p=game.get(s),b=document.createElement('button')
  b.dataset.square=s
  b.className='cell'+((j+(j>>3))%2?' dark':'')+([last?.from,last?.to].includes(s)?' last':'')+(s===selected?' selected':'')+(check&&p?.type==='k'&&p.color===game.turn()?' check':'')+(options.some(m=>m.to===s)?p?' take':' legal':'')
  b.setAttribute('aria-label',s+' '+(p?colour(p.color)+' '+pieceNames[p.type]:'empty'))
  b.innerHTML=(p?img(p):'')+(j%8?'':'<span>'+s[1]+'</span>')+(j<56?'':'<span class=file>'+s[0]+'</span>')
  b.onclick=e=>{if(!e.detail)tap(s)}
  board.append(b)
 }
 showArrow()
}
let auto=false,autoTimer
function stopAuto(){
 clearTimeout(autoTimer)
 if(auto)reveal=false
 auto=false
}
function autoStep(){
 clearTimeout(autoTimer)
 if(!auto||!mine()||!hint||modal.open)return
 const id=epoch,move=hint
 autoTimer=setTimeout(()=>{
  if(auto&&mine()&&id===epoch&&move===hint&&!modal.open)play(move)
 },450)
}
$('auto').onclick=()=>{
 if(auto)stopAuto()
 else if(!finished&&!notice){
  auto=true;reveal=true;selected='';options=[];drag=null
  autoStep()
 }
 paint();status()
}
modal.addEventListener('close',autoStep)
function status(){
 $('auto').disabled=!!finished||!!notice
 $('auto').setAttribute('aria-pressed',String(auto))
 $('auto').innerHTML=auto?icon('stop')+'Stop':icon('play')+'Auto play'

 $('hint').disabled=auto||!mine()||!!notice
 $('hint').lastChild.textContent=auto?'Best move':reveal&&hint?'Hide move':reveal?'Finding move…':'Best move'
 $('message').textContent=finished||notice||(!mine()?names[level-1]+' is thinking…':reveal&&hint?
  (hint.san.endsWith('#')?'Checkmate · ':hint.mate>0?'Mate in '+hint.mate+' · ':'')+pieceNames[hint.piece]+' from '+hint.from+' to '+hint.to+(hint.promotion?' · Promote to '+pieceNames[hint.promotion]:'')+' ('+hint.san+')':
  auto?'Auto play · Stockfish is choosing your move…':reveal?'Checking the strongest continuation…':game.inCheck()?'You’re in check. Protect your king.':hint?'Move ready. Tap Best move for a hint.':'Tap a piece to see its legal moves.')
 showArrow()
}
function render(){
 paint()
 const balance=game.board().flat().reduce((v,p)=>v+(p?(p.color===me?1:-1)*values[p.type]:0),0)
 for(const c of ['w','b']){
  const human=c===me,active=game.turn()===c&&!finished,score=human?balance:-balance
  const captures=history.filter(m=>m.color===c&&m.captured).sort((a,b)=>values[a.captured]-values[b.captured]).map(m=>img({color:other(c),type:m.captured})).join('')
  $(c===view?'bottom':'top').innerHTML=(human?'<span class=avatar>'+img({color:me,type:'k'})+'</span>':avatar(level))+'<div><strong>'+(human?'You':names[level-1])+'</strong><small>'+colour(c)+(human?'':' · Level '+level)+'</small></div><div class=right><div class=captures>'+captures+(score>0?'<span>+'+score+'</span>':'')+'</div></div>'+(active?'<span class=turn>'+(human?'Your turn':'Thinking…')+'</span>':'')
 }
 $('tier').textContent=grade(level);$('opponent').innerHTML=who(level)+icon('settings')
 $('undo').disabled=!history.some(h=>h.color===me)
 $('count').textContent=history.length?Math.ceil(history.length/2)+(history.length<=2?' turn':' turns'):''
 let html=''
 for(let j=0;j<history.length;j+=2)html+='<div class=moves><small>'+(1+j/2)+'.</small><span>'+history[j].san+'</span><span>'+(history[j+1]?.san||'')+'</span></div>'
 $('log').innerHTML=html||'<p class=empty>Your moves will appear here.</p>'
 $('log').scrollTop=$('log').scrollHeight
 status()
}
function tap(s){
 if(auto||!mine()||!s)return
 const possible=options.filter(m=>m.to===s)
 if(possible.length>1){
  pop('Promote pawn','<div class=promotion>'+possible.map(m=>'<button aria-label="'+pieceNames[m.promotion]+'">'+img({type:m.promotion,color:me})+'</button>').join('')+'</div>')
  modal.querySelectorAll('.promotion button').forEach((b,i)=>b.onclick=()=>{modal.close();play(possible[i])})
 }else if(possible.length)play(possible[0])
 else{selected=selected!==s&&game.get(s)?.color===me?s:'';options=legal.filter(m=>m.from===selected);paint()}
}
board.onpointerdown=e=>{
 if(auto||!mine()||!e.isPrimary||e.button!==0)return
 const s=e.target.closest('.cell')?.dataset.square
 if(!s)return
 board.setPointerCapture(e.pointerId)
 drag={s,x:e.clientX,y:e.clientY,id:e.pointerId,own:game.get(s)?.color===me}
}
board.onpointermove=e=>{
 if(!drag?.own||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(x,y)<7)return
 if(!drag.moved){drag.moved=true;selected=drag.s;options=legal.filter(m=>m.from===selected);paint()}
 const cell=board.querySelector('[data-square="'+drag.s+'"]')
 cell.style.zIndex=2;cell.querySelector('img').style.transform='translate('+x+'px,'+y+'px)'
}
board.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const d=drag;drag=null
 const s=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')?.dataset.square
 if(d.moved)paint()
 if(s&&(!d.moved||d.s!==s))tap(s)
}
board.onpointercancel=()=>{drag=null;paint()}
function play(m){game.move(m);refresh()}
$('hint').onclick=()=>{reveal=!reveal;status()}
$('flip').onclick=()=>{view=other(view);render()}
$('undo').onclick=()=>{stopAuto();do{game.undo()}while(game.turn()!==me&&game.history().length);refresh()}
let engine,ready=false,busy=false,pending=null,current=null,watchdog,attempt=0
const send=s=>engine.postMessage(s)
const uci=m=>m.from+m.to+(m.promotion||'')
function fail(){
 clearTimeout(watchdog);engine?.terminate();engine=null;ready=busy=false;current=null
 if(finished)return
 if(attempt++<1){search();return}
 stopAuto();notice='Stockfish could not load. Reconnect and reload to retry.'
 status()
 if(!mine())botMove(casual(legal),epoch)
}
function pump(){
 if(!ready||busy||!pending)return
 current=pending;pending=null;busy=true
 send('setoption name Skill Level value '+current.skill)
 send('position startpos'+(history.length?' moves '+history.map(uci).join(' '):''))
 send('go movetime '+current.ms)
 watchdog=setTimeout(fail,15000)
}
function search(){
 const coach=mine()
 pending={epoch,coach,skill:coach?20:Math.max(0,level-5),ms:coach?3200:level===25?2600:Math.round(180+level*level*2),mate:null}
 if(!engine){
  try{engine=new Worker('stockfish-17.1-lite-single-03e3232.js')}catch{return fail()}
  const w=engine
  watchdog=setTimeout(fail,20000)
  w.onerror=()=>{if(w===engine)fail()}
  w.onmessage=({data:s})=>{
   if(w!==engine)return
   if(s==='uciok'){send('setoption name Hash value 16');send('isready')}
   if(s==='readyok'){clearTimeout(watchdog);ready=true;pump();return}
   if(!busy)return
   if(s.startsWith('info ')&&current.epoch===epoch&&current.coach){
    const match=s.match(/score (cp|mate) (-?\d+).*? pv (\S+)/)
    if(match){current.mate=match[1]==='mate'?Number(match[2]):null;current.pv=match[3]}
   }
   if(!s.startsWith('bestmove '))return
   clearTimeout(watchdog)
   const job=current;busy=false;current=null
   if(job.epoch===epoch){
    const m=legal.find(a=>uci(a)===s.split(' ')[1])
    if(!m)return fail()
    attempt=0
    if(job.coach){hint={...m,mate:uci(m)===job.pv?job.mate:null};status();autoStep()}
    else botMove(m,job.epoch)
   }
   pump()
  }
  send('uci')
 }else pump()
}
const random=a=>a[Math.floor(Math.random()*a.length)]
function casual(moves){
 if(level===1)return random(moves)
 const captures=moves.filter(m=>m.captured||m.promotion)
 return random(captures.length&&Math.random()<.65?captures:moves)
}
function botMove(m,id){timer=setTimeout(()=>{if(id===epoch&&!finished&&!mine())play(m)},240)}
function refresh(){
 epoch++;clearTimeout(timer);pending=null
 if(busy)send('stop')
 selected='';drag=null;options=[];hint=null;notice='';reveal=auto
 history=game.history({verbose:true});finished=ending();if(finished)stopAuto();legal=finished?[]:game.moves({verbose:true})
 save();render()
 if(finished)return
 const mate=legal.find(m=>m.san.endsWith('#'))
 if(mine()&&mate){hint={...mate,mate:1};status();autoStep();return}
 if(!mine()&&level<=4&&Math.random()<[0,1,.85,.6,.35][level]){botMove(casual(legal),epoch);return}
 search()
}
function choose(){
 stopAuto();status()
 let l=level,c=me
 pop('New game','<div id=preview></div><div class=levelgrid>'+names.map((_,i)=>'<button data-l="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div><p id=grade></p><strong>Play as</strong><div class=choose><button data-c=w>'+img({color:'w',type:'k'})+'White</button><button data-c=b>'+img({color:'b',type:'k'})+'Black</button><button data-c=r>Random</button></div><button class=primary id=start>Start game</button>'+(history.length&&!finished?'<p>Starting a game replaces this position.</p>':''))
 function select(){
  $('preview').innerHTML=who(l)
  $('grade').textContent=l===1?'Plays random legal moves.':l<=4?'Mixes easy moves with occasional Stockfish play.':l===25?'Full Stockfish strength with 2.6 seconds per move.':'Stockfish skill '+(l-5)+' of 20. Higher levels search longer.'
  modal.querySelectorAll('[data-l],[data-c]').forEach(b=>{
   const active=Number(b.dataset.l)===l||b.dataset.c===c
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
   b.onclick=()=>{if(b.dataset.l)l=Number(b.dataset.l);else c=b.dataset.c;select()}
  })
 }
 select()
 $('start').onclick=()=>{stopAuto();level=l;me=view=c==='r'?random(['w','b']):c;game=new Chess();modal.close();attempt=0;refresh()}
}
$('opponent').onclick=$('new').onclick=choose
$('help').onclick=()=>pop('KnightLens · v10','<p>Tap a piece and its destination, or drag it. Choose New game to select a bot or change sides.</p><p>Best move shows a suggestion for your current position. Stockfish searches on your turn. A mate count shows how many moves the winning side needs against best defence. Other suggestions cannot guarantee a win.</p><p>Auto play makes your moves at Stockfish skill 20, regardless of the opponent level. It plays an immediate checkmate when available. Tap Stop to take over. Opening New game, taking back or reloading also stops it.</p><p>Take back undoes your move and the reply. Your current game saves in this browser.</p><p>Levels 1–4 include random moves. Levels 5–25 use Stockfish skill 0–20. These levels are not Elo ratings.</p><small><a href="https://github.com/nmrugg/stockfish.js">Stockfish.js 17.1 source</a> · <a href="gpl.txt">GPL v3</a> · <a href="chess.txt">chess.js</a> · Cburnett pieces via <a href="https://github.com/lichess-org/chessground">Chessground</a> (GPL)</small>')
refresh()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
