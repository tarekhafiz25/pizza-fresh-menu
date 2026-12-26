(function(){
'use strict';
var cfg=window.MENU_UPGRADE_CONFIG||{};
var P='mu_'+(cfg.client||'menu')+'_';
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(P+k)||'null');localStorage.setItem(P+k,JSON.stringify(v))}catch(e){return null}}
function articles(){return $$('main article, article').filter(function(a){return a.querySelector('h3')})}
function nameOf(a){var h=a.querySelector('h3');return h?h.textContent.trim():''}
function addBtn(a){return $$('button',a).find(function(b){return /إضافة|اختر الحجم|أضِف|اضف/.test(b.textContent||'')})||a.querySelector('button')}
function priceOf(a){var m=(a.innerText||'').match(/[0-9][0-9,\u0660-\u0669]*\s*(?:ج\.م|جنيه)/);return m?m[0]:''}
function imgOf(a){var i=a.querySelector('img');return i?(i.currentSrc||i.src):''}
$$('img').forEach(function(im,i){im.decoding='async';if(i>2){im.loading='lazy';im.fetchPriority='low'}});
if(cfg.announcement&&!sessionStorage.getItem(P+'annClose')){
 var bar=document.createElement('div');bar.id='mu-announce';
 bar.style.cssText='background:#111827;color:#fff;text-align:center;padding:8px 36px;font-size:14px;position:relative;z-index:9998';
 bar.innerHTML='<span></span><button aria-label="إغلاق" style="position:absolute;left:8px;top:4px;background:none;border:0;color:#fff;font-size:18px;cursor:pointer">×</button>';
 bar.querySelector('span').textContent=cfg.announcement;
 bar.querySelector('button').onclick=function(){sessionStorage.setItem(P+'annClose','1');bar.remove()};
 document.body.insertBefore(bar,document.body.firstChild);
}
document.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
 var a=b.closest?b.closest('article'):null;if(!a||!a.querySelector('h3'))return;
 if(addBtn(a)!==b)return;
 var n=nameOf(a);if(!n)return;
 var c=ls('counts')||{};c[n]=(c[n]||0)+1;ls('counts',c);
 var last=ls('last')||[];last.push(n);ls('last',last.slice(-20));
},true);
function card(a,btnText,onclick){
 var d=document.createElement('div');d.className='mu-card';
 d.style.cssText='border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#fff;text-align:center';
 var s=imgOf(a);if(s){var im=document.createElement('img');im.src=s;im.loading='lazy';im.decoding='async';im.alt=nameOf(a);im.style.cssText='width:100%;height:130px;object-fit:cover';d.appendChild(im)}
 var t=document.createElement('div');t.style.padding='8px';
 t.innerHTML='<strong></strong><div style="color:#b91c1c;font-weight:700;margin:4px 0"></div>';
 t.querySelector('strong').textContent=nameOf(a);t.querySelector('div').textContent=priceOf(a);
 var b=document.createElement('button');b.textContent=btnText;b.style.cssText='background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:7px 14px;cursor:pointer';b.onclick=function(){onclick(a)};t.appendChild(b);d.appendChild(t);return d;
}
function clickAdd(a){
 var b=addBtn(a);if(!b)return;
 if(/اختر الحجم/.test(b.textContent||'')){a.scrollIntoView({behavior:'smooth',block:'center'});b.click();return}
 b.click();
}
function section(title,items,btnText,onclick){
 if(!items.length)return null;
 var sec=document.createElement('section');sec.className='mu-section';sec.style.cssText='max-width:1100px;margin:16px auto;padding:0 12px';
 var h=document.createElement('h2');h.textContent=title;h.style.cssText='font-size:20px;margin:8px 0';sec.appendChild(h);
 var grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px';
 items.forEach(function(a){grid.appendChild(card(a,btnText,onclick))});sec.appendChild(grid);return sec;
}
function init(){
 var arts=articles();if(arts.length<3)return;
 var main=$('main')||document.body;
 var offers=arts.filter(function(a){return /وفّر|وفر|خصم/.test(a.innerText||'')}).slice(0,3);
 if(offers.length<3){arts.forEach(function(a){if(offers.length<3&&offers.indexOf(a)<0)offers.push(a)})}
 var s1=section('🎁 العروض والكومبو',offers,'أضف العرض للسلة',function(a){offers.forEach(function(x,i){setTimeout(function(){clickAdd(x)},i*350)});});
 var counts=ls('counts')||{};
 var sorted=arts.slice().sort(function(x,y){return (counts[nameOf(y)]||0)-(counts[nameOf(x)]||0)});
 var top=sorted.slice(0,6);
 var s2=section('⭐ الأكثر طلبًا',top,'أضف للسلة',clickAdd);
 var anchor=main.querySelector('h2');
 [s2,s1].forEach(function(s){if(s){if(anchor&&anchor.parentNode===main)main.insertBefore(s,anchor);else main.insertBefore(s,main.firstChild)}});
 buildPayPanel();
}
var deferredPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredPrompt=e});
function buildPayPanel(){
 $$('select').forEach(function(sel){
  var txt=sel.innerText||'';if(!/كاش|عند الاستلام|الدفع/.test(txt))return;
  [['instapay-opt','InstaPay'],['vodafone-opt','Vodafone Cash']].forEach(function(o){
   if(o[0]==='vodafone-opt'&&cfg.hideVodafone)return;
   if(!sel.querySelector('[value="'+o[0]+'"]')){var op=document.createElement('option');op.value=o[0];op.textContent=o[1];sel.appendChild(op)}
  });
 });
 var btn=document.createElement('button');btn.textContent='💳 الدفع الإلكتروني';btn.id='mu-pay-btn';
 btn.style.cssText='position:fixed;bottom:14px;left:14px;z-index:9999;background:#111827;color:#fff;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)';
 document.body.appendChild(btn);
 var last=ls('last')||[];
 var re=document.createElement('button');re.textContent='🔁 إعادة آخر طلب';re.id='mu-reorder-btn';
 re.style.cssText='position:fixed;bottom:60px;left:14px;z-index:9999;background:#059669;color:#fff;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)';
 if(!last.length)re.style.display='none';
 re.onclick=function(){
  var items=ls('last')||[];
  items.forEach(function(n,i){
   var a=articles().find(function(x){return nameOf(x)===n});
   if(a){setTimeout(function(){clickAdd(a)},i*400)}
  });
 };
 document.body.appendChild(re);
 var panel=document.createElement('div');panel.id='mu-pay-panel';
 panel.style.cssText='display:none;position:fixed;inset:auto 12px 108px 12px;max-width:430px;margin:auto;z-index:10000;background:#fff;border-radius:16px;padding:16px;box-shadow:0 10px 40px rgba(0,0,0,.35);color:#111827';
 function field(label,val,ph,extra){
  return '<label style="display:block;font-weight:700;margin:10px 0 4px">'+label+'</label>'+'<input readonly value="'+(val||'')+'" placeholder="'+ph+'" style="width:100%;padding:9px;border:1px solid #d1d5db;border-radius:8px;box-sizing:border-box" dir="ltr">'+(extra||'');
 }
 var thr=Number(cfg.freeDeliveryThreshold||0);
 var thrTxt=thr>0?('التوصيل مجاني للطلبات فوق '+thr+' ج.م'):('التوصيل المجاني غير مفعّل حاليًا — يُضبط من الإدارة (freeDeliveryThreshold في upgrade-config.js)');
 panel.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><strong>الدفع الإلكتروني</strong><button id="mu-pay-close" style="background:none;border:0;font-size:20px;cursor:pointer">×</button></div>'
  +field('InstaPay',cfg.instapay,'لم يُضبط رقم InstaPay بعد')+(cfg.instapayNote?'<div style="font-size:12px;color:#6b7280">'+cfg.instapayNote+'</div>':'')
  +(cfg.hideVodafone?'':field('Vodafone Cash',cfg.vodafone,'لم يُضبط رقم Vodafone Cash بعد'))
  +'<div style="margin-top:12px;background:#ecfdf5;border-radius:8px;padding:8px;font-size:13px">'+thrTxt+'</div>'
  +'<div style="font-size:12px;color:#6b7280;margin-top:8px">بعد التحويل، أكّد طلبك وطريقة الدفع عبر واتساب أو عند إتمام الطلب.</div>'
  +'<button id="mu-install" style="display:none;margin-top:10px;background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer">تثبيت التطبيق على الجهاز</button>';
 document.body.appendChild(panel);
 btn.onclick=function(){panel.style.display=panel.style.display==='none'?'block':'none';var ib=panel.querySelector('#mu-install');if(ib)ib.style.display=deferredPrompt?'inline-block':'none'};
 panel.querySelector('#mu-pay-close').onclick=function(){panel.style.display='none'};
 var ib=panel.querySelector('#mu-install');if(ib)ib.onclick=function(){if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null}};
}
if(!document.querySelector('link[rel="manifest"]')){var l=document.createElement('link');l.rel='manifest';l.href='manifest.json';document.head.appendChild(l)}
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
