(function(){
'use strict';
var SRC='<!doctype html>\n'+document.documentElement.outerHTML;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce=(function(){try{return localStorage.getItem('cua-lop-fx')==='off'}catch(e){return false}})(),EASE='cubic-bezier(.22,1,.36,1)';
function h(tag,attrs,kids){
  var e=document.createElement(tag);
  if(attrs)Object.keys(attrs).forEach(function(k){
    var v=attrs[k];
    if(k==='class')e.className=v;else if(k==='text')e.textContent=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else if(v!==false&&v!=null)e.setAttribute(k,v);
  });
  (kids||[]).forEach(function(c){e.appendChild(typeof c==='string'?document.createTextNode(c):c)});
  return e;
}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}

var S={name:'',teacher:'',cls:'',opened:{},photoWin:null,photoDesk:null,photoLet:null,
  capWin:'Một buổi chiều ở lớp mình',capDesk:'Thứ em còn giữ lại',capLet:'Người đứng bên bục giảng',letter:null,envOpen:false};
try{var sv=JSON.parse(lsGet('cua-lop-2011')||'{}');['name','teacher','cls'].forEach(function(k){if(typeof sv[k]==='string')S[k]=sv[k]})}catch(e){}
function saveCfg(){lsSet('cua-lop-2011',JSON.stringify({name:S.name,teacher:S.teacher,cls:S.cls}));lsSet('cua-lop-ts',String(Date.now()))}
/* dữ liệu đã được người gửi nhúng sẵn trong file: người nhận mở là thấy */
var PRE={};try{PRE=JSON.parse(document.getElementById('preset').textContent)||{}}catch(e){}
function applyPreset(){var t=+lsGet('cua-lop-ts')||0;if(!PRE.ts||PRE.ts<=t||!PRE.d)return;Object.keys(PRE.d).forEach(function(k){if(typeof PRE.d[k]==='string')S[k]=PRE.d[k]})}
applyPreset();
function addr(){return S.teacher.trim()||'Thầy cô'}
function pron(){var w=S.teacher.trim().split(/\s+/)[0].toLowerCase();return (w==='thầy'||w==='cô')?w:'thầy cô'}
function cap1(s){return s.charAt(0).toUpperCase()+s.slice(1)}

/* ---------- âm thanh ---------- */
var ac=null;
function ctx(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,v,type){var c=ctx();if(!c)return;try{var t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.07,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
var mus={on:false,tm:0},PENT=[523.25,587.33,659.25,783.99,880,1046.5];
function musLoop(){
  if(!mus.on)return;
  var f=PENT[Math.floor(Math.random()*PENT.length)];
  tone(f,2.4,.03,'sine');if(Math.random()<.35)tone(f/2,3.2,.025,'triangle');
  mus.tm=setTimeout(musLoop,800+Math.random()*1000);
}
var bgm=$('#bgm'),userOff=false;
function sync(){var b=$('#musicBtn');b.setAttribute('aria-pressed',mus.on?'true':'false');b.textContent='Nhạc nền: '+(mus.on?'bật':'tắt')}
function setMusic(on){
  mus.on=on;
  if(on){var pr=bgm.play();if(pr&&pr.catch)pr.catch(function(){mus.on=false;sync()})}else bgm.pause();
  sync();
}
$('#musicBtn').addEventListener('click',function(){userOff=mus.on;setMusic(!mus.on)});
bgm.addEventListener('playing',function(){mus.on=true;sync()});
function kick(e){if(userOff||!bgm.paused)return;if(e.target&&e.target.closest&&e.target.closest('#musicBtn'))return;setMusic(true)}
['pointerdown','keydown','touchend'].forEach(function(t){document.addEventListener(t,kick,{passive:true})});
setMusic(true);

var toastT=0;
function toast(t){var el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){el.hidden=true},3200)}

/* ---------- ngày 20/11 ---------- */
(function(){
  var n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),t=new Date(n.getFullYear(),10,20),d=Math.round((t-a)/864e5),s;
  if(d===0)s='Hôm nay là 20/11, Ngày Nhà giáo Việt Nam';else if(d===1)s='Ngày mai là 20/11, Ngày Nhà giáo Việt Nam';
  else if(d>1)s='Còn '+d+' ngày nữa đến 20/11, Ngày Nhà giáo Việt Nam';else s='20/11 đã qua, lời cảm ơn thầy cô thì không bao giờ muộn';
  $('#dateLine').textContent=s;
})();

