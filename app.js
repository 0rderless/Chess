import {Chess} from './chess.js'
const $=id=>document.getElementById(id),modal=$('modal'),paths={paste:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M9 12h6 M9 16h4',camera:'M3 6h4l2-3h6l2 3h4v14H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',image:'M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M17 8h-1',flip:'M4 10a8 8 0 0 1 14-4l2 2V3m0 5h-5M20 14a8 8 0 0 1-14 4l-2-2v5m0-5h5',edit:'M4 16L17 3l4 4L8 20H4zM14 6l4 4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',history:'M3 10A9 9 0 1 1 5 18M3 4v6h6m3-3v6l4 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'}
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="'+paths[b.dataset.i]+'"/></svg>'))
function pop(title,body){modal.innerHTML='<div class=row><h2>'+title+'</h2><button class=icon id=close aria-label=Close>✕</button></div>'+body;$('close').onclick=()=>modal.close();if(!modal.open)modal.showModal();modal.scrollTop=0}
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('Storage unavailable. Changes will only last this session.')}}
const start='rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR',name=c=>c==='w'?'White':'Black',sq=i=>'abcdefgh'[i%8]+(8-(i>>3)),idx=s=>(8-Number(s[1]))*8+'abcdefgh'.indexOf(s[0]),src=p=>(p===p.toUpperCase()?'w':'b')+p.toLowerCase()+'.svg',pieces={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'}
let side=read('side','w'),bottom=side,turn=side,B=[...start],rights='KQkq',ep='-',warnings=[],templates=read('templates',null),history=read('games',[]),lines=[],worker,selected=0,training=false
let scanned=false,unclear=false
function orientPhoto(board,marks,choice,hint,previous){
 let strength=0,total=0
 board.forEach((p,i)=>{
  if(p==='.')return
  const weight=({p:1.6,k:2,r:1.2})[p.toLowerCase()]||.6
  strength+=((i>>3)-3.5)*(p===p.toUpperCase()?1:-1)*weight
  total+=weight
 })
 const explicit=choice==='b'||choice==='w'
 const known=hint==='b'||hint==='w'
 const unsure=!explicit&&!known&&(total<6||Math.abs(strength)<total*.55)
 const color=explicit?choice:known?hint:unsure?previous:strength<0?'b':'w'
 return {color,unsure,position:color==='b'?[...board].reverse():board,marks:color==='b'?marks.map(i=>63-i):marks}
}
function setPhoto(board,marks,hint){
 const photo=orientPhoto(board,marks,'auto',hint,side)
 scanned=true;unclear=photo.unsure
 B=photo.position;warnings=photo.marks;turn=bottom=side=photo.color
 save('side',side);rights=B.join('')===start?'KQkq':'-';ep='-'
}
function load(fen,title){let g=new Chess(fen);scanned=unclear=false;B=g.board().flat().map(p=>!p?'.':p.color==='w'?p.type.toUpperCase():p.type);[,turn,rights,ep]=g.fen().split(' ');warnings=[];change(title)}
import {remember,recall,crop,recognise,monthlyUsage} from './gemini.js?v=8'
let apiKey='',saved=false,cloud=false,storageError=false
const ready=recall().then(k=>{apiKey=k;saved=!!k;cloud=saved&&read('geminiEnabled',true)}).catch(()=>storageError=true)
function modeLabel(){
 $('ai').textContent=cloud?'Flash-Lite · On':'Gemini AI'
 $('profile').textContent=cloud?'No training needed':templates?'Piece profile saved':'Local scan needs setup'
 $('train').hidden=cloud
 $('train').style.display=cloud?'none':''
}
$('ai').onclick=async()=>{
 await ready
 pop('Gemini 3.5 Flash-Lite','<p>Read a board without teaching the pieces. Each time you tap Send to Gemini, the selected board area goes to Google. API charges may apply. Stockfish runs locally.</p><label for=secret>Gemini API key</label><input type=password id=secret autocomplete=off autocapitalize=none spellcheck=false style="display:block;width:100%;padding:12px;background:#111115;border:1px solid #777;border-radius:10px;margin:8px 0 14px" placeholder="'+(apiKey?'Leave blank to keep current key':'Enter a new key')+'"><label><input id=keep type=checkbox '+(saved?'checked':'')+'> Remember on this device</label><p>Use only on a trusted device. Scripts on this site can access a saved key. Clearing site data removes it.</p><button id=enable class="wide primary">Use Gemini</button><div class="row tools"><button id=local>Use local scanner</button><button id=forgetKey>Forget key</button></div><button class=wide id=testScan>Test scanner</button><small>One Gemini request using a built-in sample board. API charges may apply.</small><p role=status id=notice></p><strong id=usage></strong><p>Device count for this key, including failed attempts. The target is 1,000. Check for at least 36 requests per day for Gemini 3.5 Flash-Lite. <a href="https://aistudio.google.com/rate-limit" target=_blank rel=noreferrer>Check Google limits</a></p>')
 async function displayUsage(){
  const el=$('usage'),k=$('secret').value.trim()||apiKey
  if(!k){el.textContent='Enter a key to track monthly requests.';return}
  const stats=await monthlyUsage(k)
  el.textContent=stats?(stats.scans+stats.tests).toLocaleString()+' / 1,000 requests this month · '+stats.scans+' scans · '+stats.tests+' tests':'Usage tracking unavailable'
 }
 displayUsage()
 $('secret').onchange=displayUsage
 $('testScan').onclick=async()=>{
  const key=$('secret').value.trim()||apiKey,note=$('notice'),button=$('testScan')
  if(!key)return note.textContent='Enter a key first.'
  const controller=new AbortController(),stop=()=>controller.abort(),timer=setTimeout(stop,60000)
  modal.addEventListener('close',stop,{once:true})
  button.disabled=true;note.textContent='Testing Gemini 3.5 Flash-Lite…'
  try{
   const sample='r.bq.rk.ppp..ppp..np.n....b.p.....B.P.....NP.N..PPP..PPPR.BQ.RK.'
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=800
   const ctx=canvas.getContext('2d')
   await Promise.all([...sample].map(async(p,i)=>{
    const x=i%8*100,y=(i>>3)*100
    ctx.fillStyle=(i+(i>>3))%2?'#769656':'#eeeed2'
    ctx.fillRect(x,y,100,100)
    if(p!=='.'){const im=new Image();im.src=src(p);await im.decode();ctx.drawImage(im,x+4,y+4,92,92)}
   }))
   const result=await recognise(key,canvas.toDataURL('image/jpeg',.94).split(',')[1],controller.signal,true)
   const hits=result.board.filter((p,i)=>p===sample[i]).length
   note.textContent='Gemini responded. '+hits+'/64 sample squares correct. '+(hits===64?'Check real photos before analysis.':'Review misread pieces carefully.')
  }catch(e){note.textContent=e.name==='AbortError'?'Test cancelled or timed out.':e.name==='Error'?e.message:'Test failed. Check your connection.'}
  finally{if(button===$('testScan'))displayUsage();clearTimeout(timer);modal.removeEventListener('close',stop);button.disabled=false}
 }
 if(storageError)$('notice').textContent='Saved key unavailable. You can use a key for this session.'
 $('local').onclick=()=>{cloud=false;save('geminiEnabled',false);modeLabel();modal.close()}
 async function update(forget){
  const field=$('secret'),k=forget?'':field.value.trim()||apiKey,keep=!forget&&$('keep').checked
  if(!forget&&(!k||/\s/.test(k)))return $('notice').textContent='Enter a Gemini API key.'
  const controls=modal.querySelectorAll('button,input')
  controls.forEach(b=>b.disabled=true)
  try{
   if(keep||saved||forget||storageError)await remember(keep?k:'')
   apiKey=k;cloud=!!k;saved=keep;storageError=false;field.value=''
   save('geminiEnabled',cloud);modeLabel();modal.close()
  }catch{controls.forEach(b=>b.disabled=false);$('notice').textContent='Could not change device storage. Check browser permissions.'}
 }
 $('enable').onclick=()=>update(false);$('forgetKey').onclick=()=>update(true)
 modal.addEventListener('close',()=>{$('secret')&&($('secret').value='')},{once:true})
}
ready.then(modeLabel)

function fen(){return B.join('').match(/.{8}/g).map(r=>r.replace(/\.+/g,m=>m.length)).join('/')+' '+turn+' '+(rights||'-')+' '+ep+' 0 1'}
function change(title){worker?.terminate();worker=null;lines=[];$('results').innerHTML='<p>Analyse the position to see suggested moves and replies.</p>';$('analyse').lastChild.textContent='Analyse position';if(title)$('title').textContent=title;render()}
function render(){
$('status').textContent=(unclear?'Unsure of colour · Edit to correct · ':scanned&&turn===side?'Your turn · ':'')+name(turn)+' to move · '+(warnings.length?warnings.length+' to review in orange':'Tap any square to edit')
modeLabel();$('train').textContent=templates?'Recalibrate':'Set up'
let board=$('board');board.innerHTML=''
for(let j=0;j<64;j++){let i=bottom==='w'?j:63-j,p=B[i],b=document.createElement('button');b.className='sq '+((j+(j>>3))%2?'dark ':'')+(warnings.includes(i)?'warn':'');b.setAttribute('aria-label',sq(i)+' '+(p==='.'?'empty':name(src(p)[0])+' '+pieces[p.toLowerCase()]));b.innerHTML=(p==='.'?'':'<img draggable=false src="'+src(p)+'" alt="">')+(j%8?'':'<span>'+sq(i)[1]+'</span>')+(j<56?'':'<span class=f>'+sq(i)[0]+'</span>');b.onclick=()=>palette(i);board.append(b)}
if(lines.length)arrow(lines[selected].pv[0])
}
function palette(i){pop('Edit '+sq(i),'<div class=palette></div><button class=wide id=empty>Empty square</button>');function put(p){B[i]=p;warnings=warnings.filter(n=>n!==i);modal.close();change('Edited position')}
for(let p of 'KQRBNPkqrbnp'){let b=document.createElement('button');b.innerHTML='<img src="'+src(p)+'" alt="'+name(src(p)[0])+' '+pieces[p.toLowerCase()]+'">';b.onclick=()=>put(p);modal.querySelector('.palette').append(b)}$('empty').onclick=()=>put('.')}
$('flip').onclick=()=>{bottom=bottom==='w'?'b':'w';render()}
$('reset').onclick=()=>{bottom=side;load(new Chess().fen(),'Starting position')}
$('edit').onclick=()=>{pop('Edit board','<div class="row tools"><button id=correct></button><button id=more>Special moves</button></div><p>Tap a square on the board to replace or remove its piece. You can also paste a FEN position below.</p><input type=text id=fen><div class="row tools"><button id=clear>Clear board</button><button class=primary id=apply>Load FEN</button></div>');
 $('more').onclick=specialMoves
 $('correct').textContent=scanned?'I’m '+name(side==='w'?'b':'w'):'Switch turn'
 $('correct').onclick=()=>{
  if(scanned){
   B.reverse();warnings=warnings.map(i=>63-i);rights='-'
   turn=bottom=side=side==='w'?'b':'w';save('side',side);unclear=false
  }else turn=turn==='w'?'b':'w'
  ep='-';modal.close();change()
 }
 $('fen').value=fen();$('apply').onclick=()=>{try{load($('fen').value.trim(),'Imported position');modal.close()}catch(e){alert(e.message)}};$('clear').onclick=()=>{scanned=unclear=false;B=Array(64).fill('.');rights=ep='-';warnings=[];change('Empty board');modal.close()}}
function specialMoves(){pop('Special moves','<p>Photos can’t show whether a king or rook moved earlier. Enable only the castling rights still available.</p>'+['White kingside','White queenside','Black kingside','Black queenside'].map((s,i)=>'<label><input type=checkbox value="'+'KQkq'[i]+'" '+(rights.includes('KQkq'[i])?'checked':'')+'>'+s+'</label><br>').join('')+'<p>En passant target after a two-square pawn move</p><input type=text id=ep maxlength=2><br><br><button class="wide primary" id=apply>Save</button>');$('ep').value=ep;$('apply').onclick=()=>{let v=$('ep').value.trim()||'-';if(!/^(-|[a-h][36])$/.test(v))return alert('Enter a target such as e3 or use -');ep=v;rights=[...modal.querySelectorAll(':checked')].map(b=>b.value).join('')||'-';modal.close();change()}}
$('historyBtn').onclick=()=>{pop('Recent positions',history.length?'<div id=list></div><button id=forget class=quiet>Clear history</button>':'<p>Analysed positions will appear here.</p>');history.forEach(h=>{let b=document.createElement('button');b.className='entry';b.textContent=name(h.f.split(' ')[1])+' · '+h.move+' · '+new Date(h.t).toLocaleDateString();b.onclick=()=>{modal.close();load(h.f,'Saved position')};$('list').append(b)});if(history.length)$('forget').onclick=()=>{history=[];save('games',history);modal.close()}}
$('help').onclick=()=>pop('Using KnightLens · v8','<p>Tap Paste or press ⌘V to use a copied screenshot. In Split View, choose Left or Right and align the grid. The app remembers the grid for the next paste at that size. Every scanned position assumes you are at the bottom and it is your turn. If the colour is wrong, tap Edit and select your actual colour. For Gemini, tap Gemini AI and enter your key. For local scanning, tap Set up and photograph a standard starting position on your PC. Keep the monitor straight, with all corners visible. Align the grid to the outer squares.</p><p>Use Take photo for later positions with the same piece theme. Review every piece and tap squares to fix errors. Flip changes the view. Use Edit for special moves.</p><p>Use for practice and game review. Scores are from White’s perspective. Local scanning stays on this device. Gemini sends the selected board area to Google. Piece samples and recent positions stay in browser storage.</p><p>In Safari use Share, Add to Home Screen, then Open as Web App.</p><small><a href="https://github.com/nmrugg/stockfish.js/tree/v17.1.0">Stockfish.js source</a> · <a href=gpl.txt>GPL v3</a> · <a href=chess.txt>chess.js</a> · Cburnett pieces via <a href="https://github.com/lichess-org/chessground">Chessground</a> (GPL)</small>')
function arrow(m){
$('arrow')?.remove();function xy(s){let i=idx(s);if(bottom==='b')i=63-i;return [i%8+.5,(i>>3)+.5]}
let [x,y]=xy(m),[a,b]=xy(m.slice(2)),d=Math.hypot(a-x,b-y)
$('board').insertAdjacentHTML('beforeend','<svg id=arrow viewBox="0 0 8 8"><g fill="#00e49a" opacity=".91" transform="translate('+x+' '+y+') rotate('+Math.atan2(b-y,a-x)*180/Math.PI+')"><path d="M0 -.095 H'+(d-.39)+' v-.17 L'+d+' 0 l-.39 .265 v-.17 H0Z"/><circle r=".14"/></g></svg>')}
function show(i){selected=i;let m=lines[i].pv[0],g=new Chess(fen()),a=g.move(m),reply=lines[i].pv[1];arrow(m);$('results').innerHTML='<p>'+name(turn)+' · '+pieces[a.piece]+' from <em>'+a.from+'</em> to <em>'+a.to+'</em>'+(a.promotion?' · Promote to '+pieces[a.promotion]:'')+(reply?'<br>Likely reply · '+g.move(reply).san:'')+'</p>'
lines.forEach((l,j)=>{let b=document.createElement('button');b.className=i===j?'chosen':'';b.innerHTML='<span>'+(j+1)+'. '+new Chess(fen()).move(l.pv[0]).san+'</span><span>'+l.score+'</span>';b.onclick=()=>show(j);$('results').append(b)})}
$('analyse').onclick=()=>{
change();let g,f=fen(),msg=s=>{$('results').textContent=s;$('analyse').lastChild.textContent='Analyse position'}
try{g=new Chess(f);for(let [r,k,t] of [['K',60,63],['Q',60,56],['k',4,7],['q',4,0]])if(rights.includes(r)&&(B[k]!== (k===4?'k':'K')||B[t]!== (k===4?'r':'R')))throw Error('Check castling rights under Edit.')
if(g.isAttacked(sq(B.indexOf(turn==='w'?'k':'K')),turn))throw Error('The opposite king is in check. Verify whose turn it is.')
for(let c of ['w','b']){let ps=B.filter(p=>p!=='.'&&src(p)[0]===c);if(ps.length>16||ps.filter(p=>p.toLowerCase()==='p').length>8)throw Error('Too many pieces. Check the board.')}
if(ep!=='-'&&(B[idx(ep)]!=='.'||B[idx(ep)+(turn==='w'?8:-8)]!==(turn==='w'?'p':'P')))throw Error('Check the en passant target.')
}catch(e){return msg(e.message)}
if(g.isGameOver())return msg(g.isCheckmate()?'Checkmate':g.isStalemate()?'Stalemate':'Draw')
let w=worker=new Worker('stockfish-17.1-lite-single-03e3232.js'),send=s=>w.postMessage(s),n=Math.min(3,g.moves().length),sets={}
$('analyse').lastChild.textContent='Analysing…';$('results').textContent='Starting Stockfish…'
function fail(){if(w===worker){clearTimeout(timer);w.terminate();msg('Engine unavailable. Check your connection and retry.')}}
w.onerror=fail;let timer=setTimeout(fail,25000)
w.onmessage=({data:s})=>{if(w!==worker)return
if(s==='uciok'){send('setoption name MultiPV value '+n);send('isready')}
if(s==='readyok'){send('position fen '+f);send('go movetime 1500')}
let match=s.match(/depth (\d+).*multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)/)
if(match){let [,d,j,t,v,p]=match;v*=turn==='w'?1:-1;let set=sets[d]??=[];set[j-1]={pv:p.trim().split(' '),score:t==='mate'?(v>0?'White':'Black')+' mates in '+Math.abs(v):(v>=0?'+':'')+(v/100).toFixed(2)};if(set.filter(Boolean).length===n)lines=set.slice();$('results').textContent='Searching · depth '+d}
if(s.startsWith('bestmove')){clearTimeout(timer);w.terminate();if(!lines.length)return fail();$('analyse').lastChild.textContent='Analyse position';show(0);history=[{f,move:lines[0].pv[0],t:Date.now()},...history.filter(h=>h.f!==f)].slice(0,20);save('games',history);$('output').scrollIntoView({block:'nearest',behavior:'smooth'})}}
send('uci')}
load('r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1','Example position')
function setup(){pop('Learn your pieces','<p>Set your board to the standard starting position with all 32 pieces. Photograph it straight on, including the four corners. Use the same theme for future scans.</p><div class="row tools"><button class=primary id=snap>Take photo</button><button id=pick>Upload</button></div><button class=wide id=pasteTraining>Paste screenshot</button>');$('pasteTraining').onclick=()=>pasteScreenshot(true);$('snap').onclick=()=>choose('photo',true);$('pick').onclick=()=>choose('file',true)}
function choose(id,learn){training=learn;$(id).value='';$(id).click()}
$('train').onclick=setup
for(let [button,input] of [['camera','photo'],['upload','file']]){
$(button).onclick=()=>cloud||templates?choose(input,false):setup()
$(input).onchange=e=>{let file=e.target.files[0];if(file)openPhoto(file)}
}
function pasteFallback(learn){
 pop('Paste screenshot','<p>Copy a screenshot, then touch and hold inside this box and choose Paste. With a keyboard, press ⌘V.</p><div id=pasteBox role=textbox aria-label="Paste screenshot here" contenteditable=true spellcheck=false></div><p id=pasteHint role=status></p><button class=wide id=browse>Upload instead</button>')
 const box=$('pasteBox')
 box.dataset.learn=learn?'yes':'no'
 box.onbeforeinput=e=>e.preventDefault()
 box.oninput=()=>box.replaceChildren()
 box.focus()
 $('browse').onclick=()=>choose('file',learn||(!cloud&&!templates))
}
async function acceptScreenshot(blob,learn){
 await ready
 training=learn||(!cloud&&!templates)
 return openPhoto(blob,true)
}
async function pasteScreenshot(learn=false){
 let blob
 try{
  const items=await navigator.clipboard.read()
  for(const item of items){
   const type=item.types.find(t=>/^image\/(png|jpeg|webp|heic|heif)$/i.test(t))
   if(type){blob=await item.getType(type);break}
  }
 }catch{}
 if(!blob)return pasteFallback(learn)
 await acceptScreenshot(blob,learn)
}
$('paste').onclick=()=>pasteScreenshot()
document.addEventListener('paste',e=>{
 const box=$('pasteBox')
 if(e.target.closest?.('input,textarea')||modal.open&&!box&&!$('pasteTraining'))return
 const data=e.clipboardData
 const image=[...(data?.files||[])].find(f=>f.type.startsWith('image/'))||[...(data?.items||[])].find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile()
 if(box||image)e.preventDefault()
 if(image)acceptScreenshot(image,box?.dataset.learn==='yes'||!!$('pasteTraining'))
 else if(box)$('pasteHint').textContent='Copy the screenshot itself, then paste again.'
})
async function openPhoto(file,pasted=false){
let im=new Image(),url=URL.createObjectURL(file);im.src=url
try{await im.decode()}catch{return alert('Could not read the photo. Try a JPEG or PNG.')}finally{URL.revokeObjectURL(url)}
let src=document.createElement('canvas'),scale=Math.min(1,2000/Math.max(im.width,im.height)),W=src.width=Math.round(im.width*scale),H=src.height=Math.round(im.height*scale),ctx=src.getContext('2d');ctx.drawImage(im,0,0,W,H)
pop(training?'Starting position':'Align board','<p>Drag the four handles to the outer corners of the 64 squares. Exclude the border and labels.</p>'+(pasted?'<div id=zones class=group><button data-zone=left>Left</button><button data-zone=full>Full</button><button data-zone=right>Right</button></div>':'')+'<canvas id=crop></canvas><p id=scanNote></p><button class="wide primary" id=read>'+(training?'Save piece profile':cloud?'Send to Gemini':'Read position')+'</button>')
if(cloud&&!training)$('scanNote').textContent='Only the area inside the grid goes to Google. Check the corners before sending.'
let c=$('crop'),g=c.getContext('2d'),pad=Math.max(W,H)*.055;c.width=W+2*pad;c.height=H+2*pad;c.style.width=Math.min(modal.clientWidth-40,innerHeight*.5*c.width/c.height)+'px'
let s=Math.min(W,H)*.44,P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[W/2+x*s,H/2+y*s]),drag=-1
function projection(){
let [[a,b],[c,d],[e,f],[h,i]]=P,u=c-e,v=h-e,w=a-c+e-h,x=d-f,y=i-f,z=b-d+f-i,det=u*y-v*x,l=(w*y-z*v)/det,m=(u*z-x*w)/det
return (r,t)=>[(a+(c-a+l*c)*r+(h-a+m*h)*t)/(1+l*r+m*t),(b+(d-b+l*d)*r+(i-b+m*i)*t)/(1+l*r+m*t)]}
function draw(){g.setTransform(1,0,0,1,pad,pad);g.drawImage(src,0,0);let map=projection(),k=c.width/c.clientWidth;g.strokeStyle='#baffdc';g.lineWidth=k;g.beginPath()
for(let i=0;i<=8;i++){g.moveTo(...map(0,i/8));g.lineTo(...map(1,i/8));g.moveTo(...map(i/8,0));g.lineTo(...map(i/8,1))}g.stroke()
for(let p of P){g.beginPath();g.arc(...p,9*k,0,7);g.fillStyle='#7645ff';g.fill();g.lineWidth=2*k;g.stroke()}}
function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width-pad,(e.clientY-r.top)*c.height/r.height-pad]}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);let [x,y]=point(e),ds=P.map(p=>Math.hypot(p[0]-x,p[1]-y));drag=ds.indexOf(Math.min(...ds))}
c.onpointermove=e=>{if(drag<0)return;let [x,y]=point(e);P[drag]=[Math.max(0,Math.min(W,x)),Math.max(0,Math.min(H,y))];draw()}
c.onlostpointercapture=()=>drag=-1
const key='pasteGrid:'+W+'x'+H
if(pasted){
 const last=read(key,null)
 function preset(zone,points){
  const half=zone!=='full',x=W*(zone==='left'?.25:zone==='right'?.75:.5),r=Math.min(half?W/2:H,W,H)*.45
  P=points||[[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>[x+r*dx,H/2+r*dy])
  for(const b of $('zones').children){b.className=b.dataset.zone===zone?'on':'';b.onclick=()=>{if(!$('read').disabled)preset(b.dataset.zone)}}
  draw()
 }
 preset(last?.zone||'full',last?.points)
}else draw()
$('read').onclick=async()=>{
if(P.some(([x,y],i)=>{let [a,b]=P[(i+1)%4],[u,v]=P[(i+2)%4];return (a-x)*(v-y)-(b-y)*(u-x)<10000}))return alert('Align all corners in order or use a larger photo.')
if(pasted)save(key,{zone:$('zones').querySelector('.on').dataset.zone,points:P})
let map=projection(),data=ctx.getImageData(0,0,W,H).data
if(cloud&&!training){
 const controller=new AbortController(),btn=$('read'),note=$('scanNote'),timer=setTimeout(()=>controller.abort(),60000)
 const cancel=()=>controller.abort()
 modal.addEventListener('close',cancel,{once:true})
 btn.disabled=true;btn.textContent='Reading board…';note.textContent='Sending the selected board area to Google Gemini…'
 c.style.pointerEvents='none'
 try{
  const result=await recognise(apiKey,crop(data,W,H,map,false),controller.signal)
  if(!modal.open||btn!==$('read'))return
  setPhoto(result.board,result.warnings,result.bottom)
  modal.close();change('Review Gemini scan')
  if(!B.includes('K')||!B.includes('k'))$('status').textContent='Missing king · Tap a square to correct it'
  $('board').scrollIntoView({block:'nearest'})
 }catch(e){note.textContent=e.name==='AbortError'?'Scan timed out. Try again.':e.name==='Error'?e.message:'Connection failed. Check your network or try local scanning.'}
 finally{clearTimeout(timer);modal.removeEventListener('close',cancel);btn.disabled=false;btn.textContent='Send to Gemini';c.style.pointerEvents=''}
 return
}
let samples=Array.from({length:64},(_,i)=>{let j=i,vals=[],bg=[]
for(let y=0;y<24;y++)for(let x=0;x<24;x++){let sum=0
for(let u of [.25,.75])for(let v of [.25,.75]){let [a,b]=map((j%8+(x+u)/24)/8,((j>>3)+(y+v)/24)/8),k=(Math.floor(b)*W+Math.floor(a))*4;sum+=(data[k]+2*data[k+1]+data[k+2])/16}
vals.push(sum);if((x<5||x>18)&&(y<6||y>20))bg.push(sum)}
let median=bg.sort((a,b)=>a-b)[bg.length>>1]
return vals.map((v,k)=>{let x=k%24,y=Math.floor(k/24);return x<1||x>22||y<1||y>22?0:Math.round(Math.sign(v-median)*Math.min(1,Math.max(0,Math.abs(v-median)-12)/65)*100)})})
if(training){
if(samples.filter((a,i)=>start[i]!=='.'&&energy(a)>12).length<28||samples.filter((a,i)=>start[i]==='.'&&energy(a)>15).length>5)return alert('Starting position unclear. Check the grid, lighting and all 32 pieces.')
const pawnTone=row=>samples.slice(row*8,row*8+8).reduce((sum,tile)=>sum+tile.reduce((v,n,k)=>v+(k%24>=10&&k%24<=13&&k>=192&&k<408?n:0),0),0)
const rev=pawnTone(6)<pawnTone(1)
if(rev)samples.reverse()
templates=samples;save('templates',samples);side=bottom=rev?'b':'w';save('side',side);modal.close();load(new Chess().fen(),'Starting position');$('profile').textContent='Ready for your next photo';return}
warnings=[];B=samples.map((a,i)=>{if(energy(a)<9)return '.'
let scores={}
templates.forEach((b,j)=>{let p=start[j];if(p==='.')return;let score=compare(a,b);scores[p]=Math.max(scores[p]||0,score)})
let [[p,v],[,second]]=Object.entries(scores).sort((a,b)=>b[1]-a[1]);if(v<.74||v-second<.045)warnings.push(i);return v<.29?'.':p})
setPhoto(B,warnings);modal.close();change('Scanned position');$('board').scrollIntoView({block:'nearest'})}
}
function energy(a){return a.reduce((s,v)=>s+v*v,0)/10000}
function compare(a,b){let best=0,den=Math.sqrt(energy(a)*energy(b))*10000
for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let s=0;for(let k=25;k<551;k++)s+=a[k]*b[k+dy*24+dx];best=Math.max(best,s/(den||1))}return best}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})

