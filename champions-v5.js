/* CHAMPIONS V5 — نجوم الأبطال: سماء متحركة، تنقل سفلي بأيقونات مرسومة كبيرة، احتفال نجوم */
(function(){
  'use strict';
  var ICONS={
    matches:'<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="19" fill="#fff"/><polygon points="24,15 31,20 28.5,28.5 19.5,28.5 17,20" fill="#0a2bd6"/><path d="M24 5v10M42 17l-11 3M36 39l-7.5-10.5M12 39l7.5-10.5M6 17l11 3" stroke="#0a2bd6" stroke-width="3"/></svg>',
    leaderboard:'<svg viewBox="0 0 48 48" fill="none"><path d="M14 6h20v12a10 10 0 0 1-20 0z" fill="#ffd75e"/><path d="M14 10H7a7 7 0 0 0 8 8M34 10h7a7 7 0 0 1-8 8" stroke="#ffd75e" stroke-width="4" fill="none"/><path d="M24 28v7M15 42h18M19 35h10l2 7H17z" fill="#f5b921"/><polygon points="24,11 25.8,15.4 30.5,15.6 26.8,18.5 28,23 24,20.3 20,23 21.2,18.5 17.5,15.6 22.2,15.4" fill="#fff3c4"/></svg>',
    rules:'<svg viewBox="0 0 48 48" fill="none"><path d="M10 6h24a4 4 0 0 1 4 4v32H14a4 4 0 0 1-4-4z" fill="#5fd4ff"/><path d="M10 38a4 4 0 0 1 4-4h24v8H14a4 4 0 0 1-4-4z" fill="#0a6fd6"/><path d="M17 15h14M17 22h14" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><polygon points="31,27 32.4,30.4 36,30.6 33.2,32.8 34.1,36.3 31,34.3 27.9,36.3 28.8,32.8 26,30.6 29.6,30.4" fill="#ffd75e"/></svg>',
    admin:'<svg viewBox="0 0 48 48" fill="none"><path d="M24 4l16 6v13c0 10-7 17-16 21C15 40 8 33 8 23V10z" fill="#7a28ff"/><path d="M24 8l12 4.5V23c0 7.6-5.2 13-12 16.4C17.2 36 12 30.6 12 23V12.5z" fill="#a86bff"/><path d="M17 24l5 5 9-10" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gear:'<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="7" fill="#5fd4ff"/><path d="M24 5v8M24 35v8M5 24h8M35 24h8M10.5 10.5l5.7 5.7M31.8 31.8l5.7 5.7M37.5 10.5l-5.7 5.7M16.2 31.8l-5.7 5.7" stroke="#cfe6ff" stroke-width="5" stroke-linecap="round"/></svg>',
    exit:'<svg viewBox="0 0 48 48" fill="none"><path d="M19 8H11a3 3 0 0 0-3 3v26a3 3 0 0 0 3 3h8" stroke="#ffb3d9" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M27 15l9 9-9 9M36 24H16" stroke="#ff7ac2" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function starSky(){
    var c=document.createElement('canvas');c.id='v5stars';document.body.prepend(c);
    ['n1','n2','n3'].forEach(function(n){var d=document.createElement('div');d.className='v5-nebula '+n;document.body.prepend(d);});
    var x=c.getContext('2d'),stars=[],W,H;
    function size(){W=c.width=innerWidth;H=c.height=innerHeight;
      stars=Array.from({length:150},function(){return{x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.4,p:Math.random()*6.28,s:.6+Math.random()*1.6};});}
    size();addEventListener('resize',size);
    var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function draw(t){x.clearRect(0,0,W,H);
      stars.forEach(function(s){var a=reduced?.85:.45+.55*Math.abs(Math.sin(t/900*s.s+s.p));
        x.globalAlpha=a;x.fillStyle=s.r>1.5?'#ffffff':'#bcd9ff';
        x.beginPath();x.arc(s.x,s.y,s.r,0,6.29);x.fill();
        if(s.r>1.65){x.globalAlpha=a*.7;x.fillRect(s.x-s.r*4,s.y-.6,s.r*8,1.2);x.fillRect(s.x-.6,s.y-s.r*4,1.2,s.r*8);}});
      x.globalAlpha=1;if(!reduced)requestAnimationFrame(draw);})(0);
  }
  function bottomNav(){
    var tabs=document.querySelector('header .tabs');if(!tabs)return;
    tabs.classList.add('v5-nav');document.body.appendChild(tabs);
    var keys=['matches','leaderboard','rules','admin'];
    tabs.querySelectorAll('.tab-btn').forEach(function(b,i){
      var label=b.textContent.trim();
      b.innerHTML=ICONS[keys[i]||'matches']+'<span>'+label+'</span>';
    });
    var btns=document.querySelectorAll('.header-actions .icon-btn');
    if(btns[0])btns[0].innerHTML=ICONS.gear;
    if(btns[1])btns[1].innerHTML=ICONS.exit;
  }
  function loginChips(){
    var s=document.querySelector('.auth-season');
    if(s&&!document.querySelector('.v5-chips')){
      var d=document.createElement('div');d.className='v5-chips';
      d.innerHTML='<span>⭐ 144 مباراة</span><span>🏆 8 جولات</span><span>🎯 3 نقاط للدقيق</span>';
      s.after(d);
    }
  }
  function burst(el){
    var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    for(var i=0;i<16;i++){var s=document.createElement('span');s.className='v5-burst';s.textContent=i%3?'✦':'⭐';
      var a=Math.random()*6.28,d=70+Math.random()*110;
      s.style.left=cx+'px';s.style.top=cy+'px';
      s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d-40+'px');
      document.body.appendChild(s);setTimeout(function(n){n.remove();},1000,s);}
  }
  function trophy(){
    var p=document.getElementById('podiumWrap');
    if(p&&p.querySelector('.podium')&&!p.querySelector('.v5-trophy')){
      var d=document.createElement('div');d.className='v5-trophy';d.textContent='🏆';p.prepend(d);
    }
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.save-btn,.quick-pick');
    if(b)setTimeout(function(){burst(b);},60);
  });
  var origShow=window.showTab;
  if(typeof origShow==='function'){
    window.showTab=function(tab,btn){origShow(tab,btn);
      var pane=document.getElementById('tab-'+tab);
      if(pane){pane.classList.remove('v5-in');void pane.offsetWidth;pane.classList.add('v5-in');}
      trophy();window.scrollTo({top:0,behavior:'smooth'});
    };
  }
  var pw=document.getElementById('podiumWrap');
  if(pw)new MutationObserver(trophy).observe(pw,{childList:true});
  starSky();bottomNav();loginChips();
  function syncChrome(){
    var a=document.getElementById('authOverlay');
    document.body.classList.toggle('v5-auth',!!a&&a.style.display!=='none');
    var ab=document.getElementById('adminTabBtn');
    document.body.classList.toggle('v5-admin',!!ab&&ab.style.display==='flex');
  }
  syncChrome();
  ['authOverlay','adminTabBtn'].forEach(function(id){var el=document.getElementById(id);
    if(el)new MutationObserver(syncChrome).observe(el,{attributes:true,attributeFilter:['style']});});
  setInterval(syncChrome,1500);
})();