$('#themeBtn').addEventListener('click',function(){
  var r=document.documentElement,cur=r.getAttribute('data-theme');
  if(!cur)cur=(matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
  r.setAttribute('data-theme',cur==='dark'?'light':'dark');
});

/* ---------- cửa lớp -> lớp học ---------- */
$('#fTeacher').value=S.teacher;$('#fClass').value=S.cls;$('#fName').value=S.name;
var entering=false;
function swap(from,to,after){
  if(reduce||!from.animate){from.hidden=true;to.hidden=false;if(after)after();return}
  from.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale(1.07)',filter:'blur(8px)'}],{duration:450,easing:'ease-in',fill:'forwards'}).onfinish=function(){
    from.hidden=true;from.getAnimations().forEach(function(a){a.cancel()});to.hidden=false;if(after)after();
    to.animate([{opacity:0,transform:'translateY(28px) scale(.98)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:800,easing:EASE});
  };
}
function enter(){
  if(entering)return;entering=true;
  S.teacher=$('#fTeacher').value.trim();S.cls=$('#fClass').value.trim();S.name=$('#fName').value.trim();saveCfg();
  ctx();tone(196,.12,.08,'triangle');setTimeout(function(){tone(196,.12,.08,'triangle')},170);setTimeout(function(){tone(440,.5,.05)},420);
  function show(){
    var t=$('#roomTitle');t.textContent='';
    t.appendChild(document.createTextNode('Lớp '+(S.cls||'mình')+' vẫn ở đây. '));t.appendChild(h('em',{text:'Thầy cô cũng vậy.'}));
    window.scrollTo(0,0);var sw=$('#sceneWrap');sw.scrollLeft=(sw.scrollWidth-sw.clientWidth)/2;entering=false;
  }
  var im=$('.arch img'),kn=$('#knock');
  if(reduce||!im.animate){$('#cover').hidden=true;$('#room').hidden=false;show();return}
  kn.animate([{scale:1},{scale:.8},{scale:1.12},{scale:1}],{duration:380,easing:EASE});
  im.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.3)',filter:'brightness(1.3)'}],{duration:900,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  setTimeout(function(){swap($('#cover'),$('#room'),show)},380);
}
$('#coverForm').addEventListener('submit',function(e){e.preventDefault();enter()});
$('#knock').addEventListener('click',enter);
$('#backBtn').addEventListener('click',function(){tone(330,.3,.04);swap($('#room'),$('#cover'),function(){$('.arch img').getAnimations().forEach(function(a){a.cancel()});window.scrollTo(0,0)})});

/* ---------- hộp thoại ---------- */
var modal=$('#modal'),mBody=$('#mBody'),cleanup=null,lastFocus=null;
var origin=null,closing=false;
function toOrigin(d,k){var b=d.getBoundingClientRect();if(!origin)return[0,40];return[(origin.x-(b.left+b.width/2))*k,(origin.y-(b.top+b.height/2))*k]}
function openModal(title,cls,build){
  closeModal(true);lastFocus=document.activeElement;origin=null;if(window.__setOpenT)window.__setOpenT();
  if(lastFocus&&lastFocus.getBoundingClientRect&&lastFocus!==document.body){var r=lastFocus.getBoundingClientRect();origin={x:r.left+r.width/2,y:r.top+r.height/2}}
  $('#mTitle').textContent=title;$('#dlg').className='dlg '+(cls||'');mBody.textContent='';
  modal.hidden=false;document.body.classList.add('lock');modal.scrollTop=0;
  cleanup=build(mBody)||null;$('#mClose').focus({preventScroll:true});
  if(reduce||!modal.animate)return;
  var d=$('#dlg'),o=toOrigin(d,.6);
  modal.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});
  d.animate(cls==='board'?[{transform:'perspective(900px) translateY(-90px) rotateX(-28deg) scale(.92)',transformOrigin:'50% 0',opacity:0},{transform:'none',transformOrigin:'50% 0',opacity:1}]
    :[{transform:'translate('+o[0]+'px,'+o[1]+'px) scale(.3)',opacity:0},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.2,1.15,.35,1)'});
  $$('#dlg > *').forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:520,delay:200+i*90,easing:EASE,fill:'backwards'})});
}
function finishClose(silent){
  if(cleanup){try{cleanup()}catch(e){}cleanup=null}
  modal.hidden=true;document.body.classList.remove('lock');closing=false;
  modal.getAnimations().forEach(function(a){a.cancel()});$('#dlg').getAnimations().forEach(function(a){a.cancel()});
  if(!silent&&lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
}
function closeModal(silent){
  if(silent||reduce||!modal.animate||modal.hidden){finishClose(silent);return}
  if(closing)return;closing=true;
  var d=$('#dlg'),o=toOrigin(d,.6),board=d.classList.contains('board');
  modal.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-in',fill:'forwards'});
  d.animate([{transform:'none',opacity:1},{transform:board?'perspective(900px) translateY(-70px) rotateX(-20deg) scale(.94)':'translate('+o[0]+'px,'+o[1]+'px) scale(.3)',opacity:0}],{duration:360,easing:'cubic-bezier(.6,0,.8,.3)',fill:'forwards'}).onfinish=function(){finishClose(false)};
}
$('#mClose').addEventListener('click',function(){closeModal()});
modal.addEventListener('mousedown',function(e){if(e.target===modal)closeModal()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)closeModal()});

