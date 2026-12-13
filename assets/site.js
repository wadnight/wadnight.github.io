(function(){
  var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};

  /* 대화상자 */
  function show(x){if(x.showModal){if(!x.open)x.showModal()}else{x.setAttribute('open','')}}
  function hide(x){if(x.close){if(x.open)x.close()}else{x.removeAttribute('open')}}
  $$('dialog').forEach(function(x){
    x.addEventListener('click',function(e){if(e.target===x||e.target.closest('[data-close]'))hide(x)});
  });

  /* 메뉴 */
  var menu=$('#menu'),mbtn=$('#mbtn'),msb=$('#m-shop'),msl=$('#m-shop-l');
  if(menu&&mbtn)mbtn.addEventListener('click',function(){show(menu)});
  if(msb&&msl)msb.addEventListener('click',function(){var o=msb.getAttribute('aria-expanded')!=='true';msb.setAttribute('aria-expanded',o?'true':'false');msl.hidden=!o});

  /* 서울 시각 */
  var clks=$$('[data-clk]');
  function tick(){try{var t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'}).format(new Date());clks.forEach(function(c){c.textContent=t})}catch(e){}}
  if(clks.length){tick();setInterval(tick,30000)}

  /* 검색 줄 열고 닫기 */
  var sbox=$('#sbox'),sbtn=$('#sbtn'),qi=$('#q'),grid=$('#grid');
  function search(open){
    sbox.hidden=!open;sbtn.setAttribute('aria-expanded',open?'true':'false');
    if(open){qi.focus()}else if(grid){qi.value='';q='';apply()}
  }
  if(sbox&&sbtn){
    sbtn.addEventListener('click',function(){search(sbox.hidden)});
    $('#qx').addEventListener('click',function(){search(false);sbtn.focus()});
    qi.addEventListener('keydown',function(e){if(e.key==='Escape'){search(false);sbtn.focus()}});
  }
  if(!grid)return; /* 홈이 아닌 쪽은 검색어를 홈으로 보낸다 (form action) */

  /* 홈: 분류, 검색, 보기 크기 */
  var cards=$$('.card',grid),cats=$$('.cat'),empty=$('#empty'),qn=$('#qn'),cnt=$('#cnt'),feat=$('.feat',grid),cat='all',q='';
  function apply(){
    var n=0;
    if(feat)feat.hidden=cat!=='all'||!!q; /* 룩북 칸은 전체 보기에서만 */
    cards.forEach(function(c){
      var ok=(cat==='all'||(cat==='new'?c.dataset.new==='1':cat==='arc'?c.dataset.new==='0':c.dataset.cat===cat))&&(!q||c.dataset.q.indexOf(q)>-1);
      c.hidden=!ok;if(ok)n++;
    });
    empty.hidden=n>0;grid.hidden=n===0;
    cats.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cat===cat?'true':'false')});
    cnt.textContent=n;qn.textContent=q?n+' items':'';
  }
  function setCat(c,jump){
    if(!cats.some(function(b){return b.dataset.cat===c}))c='all';
    cat=c;apply();
    var on=cats.filter(function(b){return b.dataset.cat===c})[0];
    if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});
    if(jump){var s=$('#shop');if(s.getBoundingClientRect().top<0)s.scrollIntoView()}
  }
  cats.forEach(function(b){b.addEventListener('click',function(){setCat(b.dataset.cat,1)})});
  $('#reset').addEventListener('click',function(){q='';qi.value='';setCat('all',1)});
  sbox.addEventListener('submit',function(e){e.preventDefault();qi.blur()});
  qi.addEventListener('input',function(){q=qi.value.trim().toLowerCase();if(cat!=='all')cat='all';apply()});
  if(menu)menu.addEventListener('click',function(e){
    var a=e.target.closest('a[data-cat]');if(!a)return;
    e.preventDefault();q='';qi.value='';hide(menu);setCat(a.dataset.cat,0);$('#shop').scrollIntoView();
  });
  var vts=$$('.vt button');
  vts.forEach(function(b){b.addEventListener('click',function(){
    var alt=b.dataset.v==='a';grid.classList.toggle('alt',alt);
    $$('.card img[srcset]',grid).forEach(function(i){i.sizes=alt?'(min-width:44rem) 50vw, 100vw':'(min-width:68rem) 25vw, (min-width:44rem) 33vw, 50vw'});
    vts.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  })});

  /* 두 번째 사진: 마우스가 있는 기기에서만 */
  if(matchMedia('(hover:hover)').matches){
    grid.addEventListener('pointerover',function(e){
      var a=e.target.closest&&e.target.closest('a[data-b]');
      if(a&&!a._b){a._b=1;var i=new Image();i.className='b';i.alt='';i.decoding='async';i.src=a.dataset.b;$('.tile',a).appendChild(i)}
    });
  }

  /* 아카이브 제품 보기 */
  var DATA=JSON.parse($('#cat').textContent),qv=$('#qv'),pics=$('#qv-p'),dots=$('#qv-d'),pn=1,cur=null;
  function mark(k){$$('i',dots).forEach(function(x,j){x.className=j===k?'on':''})}
  function pidx(){return Math.round(pics.scrollLeft/Math.max(1,pics.clientWidth))}
  function pgo(n){var k=(pidx()+n+pn)%pn;pics.scrollTo({left:k*pics.clientWidth,behavior:'smooth'})}
  function fill(id){
    var p=DATA[id];if(!p)return false;cur=id;
    pics.textContent='';dots.textContent='';
    p.i.forEach(function(m,k){
      var i=new Image();i.src=m[0];i.alt=m[1];i.width=m[2];i.height=m[3];if(k)i.loading='lazy';pics.appendChild(i);
      dots.appendChild(d.createElement('i'));
    });
    pn=p.i.length;pics.scrollLeft=0;mark(0);
    dots.hidden=$('#qv-pl').hidden=$('#qv-pr').hidden=pn<2;
    var h=$('#qv-n');h.textContent='';
    p.n.split(' ').forEach(function(w,k){if(k)h.appendChild(d.createTextNode(' '));if(w.indexOf('-')>-1){var sp=d.createElement('span');sp.className='nb';sp.textContent=w;h.appendChild(sp)}else{h.appendChild(d.createTextNode(w))}});
    $('#qv-s').textContent=p.s;$('#qv-s').hidden=!p.s;
    $('#qv-st').textContent=p.y?'Archive '+p.y:'Archive';
    var dl=$('#qv-r');dl.textContent='';dl.hidden=!p.r.length;
    p.r.forEach(function(r){var w=d.createElement('div'),a=d.createElement('dt'),b=d.createElement('dd');a.textContent=r[0];b.textContent=r[1];w.appendChild(a);w.appendChild(b);dl.appendChild(w)});
    return true;
  }
  pics.addEventListener('scroll',function(){mark(pidx())},{passive:true});
  $('#qv-pl').addEventListener('click',function(){pgo(-1)});
  $('#qv-pr').addEventListener('click',function(){pgo(1)});
  function openP(id,push){if(!fill(id))return;show(qv);$('.in',qv).scrollTop=0;if(push)history.pushState({p:id},'','#p='+id)}
  grid.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-p]');if(a){e.preventDefault();openP(a.dataset.p,true)}});
  qv.addEventListener('keydown',function(e){if(e.key==='ArrowRight')pgo(1);if(e.key==='ArrowLeft')pgo(-1)});
  qv.addEventListener('close',function(){cur=null;if(location.hash.indexOf('#p=')===0)history.replaceState(null,'',location.pathname+location.search)});
  addEventListener('popstate',function(){var h=location.hash;if(h.indexOf('#p=')===0){openP(h.slice(3),false)}else{hide(qv)}});

  /* 주소로 들어온 분류, 검색어, 제품 */
  var sp=new URLSearchParams(location.search);
  if(sp.get('c'))setCat(sp.get('c'),0);
  if(sp.get('q')){search(true);qi.value=sp.get('q');q=qi.value.trim().toLowerCase();apply();qi.blur()}
  if(location.hash.indexOf('#p=')===0)openP(location.hash.slice(3),false);
})();
