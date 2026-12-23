/* ═══ CHAMPIONS NIGHT v4.0 — توقع سريع + حفظ تلقائي + عدّاد حي ═══
   طبقة فوق app.js دون تغيير منطق النقاط أو مواعيد الفتح/الإغلاق. */
(function(){
  'use strict';
  var QUICK = [[1,0],[2,1],[2,0],[1,1],[0,0],[0,1],[1,2]];
  var timers = {};

  function cardId(el){ var c = el.closest('.match-card'); return c ? c.id.replace('card-','') : null; }
  function inputs(id){ return {h:document.getElementById('h_'+id), a:document.getElementById('a_'+id)}; }

  function markDirty(id){
    window.__predDirty = true;
    var btn = document.getElementById('saveBtn_'+id);
    if(btn){ btn.classList.add('dirty'); btn.classList.remove('autosaved');
      var s = btn.querySelector('span'); if(s) s.textContent = 'حفظ التوقع'; }
    syncQuick(id);
  }

  function syncQuick(id){
    var inp = inputs(id); if(!inp.h || !inp.a) return;
    var h = +inp.h.value||0, a = +inp.a.value||0;
    document.querySelectorAll('#card-'+id+' .quick-pick').forEach(function(b){
      b.classList.toggle('selected', +b.dataset.h===h && +b.dataset.a===a);
    });
  }

  /* حفظ تلقائي صامت: نفس مسار savePred لكن دون إعادة رسم البطاقة أثناء التعديل */
  function autosave(id){
    if(!window.currentUser && typeof currentUser==='undefined') return;
    var user = (typeof currentUser!=='undefined') ? currentUser : null;
    if(!user || user.isAdmin) return;
    var inp = inputs(id); if(!inp.h || !inp.a) return;
    var h = Math.max(0, Math.min(15, +inp.h.value||0));
    var a = Math.max(0, Math.min(15, +inp.a.value||0));
    if(!DB.uclPredictions[user.id]) DB.uclPredictions[user.id] = {};
    DB.uclPredictions[user.id][id] = {h:h, a:a};
    fbPatch('uclPredictions/'+user.id, DB.uclPredictions[user.id]).then(function(ok){
      var btn = document.getElementById('saveBtn_'+id);
      var note = document.querySelector('#card-'+id+' .autosave-note');
      if(ok){
        window.__predDirty = false;
        if(btn){ btn.classList.remove('dirty'); btn.classList.add('autosaved');
          var s = btn.querySelector('span'); if(s) s.textContent = 'حُفظ تلقائيًا ✓'; }
        if(note) note.textContent = 'توقعك محفوظ، وتقدر تعدّله حتى الإغلاق';
        if(typeof renderDashboard==='function') renderDashboard();
      } else if(note){ note.textContent = 'تعذّر الحفظ التلقائي، اضغط حفظ التوقع'; }
    });
  }

  function scheduleAutosave(id){
    markDirty(id);
    clearTimeout(timers[id]);
    timers[id] = setTimeout(function(){ autosave(id); }, 900);
  }
  window.__scheduleAutosave = scheduleAutosave;

  /* لفّ adj الأصلية: كل لمسة +/− تحفظ تلقائيًا بعد توقف قصير */
  if(typeof window.adj === 'function'){
    var origAdj = window.adj;
    window.adj = function(id, side, d){ origAdj(id, side, d); scheduleAutosave(id); };
  }

  function enhanceCard(card){
    if(card.dataset.nightReady) return;
    var zone = card.querySelector('.pred-zone');
    var saveBtn = card.querySelector('.save-btn');
    if(!zone || !saveBtn) { card.dataset.nightReady = '1'; return; }
    card.dataset.nightReady = '1';
    var id = card.id.replace('card-','');
    var wrap = document.createElement('div');
    wrap.className = 'quick-picks';
    wrap.innerHTML = '<div class="quick-label">توقع سريع بلمسة واحدة، ويُحفظ تلقائيًا</div>' +
      QUICK.map(function(q){
        return '<button type="button" class="quick-pick" data-h="'+q[0]+'" data-a="'+q[1]+'" aria-label="توقع '+q[0]+' مقابل '+q[1]+'">'+q[0]+' - '+q[1]+'</button>';
      }).join('');
    zone.insertBefore(wrap, saveBtn);
    var note = document.createElement('div');
    note.className = 'autosave-note';
    zone.appendChild(note);
    wrap.querySelectorAll('.quick-pick').forEach(function(b){
      b.addEventListener('click', function(){
        var inp = inputs(id); if(!inp.h || !inp.a) return;
        inp.h.value = b.dataset.h; inp.a.value = b.dataset.a;
        scheduleAutosave(id);
      });
    });
    ['h','a'].forEach(function(side){
      var inp = document.getElementById(side+'_'+id);
      if(inp) inp.addEventListener('input', function(){ scheduleAutosave(id); });
    });
    syncQuick(id);
  }

  /* شريط ليلة الأبطال: أقرب مباراة مفتوحة أو قادمة وعدّاد إغلاقها */
  function nightStrip(){
    var dash = document.getElementById('dashboardWrap');
    if(!dash || typeof MATCHES==='undefined') return;
    var nowMs = Date.now();
    var open = MATCHES.filter(function(m){
      var ko = new Date(m.ko).getTime();
      return nowMs >= ko-24*3600*1000 && nowMs < ko-30*60*1000 && !(DB.uclResults||{})[m.id];
    }).sort(function(x,y){ return new Date(x.ko)-new Date(y.ko); })[0];
    var next = open || MATCHES.filter(function(m){ return new Date(m.ko).getTime() > nowMs; })
      .sort(function(x,y){ return new Date(x.ko)-new Date(y.ko); })[0];
    var old = document.getElementById('nightStrip');
    if(!next){ if(old) old.remove(); return; }
    var ko = new Date(next.ko).getTime();
    var lock = ko - 30*60*1000, opens = ko - 24*3600*1000;
    var label, target;
    if(open){ label = 'التوقع مفتوح الآن، يُغلق بعد'; target = lock; }
    else { label = 'يُفتح التوقع بعد'; target = opens; }
    var diff = Math.max(0, target - nowMs);
    var d = Math.floor(diff/86400000), h = Math.floor(diff%86400000/3600000),
        mi = Math.floor(diff%3600000/60000), se = Math.floor(diff%60000/1000);
    var count = d>0 ? d+' يوم و'+h+' ساعة' : h>0 ? h+' ساعة و'+mi+' دقيقة' : mi+' دقيقة و'+se+' ثانية';
    var html = '<div class="night-eyebrow">✦ ليلة الأبطال · الجولة '+next.md+'</div>' +
      '<div class="night-title">'+next.home+' × '+next.away+'</div>' +
      '<div class="night-sub">'+(typeof formatDT==='function' ? formatDT(next.ko) : '')+' بتوقيت مسقط</div>' +
      '<span class="night-count"><span class="dot"></span>'+label+' '+count+'</span>';
    if(old){ if(old._html!==html){ old.innerHTML = html; old._html = html; } }
    else {
      var strip = document.createElement('section');
      strip.id = 'nightStrip'; strip.className = 'night-strip'; strip.innerHTML = html; strip._html = html;
      dash.parentNode.insertBefore(strip, dash.nextSibling);
    }
  }

  function enhanceAll(){
    document.querySelectorAll('.match-card').forEach(enhanceCard);
    nightStrip();
  }

  var obs = new MutationObserver(function(){ enhanceAll(); });
  document.addEventListener('DOMContentLoaded', function(){
    var main = document.querySelector('main');
    if(main) obs.observe(main, {childList:true, subtree:true});
    enhanceAll();
    setInterval(nightStrip, 1000);
  });
})();