/* ---------- ảnh tải lên ---------- */
function readPhoto(file,cb){
  if(!file||!/^image\//.test(file.type))return;
  var fr=new FileReader();
  fr.onload=function(){
    var im=new Image();im.onload=function(){
      var out='',tr=[[800,.8],[720,.72],[640,.66],[560,.6],[480,.55]],t,sc,c;
      for(t=0;t<tr.length;t++){sc=Math.min(1,tr[t][0]/Math.max(im.width,im.height));c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',tr[t][1]);if(out.length<180000)break}
      cb(out);
    };im.src=fr.result;
  };fr.readAsDataURL(file);
}
var uid=0;
function photoBlock(pk,ck,emptyText){
  var box=h('div',{class:'pbox'}),id='ph'+(++uid);
  function render(){
    box.textContent='';
    var file=h('input',{type:'file',accept:'image/*',id:id,class:'vh'});
    file.addEventListener('change',function(){readPhoto(file.files[0],function(u){S[pk]=u;render();window.dispatchEvent(new Event('savephotos'))})});
    if(S[pk]){
      var cap=h('input',{class:'capin',maxlength:'60','aria-label':'Chú thích ảnh'});cap.value=S[ck];cap.addEventListener('input',function(){S[ck]=cap.value});
      box.appendChild(h('figure',{class:'polaroid'},[h('img',{src:S[pk],alt:'Ảnh em đã chọn'}),cap]));
      box.appendChild(h('label',{class:'upz small',for:id,text:'Đổi ảnh khác'}));
    }else{
      box.appendChild(h('label',{class:'upz',for:id},[h('b',{text:'Chọn một tấm ảnh'}),h('small',{text:emptyText})]));
    }
    box.appendChild(file);
  }
  render();return box;
}

/* ---------- các mục trong lớp ---------- */
var SPOTS=[
 {id:'window',label:'Cửa sổ',name:'Nắng bên ô cửa',sub:'Một tấm ảnh và vài dòng nhớ lại',x:14,y:23,fn:openWindow},
 {id:'board',label:'Bảng đen',name:'Điểm danh',sub:'Cô gọi tên, cả lớp có mặt',x:67,y:28,fn:openBoard},
 {id:'letter',label:'Bục giảng',name:'Thư gửi thầy cô',sub:'Phong bì, lá thư và một tấm ảnh',x:43,y:51.5,fn:openLetter},
 {id:'desk',label:'Bàn cuối',name:'Ngăn bàn cuối lớp',sub:'Thứ còn nằm lại trong ngăn bàn',x:79,y:92,fn:openDesk}
];
(function(){
  var scene=$('#scene'),plan=$('#plan');
  SPOTS.forEach(function(sp,idx){
    function go(){S.opened[sp.id]=true;$$('[data-id="'+sp.id+'"]').forEach(function(e){e.classList.add('done');var st=$('.st',e);if(st)st.textContent='Đã mở'});var sw=$('#sceneWrap'),el=$('.spot[data-id="'+sp.id+'"]');tone(300,.15,.04);
      if(!reduce&&el&&sw.scrollWidth>sw.clientWidth+4){sw.scrollTo({left:el.offsetLeft-sw.clientWidth/2,behavior:'smooth'});setTimeout(sp.fn,420)}else sp.fn()}
    var b=h('button',{class:'spot',type:'button','data-id':sp.id,'aria-label':sp.name,onclick:go},[h('i'),sp.label]);
    b.style.setProperty('--i',idx);b.style.left=sp.x+'%';b.style.top=sp.y+'%';scene.appendChild(b);
    plan.appendChild(h('button',{type:'button','data-id':sp.id,onclick:go},[h('span',{class:'st',text:'Chưa mở'}),h('b',{text:sp.name}),h('small',{text:sp.sub})]));
  });
})();

/* ===== Cửa sổ ===== */
function openWindow(){
  openModal('Nắng còn đọng ở ô cửa','',function(b){
    b.appendChild(h('p',{class:'sub',text:'Có những buổi học chẳng có gì đặc biệt, vậy mà lớn lên lại nhớ hoài. Em chọn một tấm ảnh kỷ niệm của lớp để đặt vào khung cửa.'}));
    b.appendChild(photoBlock('photoWin','capWin','Ảnh chỉ hiện trên máy em, không được gửi đi đâu.'));
    b.appendChild(h('p',{class:'quote',text:'Một chỗ ngồi quen, một khung cửa nhỏ, một thời có đủ cả lớp.'}));
  });
}

/* ===== Bảng đen: điểm danh ===== */
function openBoard(){
  openModal('Điểm danh','board',function(b){
    var head='20 · 11 · Điểm danh · Lớp '+(S.cls||'mình');
    function ask(){
      b.textContent='';
      b.appendChild(h('p',{class:'bhead',text:head}));
      b.appendChild(h('p',{class:'say big2',text:'"Hôm nay ai đến lớp rồi nhỉ, thưa cả lớp?"'}));
      var inp=h('input',{class:'inp',id:'bName',maxlength:'30',placeholder:'Tên em (không bắt buộc)',value:S.name,'aria-label':'Tên em'});
      b.appendChild(h('div',{style:'max-width:360px;margin:0 auto 14px'},[inp]));
      b.appendChild(h('div',{class:'row',style:'justify-content:center'},[h('button',{class:'btn primary',type:'button',text:'Điểm danh',onclick:function(){S.name=inp.value.trim();saveCfg();tone(660,.2);tone(880,.3);reply()}})]));
    }
    function reply(){
      b.textContent='';
      b.appendChild(h('p',{class:'bhead',text:head}));
      b.appendChild(h('p',{class:'say big2 yel',text:S.name?'Dạ, có em '+S.name+' ạ!':'Dạ, cả lớp có mặt ạ!'}));
      b.appendChild(h('p',{class:'say',text:'Mỗi bạn một tính, một chỗ ngồi, nhưng hôm nay cả lớp cùng nói một câu: cảm ơn '+pron()+' đã ở lại với lớp mình. Dù mai này đi đâu, chúng em vẫn nhớ lớp học này.'}));
      b.appendChild(h('div',{class:'row'},[h('button',{class:'btn',type:'button',text:'Điểm danh lại',onclick:ask})]));
    }
    ask();
  });
}

/* ===== Bục giảng: thư ===== */
function defaultLetter(){
  var P=pron();
  return addr()+' thân mến,\n\nHôm nay em viết thư này không phải để nộp bài. Em chỉ muốn nói lời cảm ơn vì những buổi học '+P+' đã kiên nhẫn với cả lớp.\n\nNhờ '+P+', em biết đứng dậy sau mỗi lần vấp ngã và tin vào mình hơn một chút.\n\nNhân ngày 20/11, em chúc '+P+' thật nhiều sức khỏe, bình an và niềm vui. Dù sau này đi đâu, em vẫn nhớ lớp học này và người đã dạy em.\n\nThương mến,\n'+(S.name||'một học trò của '+P);
}
function copyText(txt,el){
  function fb(){var t=h('textarea',{class:'inp',readonly:'readonly'});t.value=txt;el.parentNode.insertBefore(t,el);t.focus();t.select();el.textContent='Hãy sao chép đoạn văn bản ở trên.'}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){el.textContent='Đã sao chép lá thư.';el.className='msg good'}).catch(fb)}else fb()}catch(e){fb()}
}
function openLetter(){
  openModal('Thư gửi thầy cô','',function(b){
    if(S.letter===null)S.letter=defaultLetter();
    function env(back){
      b.textContent='';
      var e=h('button',{class:'env',type:'button','aria-label':'Mở phong bì'},[h('span',{class:'bk'}),h('span',{class:'lt'}),h('span',{class:'pk'}),h('span',{class:'fl'}),h('span',{class:'seal',text:'20/11'}),h('span',{class:'to',text:'Gửi '+addr()})]);
      b.appendChild(h('p',{class:'sub',style:'text-align:center',text:'Một lá thư nhỏ đang chờ. Chạm vào phong bì để mở.'}));b.appendChild(e);
      if(back&&!reduce){e.classList.add('open');e.offsetWidth;requestAnimationFrame(function(){requestAnimationFrame(function(){e.classList.remove('open');tone(300,.3,.04)})})}
      e.addEventListener('click',function(){e.classList.add('open');tone(520,.3,.05);setTimeout(function(){tone(700,.25,.03)},450);if(!reduce&&e.animate)setTimeout(function(){e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(46px) scale(.9)'}],{duration:500,easing:'ease-in',fill:'forwards'})},2350);setTimeout(function(){S.envOpen=true;read()},reduce?0:2850)},{once:true});
    }
    function read(){
      b.textContent='';
      var paper=h('div',{class:'paper'}),cm=h('p',{class:'msg',role:'status'}),editing=false,ta=null;
      paper.textContent=S.letter;
      var editBtn=h('button',{class:'btn',type:'button',text:'Sửa lời thư',onclick:function(){
        if(!editing){editing=true;ta=h('textarea',{class:'inp',id:'letterTa',maxlength:'900','aria-label':'Nội dung thư'});ta.value=S.letter;ta.style.minHeight='260px';ta.addEventListener('input',function(){S.letter=ta.value});paper.replaceWith(ta);editBtn.textContent='Xong, xem thư';ta.focus()}
        else{editing=false;paper.textContent=S.letter;ta.replaceWith(paper);editBtn.textContent='Sửa lời thư'}
      }});
      var copy=h('button',{class:'btn',type:'button',text:'Sao chép thư',onclick:function(){copyText(S.letter,cm)}});
      var fold=h('button',{class:'btn',type:'button',text:'Gấp thư lại',onclick:function(){tone(400,.25,.04);var g=function(){S.envOpen=false;env(true)};if(reduce){g();return}
        $('.two2',b).animate([{opacity:1,transform:'none'},{opacity:0,transform:'perspective(800px) rotateX(55deg) scale(.8) translateY(50px)'}],{duration:450,easing:'ease-in',fill:'forwards'}).onfinish=g}});
      var left=h('div',{},[h('p',{class:'letterhead',text:'20 / 11 · Thư của lớp '+(S.cls||'mình')}),paper,h('div',{class:'row'},[editBtn,copy,fold]),cm]);
      var right=h('div',{},[photoBlock('photoLet','capLet','Thêm ảnh thầy cô hoặc lớp để kẹp vào thư.')]);
      b.appendChild(h('div',{class:'two2'},[left,right]));
      if(!reduce&&paper.animate){paper.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(-26px)',opacity:.2},{clipPath:'inset(0 0 0 0)',transform:'none',opacity:1}],{duration:2000,easing:'cubic-bezier(.45,.05,.25,1)'});
        [right].concat($$('.row,.letterhead',left)).forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:700,delay:1200+i*180,easing:EASE,fill:'backwards'})})}
    }
    if(S.envOpen)read();else env();
  });
}

/* ===== Bàn cuối: ngăn bàn ===== */
function openDesk(){
  openModal('Có gì còn nằm trong ngăn bàn?','desk',function(b){
    b.appendChild(h('p',{class:'eyebrow',text:'Ngăn bàn cuối lớp'}));
    b.appendChild(h('p',{class:'sub',style:'margin-top:6px',text:'Mở ngăn bàn ra, em thấy một thứ gì đó. Có thể là một bó hoa, một tờ giấy nhắn, hay chiếc bánh cả lớp từng chia nhau. Chọn một tấm ảnh để đặt vào đây.'}));
    var txt=h('span',{text:'Đẩy ngăn bàn vào'}),front=h('button',{class:'dfront',type:'button','aria-expanded':'false'},[h('span',{class:'dknob'}),txt]);
    var drawer=h('div',{class:'drawer'},[front,h('div',{class:'dboxw'},[h('div',{class:'dboxin'},[h('div',{class:'dbox'},[photoBlock('photoDesk','capDesk','Ảnh chỉ hiện trên máy em.')])])])]);
    var timers=[];
    function setOpen(on){drawer.classList.toggle('open',on);front.setAttribute('aria-expanded',on?'true':'false');txt.textContent=on?'Đẩy ngăn bàn vào':'Kéo ngăn bàn ra';tone(on?150:120,1.6,.03,'sawtooth');
      if(!on&&!reduce&&front.animate)front.animate([{translate:'0 0'},{translate:'0 -4px'},{translate:'0 0'}],{duration:350,delay:650,easing:EASE})}
    front.addEventListener('click',function(){setOpen(!drawer.classList.contains('open'))});
    b.appendChild(drawer);
    timers.push(setTimeout(function(){setOpen(true)},reduce?0:700));
    b.appendChild(h('div',{class:'row',style:'margin-top:14px'},[h('button',{class:'btn primary',type:'button',text:'Đóng ngăn bàn, về lớp học',onclick:function(){
      if(reduce||!drawer.classList.contains('open')){closeModal();return}
      setOpen(false);timers.push(setTimeout(function(){closeModal()},1900))}})]));
    return function(){timers.forEach(clearTimeout)};
  });
}

/* ===== Đoạn cuối: mở khóa -> kỷ niệm -> kết thúc ===== */
S.capF1='Một kỷ niệm của lớp mình';S.capF2='Khoảnh khắc em nhớ nhất';S.capF3='Cả lớp và thầy';
try{var pv=JSON.parse(lsGet('cua-lop-2011-photos')||'{}');['photoWin','photoDesk','photoLet','capWin','capDesk','capLet','photoF1','photoF2','photoF3','capF1','capF2','capF3','letter'].forEach(function(k){if(typeof pv[k]==='string')S[k]=pv[k]})}catch(e){}
applyPreset();
(function(){
  var rain=$('#rain'),mem=$('#mem'),end=$('#end'),ask=$('#memAsk'),lockEl=$('#memLock'),bc=$('#bcount'),trio=$('#trio');
  [['photoF1','capF1'],['photoF2','capF2'],['photoF3','capF3']].forEach(function(p,i){trio.appendChild(photoBlock(p[0],p[1],'Ảnh số '+(i+1)+' · chỉ hiện trên máy em'))});

  /* một hình hoa duy nhất: hoa năm cánh màu hồng */
  var ANG=[0,72,144,216,288];
  var SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#ffe3ec"/><stop offset=".55" stop-color="#ffb3cc"/><stop offset="1" stop-color="#ec6a9b"/></radialGradient></defs>'
   +'<g fill="url(#g)" stroke="#d64a82" stroke-width="1.3" stroke-linejoin="round">'+ANG.map(function(a){return '<path transform="rotate('+a+' 50 50)" d="M50 50C33 38 33 12 45 5L50 11L55 5C67 12 67 38 50 50Z"/>'}).join('')+'</g>'
   +'<g stroke="#e0709d" stroke-width="1.4" stroke-linecap="round">'+ANG.map(function(a){return '<path transform="rotate('+a+' 50 50)" d="M50 41V28"/>'}).join('')+'</g>'
   +'<circle cx="50" cy="50" r="8" fill="#ffd36b" stroke="#e29a2e" stroke-width="1.2"/></svg>';
  var FLOWER='data:image/svg+xml;utf8,'+encodeURIComponent(SVG);
  function fimg(cls){return h('img',{class:cls||'fimg',src:FLOWER,alt:'',draggable:'false'})}

  var WISHES=[
   'Cảm ơn thầy đã kiên nhẫn với những câu hỏi ngớ ngẩn của tụi em.',
   'Em nhớ nhất lúc thầy mỉm cười khi cả lớp cuối cùng cũng hiểu bài.',
   'Cảm ơn thầy đã dạy em không chỉ con chữ mà còn cách làm người.',
   'Tụi em hứa sẽ học thật tốt để thầy được tự hào.',
   'Chúc thầy bình an, hạnh phúc và thật nhiều niềm vui.'],
   FWC=['#ff7aa8','#ffd27a','#ffffff','#ff9ed0','#9fd8ff','#c7a2ff'],
   PINK='radial-gradient(circle,#ffd6e5,#f08cb0)',DARK='#12050c',
   used=[],opened=0,memOpen=false,fwStop=null,unlocked=false,busy=false,dots=[];
  var gold=Math.random()*10;function spreadX(w){return 3+((gold+=0.618034)%1)*w}
  function rnd(a){return a[Math.floor(Math.random()*a.length)]}

  /* tiến độ 10 bông hoa */
  var dotBox=h('span',{class:'dots'}),cnt=h('span');
  WISHES.forEach(function(){var d=fimg('');d.className='';dotBox.appendChild(d);dots.push(d)});
  bc.appendChild(dotBox);bc.appendChild(cnt);
  function count(){cnt.textContent='Lời chúc đã nở: '+opened+'/'+WISHES.length}count();

  /* chuyển cảnh: vòng tròn hoa loang ra từ chỗ bấm */
  function iris(el,col,mid){
    if(busy)return;busy=true;
    if(reduce||!document.body.animate){mid();busy=false;return}
    var x=innerWidth/2,y=innerHeight/2;
    if(el&&el.getBoundingClientRect){var r=el.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2}
    var R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+20,d=h('div',{class:'iris'}),im=fimg('irisf');
    d.style.background=col;im.style.left=x+'px';im.style.top=y+'px';d.appendChild(im);document.body.appendChild(d);
    tone(523,.5,.04);tone(784,.7,.03);
    var a=d.animate([{clipPath:'circle(0px at '+x+'px '+y+'px)'},{clipPath:'circle('+R+'px at '+x+'px '+y+'px)'}],{duration:650,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});
    a.onfinish=function(){mid();var o=d.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'});o.onfinish=function(){d.remove();busy=false}};
  }

  /* mở khóa sau khi bấm hết các góc lớp */
  function check(){
    if(unlocked)return;
    var n=Math.min(Object.keys(S.opened).length,SPOTS.length);
    lockEl.textContent='Mở hết '+SPOTS.length+' góc lớp để nhận một điều bất ngờ ('+n+'/'+SPOTS.length+')';
    if(n>=SPOTS.length&&modal.hidden){
      unlocked=true;lockEl.hidden=true;ask.hidden=false;toast('Em đã mở hết các góc lớp. Có một điều bất ngờ ở cuối trang.');
      ask.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    }
  }
  check();setInterval(check,500);

  /* 10 bông hoa mang lời chúc: rơi lại từ trên cho đến khi được bấm */
  function wishFlower(i,delay){
    if(used[i]||!memOpen)return;
    var f=h('button',{class:'fl2',type:'button','aria-label':'Bông hoa mang lời chúc số '+(i+1)+', chạm để mở'},[fimg()]);
    f.style.width=(50+Math.random()*16)+'px';
    if(reduce){f.classList.add('still');f.style.left=(6+(i%5)*18)+'%';f.style.top=(28+Math.floor(i/5)*24)+'%'}
    else{f.style.left=spreadX(88)+'%';f.style.animationDuration=(12+Math.random()*9)+'s';f.style.animationDelay=(delay||0)+'s';
      f.firstChild.style.animationDuration=(3+Math.random()*2)+'s';f.addEventListener('animationend',function(){f.remove();wishFlower(i,Math.random()*3)})}
    f.addEventListener('click',function(){bloom(f,i)});
    rain.appendChild(f);
  }
  function startRain(){rain.textContent='';setTimeout(function(){for(var k=0;k<26;k++)deco(true)},0);for(var i=0;i<WISHES.length;i++)wishFlower(i,-Math.random()*14)}
  /* hoa nhỏ trang trí (cùng một hình hoa), không bấm được */
  function deco(age){
    if(!memOpen||reduce||document.hidden||rain.querySelectorAll('.fd').length>=30)return;
    var d=fimg('fimg fd');d.style.cssText='left:'+spreadX(94)+'%;width:'+(12+Math.random()*16)+'px;opacity:'+(.45+Math.random()*.45)+';--dx:'+(Math.random()*160-80)+'px;animation-duration:'+(9+Math.random()*6)+'s';
    if(age===true)d.style.animationDelay=(-Math.random()*13)+'s';d.addEventListener('animationend',function(){d.remove()});rain.appendChild(d);
  }
  setInterval(deco,450);

  function bloom(f,i){
    var r=f.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;f.remove();used[i]=true;
    for(var k=0;k<10;k++){var q=fimg('pb2'),a=k/10*6.283,d=40+Math.random()*44;
      q.style.cssText='left:'+x+'px;top:'+y+'px;--dx:'+Math.cos(a)*d+'px;--dy:'+Math.sin(a)*d+'px';
      rain.appendChild(q);(function(n){setTimeout(function(){n.remove()},1000)})(q)}
    var old=rain.querySelectorAll('.bloom');if(old.length>2)old[0].remove();
    var cw=Math.min(280,innerWidth*.84),card=h('div',{class:'bloom',role:'status'},[fimg('fimg bf2'),h('p',{text:WISHES[i]}),h('small',{text:'Chạm để đóng'})]);
    card.style.width=cw+'px';card.style.left=Math.min(Math.max(x,cw/2+8),innerWidth-cw/2-8)+'px';card.style.top=Math.min(Math.max(y,90),innerHeight-110)+'px';
    var t=setTimeout(bye,8000);function bye(){clearTimeout(t);card.classList.add('out');setTimeout(function(){card.remove()},300)}
    card.addEventListener('click',bye);rain.appendChild(card);
    tone(784+Math.random()*300,.5,.05);opened++;dots[i].className='on';count();
    if(opened>=WISHES.length){toast('Đủ '+WISHES.length+' lời chúc rồi. Bấm Kết thúc để gửi lời chúc cuối nhé!');$('#endGo').classList.add('pulse')}
  }

  /* pháo hoa: cầu, vòng và trái tim, có sao lấp lánh */
  function fireworks(){
    var cv=$('#fw'),c=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=0,H=0,parts=[],rk=[],stars=[],raf=0,tm=0;
    for(var s0=0;s0<70;s0++)stars.push({x:Math.random(),y:Math.random()*.8,p:Math.random()*6.28,r:.6+Math.random()*1.2});
    function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#12050c';c.fillRect(0,0,W,H)}
    size();window.addEventListener('resize',size);
    function launch(){rk.push({x:W*(.12+Math.random()*.76),y:H,ty:H*(.12+Math.random()*.38),vy:-(6+Math.random()*3),col:rnd(FWC)})}
    function boom(x,y,col){
      var t=Math.random(),k,a;
      if(t<.25){for(k=0;k<60;k++){a=k/60*6.283;parts.push({x:x,y:y,vx:16*Math.pow(Math.sin(a),3)*.17,vy:-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.17,l:1.25,g:.008,col:'#ff7aa8'})}}
      else if(t<.5){for(k=0;k<48;k++){a=k/48*6.283;parts.push({x:x,y:y,vx:Math.cos(a)*3.4,vy:Math.sin(a)*3.4,l:1,g:.03,col:col})}}
      else{var n=reduce?24:64;for(k=0;k<n;k++){a=Math.random()*6.283;var sp=1+Math.random()*4.2;parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,g:.04,col:Math.random()<.3?'#ffe08a':col})}}
      tone(90+Math.random()*60,.35,.04,'triangle');
    }
    function frame(ts){
      c.globalCompositeOperation='source-over';c.fillStyle='rgba(18,5,12,.22)';c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';
      stars.forEach(function(s){c.globalAlpha=.25+.25*Math.sin(ts*.002+s.p);c.fillStyle='#fff';c.beginPath();c.arc(s.x*W,s.y*H,s.r,0,6.283);c.fill()});
      for(var i=rk.length-1;i>=0;i--){var r=rk[i];r.y+=r.vy;parts.push({x:r.x,y:r.y,vx:(Math.random()-.5)*.4,vy:.6,l:.35,g:.02,col:'#ffd27a'});
        if(r.y<=r.ty){boom(r.x,r.y,r.col);rk.splice(i,1)}}
      for(var j=parts.length-1;j>=0;j--){var p=parts[j];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.987;p.vy*=.987;p.l-=.013;
        if(p.l<=0){parts.splice(j,1);continue}var al=Math.min(1,p.l);c.globalAlpha=al;c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,1+2*al,0,6.283);c.fill()}
      raf=requestAnimationFrame(frame);
    }
    launch();setTimeout(launch,300);setTimeout(launch,650);
    tm=setInterval(function(){launch();if(Math.random()<.4)launch()},reduce?2200:700);raf=requestAnimationFrame(frame);
    return function(){cancelAnimationFrame(raf);clearInterval(tm);window.removeEventListener('resize',size)};
  }

  /* các nút + chuyển cảnh */
  function lockBody(on){document.body.classList.toggle('lock',on)}
  $('#memGo').addEventListener('click',function(){iris(this,PINK,function(){mem.hidden=false;memOpen=true;lockBody(true);mem.scrollTop=0;startRain()})});
  $('#memBack').addEventListener('click',function(){iris(this,PINK,function(){mem.hidden=true;memOpen=false;rain.textContent='';lockBody(false)})});
  $('#endGo').addEventListener('click',function(){iris(this,DARK,function(){memOpen=false;rain.textContent='';end.hidden=false;if(fwStop)fwStop();fwStop=fireworks()})});
  $('#endBack').addEventListener('click',function(){iris(this,PINK,function(){if(fwStop)fwStop();fwStop=null;end.hidden=true;memOpen=true;startRain()})});

  /* tự lưu ảnh */
  var KEYS=['photoWin','photoDesk','photoLet','capWin','capDesk','capLet','photoF1','photoF2','photoF3','capF1','capF2','capF3','letter'],lastSave='';
  setInterval(function(){
    var o={};KEYS.forEach(function(k){if(S[k])o[k]=S[k]});var j=JSON.stringify(o);
    if(lastSave===''){lastSave=j;return}if(j===lastSave)return;lastSave=j;
    try{localStorage.setItem('cua-lop-2011-photos',j);lsSet('cua-lop-ts',String(Date.now()));toast('Đã lưu ảnh')}catch(e){toast('Không lưu được, bộ nhớ trình duyệt đã đầy hoặc đang bị chặn')}
  },400);
})();

  /* gợn sóng khi chạm + nội dung hộp thoại đổi cảnh mềm mại */
  document.addEventListener('pointerdown',function(e){
    if(reduce)return;var t=e.target.closest&&e.target.closest('.btn,.mini,.chip,.opt,.plan button,.spot,.x,.dfront');if(!t)return;
    var r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,i=document.createElement('span');i.className='rip';
    i.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';t.appendChild(i);setTimeout(function(){i.remove()},750);
  },{passive:true});
  var seen=new WeakSet();
  new MutationObserver(function(){
    var fresh=[];Array.prototype.forEach.call(mBody.children,function(el){if(!seen.has(el)){seen.add(el);fresh.push(el)}});
    if(reduce||!modal.animate||Date.now()-openT<900)return;
    fresh.forEach(function(el,i){if(el.classList.contains('two2')||el.classList.contains('drawer'))return;
      el.animate([{opacity:0,transform:'translateY(18px)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:650,delay:i*100,easing:EASE,fill:'backwards'})});
  }).observe(mBody,{childList:true});


  /* ===== đồ họa nâng cấp: bụi sáng, tia nắng, nghiêng 3D, vệt cánh hoa, chữ hiện dần ===== */
  (function(){
    /* tiêu đề hiện từng chữ */
    var h1=$('.cover h1'),wi=0;
    (function walk(n){Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
          var sp=document.createElement('span');sp.className='w';sp.style.setProperty('--w',wi++);sp.textContent=w;f.appendChild(sp)});c.replaceWith(f)}
      else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})})(h1);
    if(reduce)return;
    /* tia nắng trên khung cửa và lớp học */
    var arch=$('.arch'),scene=$('#scene'),ai=$('img',arch),si=$('img',scene);
    ai.after(h('div',{class:'rays'}));si.after(h('div',{class:'rays'}));
    /* nghiêng 3D theo con trỏ */
    arch.addEventListener('pointermove',function(e){var r=arch.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      arch.style.transform='perspective(900px) rotateY('+x*12+'deg) rotateX('+(-y*9)+'deg)';ai.style.translate=(-x*14)+'px '+(-y*10)+'px'});
    arch.addEventListener('pointerleave',function(){arch.style.transform='';ai.style.translate=''});
    arch.addEventListener('pointerdown',function(e){arch.dispatchEvent(new PointerEvent('pointermove',{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType}))});
    scene.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      si.style.translate=(-x*22)+'px '+(-y*12)+'px';$$('.spot',scene).forEach(function(sp,i){sp.style.translate=(x*(8+i*3))+'px '+(y*(5+i*2))+'px'})});
    scene.addEventListener('pointerleave',function(){if(e0())return;si.style.translate='';$$('.spot',scene).forEach(function(sp){sp.style.translate=''})});
    function e0(){return matchMedia('(pointer:coarse)').matches}
    var sw0=$('#sceneWrap');sw0.addEventListener('scroll',function(){var m=sw0.scrollWidth-sw0.clientWidth;if(m>4&&e0())si.style.translate=(-(sw0.scrollLeft/m-.5)*30)+'px 0'},{passive:true});
    /* bụi sáng và bokeh lơ lửng */
    var cv=h('canvas',{id:'amb','aria-hidden':'true'}),c=cv.getContext('2d'),W=0,H=0,dpr=Math.min(2,window.devicePixelRatio||1),P=[],i;
    document.body.appendChild(cv);
    function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}size();addEventListener('resize',size);
    for(i=0;i<(matchMedia('(pointer:coarse)').matches?28:52);i++)P.push({x:Math.random(),y:Math.random(),r:i%4===0?14+Math.random()*26:1.2+Math.random()*2.6,b:i%4===0,v:.012+Math.random()*.03,ph:Math.random()*6.28,dr:Math.random()*.02+.005});
    var last=0;
    (function loop(t){requestAnimationFrame(loop);if(document.hidden||t-last<30)return;last=t;
      c.clearRect(0,0,W,H);if(!$('#mem').hidden||!$('#end').hidden)return;
      P.forEach(function(q){q.y-=q.v*.03;q.x+=Math.sin(t*.0004+q.ph)*q.dr*.02;if(q.y<-.05){q.y=1.05;q.x=Math.random()}
        var x=q.x*W,y=q.y*H,a=q.b?.22:.35+.35*Math.sin(t*.002+q.ph),g=c.createRadialGradient(x,y,0,x,y,q.r);
        g.addColorStop(0,q.b?'rgba(255,205,225,'+a+')':'rgba(255,248,225,'+a+')');g.addColorStop(1,'rgba(255,205,225,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,q.r,0,6.283);c.fill()})})(0);
    /* vệt cánh hoa theo con trỏ và khi chạm */
    var tc=h('canvas',{id:'trail','aria-hidden':'true'}),tx=tc.getContext('2d'),T=[],raf=0,lastP=0;document.body.appendChild(tc);
    function tsize(){tc.width=innerWidth*dpr;tc.height=innerHeight*dpr;tx.setTransform(dpr,0,0,dpr,0,0)}tsize();addEventListener('resize',tsize);
    var COL=['#ff9ec0','#ffc6d9','#ffe08a','#ffffff'];
    function spawn(x,y,n,sp){for(var k=0;k<n;k++){var a=Math.random()*6.283,v=(Math.random()*.7+.3)*sp;T.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.4,l:1,r:Math.random()*6.283,vr:(Math.random()-.5)*.2,s:3+Math.random()*4,c:COL[k%4]})}if(!raf)raf=requestAnimationFrame(tick)}
    function tick(){tx.clearRect(0,0,innerWidth,innerHeight);tx.globalCompositeOperation='lighter';
      for(var j=T.length-1;j>=0;j--){var q=T[j];q.x+=q.vx;q.y+=q.vy;q.vy+=.03;q.vx*=.98;q.r+=q.vr;q.l-=.022;if(q.l<=0){T.splice(j,1);continue}
        tx.save();tx.translate(q.x,q.y);tx.rotate(q.r);tx.globalAlpha=q.l;tx.fillStyle=q.c;tx.shadowColor=q.c;tx.shadowBlur=10;tx.beginPath();tx.ellipse(0,0,q.s,q.s*.5,0,0,6.283);tx.fill();tx.restore()}
      raf=T.length?requestAnimationFrame(tick):0}
    document.addEventListener('pointermove',function(e){var n=performance.now();if(n-lastP<45)return;lastP=n;spawn(e.clientX,e.clientY,1,1.3)},{passive:true});
    document.addEventListener('pointerdown',function(e){spawn(e.clientX,e.clientY,14,4.2)},{passive:true});
  })();


  /* ===== đồng bộ điện thoại <-> máy tính (theo tài khoản, lưu trên đám mây của trang) ===== */
  (function(){
    var KEYS=['photoWin','photoDesk','photoLet','capWin','capDesk','capLet','photoF1','photoF2','photoF3','capF1','capF2','capF3','letter','name','teacher','cls','envOpen','opened'];
    var T={},last={},col=null,ready=false,q=Promise.resolve(),hideT=0,refT=0;
    try{T=JSON.parse(lsGet('cua-lop-sync-t')||'{}')}catch(e){}
    var badge=h('div',{class:'syncb',role:'status'},[h('i'),h('span')]),bt=badge.lastChild;document.body.appendChild(badge);
    function say(t,cls,hold){bt.textContent=t;badge.className='syncb on '+(cls||'');clearTimeout(hideT);if(!hold)hideT=setTimeout(function(){badge.classList.remove('on')},2600)}
    function val(k){if(k==='opened')return JSON.stringify(S.opened||{});if(k==='envOpen')return S.envOpen?'1':'0';var v=S[k];return typeof v==='string'?v:null}
    function put(k,v){if(k==='opened'){try{S.opened=JSON.parse(v)||{}}catch(e){}}else if(k==='envOpen')S.envOpen=(v==='1');else S[k]=v}
    function saveT(){lsSet('cua-lop-sync-t',JSON.stringify(T))}
    function push(k,v,t){
      q=q.then(function(){return col.doc(k).set({v:v,t:t})}).then(function(){if(!q.n)say('Đã đồng bộ','ok')},function(e){
        say(e&&e.code==='resource_exhausted'||e&&e.code==='quota_exceeded'?'Ảnh quá nặng, chưa đồng bộ được':'Chưa đồng bộ được','bad')});
    }
    function refresh(){
      clearTimeout(refT);refT=setTimeout(function(){
        saveCfg();
        var tr=$('#trio');if(tr){tr.textContent='';[['photoF1','capF1'],['photoF2','capF2'],['photoF3','capF3']].forEach(function(p,i){tr.appendChild(photoBlock(p[0],p[1],'Ảnh số '+(i+1)+' · chỉ hiện trên máy em'))})}
        Object.keys(S.opened||{}).forEach(function(id){$$('[data-id="'+id+'"]').forEach(function(e){e.classList.add('done');var st=$('.st',e);if(st)st.textContent='Đã mở'})});
        var ft=$('#fTeacher');if(ft&&document.activeElement!==ft)ft.value=S.teacher;var fc=$('#fClass');if(fc&&document.activeElement!==fc)fc.value=S.cls;var fn=$('#fName');if(fn&&document.activeElement!==fn)fn.value=S.name;
      },250);
    }
    function applyRemote(k,d){put(k,d.v);last[k]=d.v;T[k]=d.t;saveT();refresh()}
    function onSnap(snap){
      var docs={};snap.docs.forEach(function(x){if(x.exists)docs[x.id]=x.data()});
      if(!ready){
        ready=true;var changed=false;
        KEYS.forEach(function(k){
          var r=docs[k],l=val(k),lt=T[k]||0;
          if(r&&typeof r.v==='string'&&r.t>lt){if(r.v!==l){put(k,r.v);changed=true}last[k]=r.v;T[k]=r.t}
          else{last[k]=l;var has=l!==null&&l!==''&&l!=='{}'&&l!=='0';
            if(has&&(!r||r.v!==l)){var t=lt||Date.now();T[k]=t;push(k,l,t)}}
        });
        saveT();if(changed)refresh();say('Đã đồng bộ','ok');
        setInterval(function(){
          KEYS.forEach(function(k){var v=val(k);if(v===null||v===last[k])return;last[k]=v;T[k]=Date.now();saveT();say('Đang đồng bộ…','busy',true);push(k,v,T[k])})
        },1200);
        return;
      }
      snap.docChanges().forEach(function(c){
        if(c.type==='removed'||c.doc.metadata.hasPendingWrites)return;
        var d=c.doc.data();if(!d||typeof d.v!=='string')return;
        if(d.v!==last[c.doc.id]&&d.t>(T[c.doc.id]||0)){applyRemote(c.doc.id,d);say('Đã nhận dữ liệu từ thiết bị khác','ok')}
      });
    }
    if(!(window.claude&&window.claude.use)){say('Chỉ lưu trên máy này','',false);return}
    say('Đang kết nối…','busy',true);
    var to=setTimeout(function(){if(!ready)say('Chỉ lưu trên máy này (chưa đăng nhập)','',false)},10000);
    Promise.all([claude.use('db'),claude.use('user')]).then(function(r){
      if(!r[0]||!r[1]){clearTimeout(to);say('Chỉ lưu trên máy này (chưa đăng nhập)','',false);return}
      return r[1].id().then(function(id){col=r[0].collection('data/users/'+id);col.onSnapshot(function(sn){clearTimeout(to);onSnap(sn)},function(){clearTimeout(to);say('Chưa đồng bộ được','bad')})});
    }).catch(function(){say('Chỉ lưu trên máy này','',false)});
  })();

(function(){var b=h('button',{class:'mini',type:'button'});
  function lab(){b.textContent='Hiệu ứng: '+(reduce?'tắt':'bật');b.setAttribute('aria-pressed',reduce?'false':'true')}
  document.documentElement.classList.toggle('nofx',reduce);lab();
  b.addEventListener('click',function(){var was=reduce;reduce=!reduce;lsSet('cua-lop-fx',reduce?'off':'on');document.documentElement.classList.toggle('nofx',reduce);if(was&&!reduce){location.reload();return}lab()});
  $('.tools').insertBefore(b,$('#backBtn'));})();

/* ===== lưu thành file riêng để gửi cho người khác ===== */
(function(){
  var b=h('button',{class:'mini',type:'button',title:'Tạo file mới đã gắn sẵn ảnh, tên và lời thư của em để gửi cho người nhận'},[]);b.textContent='Lưu file để gửi';
  b.addEventListener('click',function(){
    if(!$('#cover').hidden){S.teacher=$('#fTeacher').value.trim();S.cls=$('#fClass').value.trim();S.name=$('#fName').value.trim()}
    var d={};['name','teacher','cls','photoWin','photoDesk','photoLet','capWin','capDesk','capLet','photoF1','photoF2','photoF3','capF1','capF2','capF3','letter'].forEach(function(k){if(typeof S[k]==='string'&&S[k])d[k]=S[k]});
    var json=JSON.stringify({ts:Date.now(),d:d}).replace(/</g,'\\u003c');
    var html=SRC.replace(/(<script id="preset" type="application\/json">)[\s\S]*?(<\/script>)/,function(m,a,c){return a+json+c});
    var name='cua-lop-20-11-gui-di.html',blob=new Blob([html],{type:'text/html'});
    function fallback(){
    try{var f=new File([blob],name,{type:'text/html'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Cửa lớp còn mở'}).catch(function(){});toast('Chọn nơi gửi file. Người nhận mở file là thấy đủ ảnh và lời của em.');return}}catch(e){}
    var a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000);
    toast('Đã tạo file '+name+'. Gửi file này cho người nhận, họ mở là thấy đủ ảnh và lời của em.');
    }
    var OK='Đã lưu file '+name+'. Gửi file này cho người nhận, họ mở là thấy đủ ảnh, tên và lời của em.';
    if(window.claude&&claude.use){
      claude.use('downloads').then(function(dl){
        if(!dl){fallback();return}
        dl.save({filename:name,data:blob}).then(function(){toast(OK)}).catch(function(e){if(!e||e.code!=='declined')fallback()});
      }).catch(fallback);
    }else fallback();
  });
  $('.tools').insertBefore(b,$('#backBtn'));
})();
var openT=0;window.__setOpenT=function(){openT=Date.now()};
})();
