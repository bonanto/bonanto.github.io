(function(){
var BRAND='Bonanto';
var NAV=[['Software','/software.html'],['About','/about.html'],['Me','/me.html'],['Contact','/contact.html'],['Account','/account.html'],['GitHub','https://github.com/bonanto']];
var links=NAV.map(function(n){return '<a href="'+n[1]+'">'+n[0]+'</a>'}).join('');
document.body.insertAdjacentHTML('afterbegin','<div class="bg" aria-hidden="true"><i></i><i></i><i></i></div><header id="hd"><div class="wrap"><div class="bar"><a class="brand" href="/"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" style="fill:var(--accent)"/><path fill-rule="evenodd" style="fill:var(--accent-ink)" d="M10 7H17.5a4.5 4.5 0 0 1 2.9 7.9A5 5 0 0 1 18.5 25H10ZM13.2 10.2V14H17a1.9 1.9 0 0 0 0-3.8ZM13.2 17.4V22.2H18a2.4 2.4 0 0 0 0-4.8Z"/></svg>'+BRAND+'</a><div class="links">'+links+'</div><button class="burger" id="bg" aria-label="Menu" aria-expanded="false"><span></span></button></div><nav class="menu">'+links+'</nav></div></header><div class="ov"></div>');
document.body.insertAdjacentHTML('beforeend','<footer><div class="wrap foot"><span>© '+new Date().getFullYear()+' '+BRAND+'. All rights reserved.</span><nav><a href="/software.html">Software</a><a href="/about.html">About</a><a href="/me.html">Me</a><a href="/account.html">Account</a><a href="/privacy.html">Privacy Policy</a><a href="https://github.com/bonanto">GitHub</a><a href="/contact.html">Contact</a><a href="mailto:bonanto18@protonmail.com">Mail</a></nav></div></footer>');

document.head.insertAdjacentHTML('beforeend','<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">');
(function(){
  var m=/^#bq=([A-Za-z0-9_-]+)&n=([A-Za-z0-9_-]+)$/.exec(location.hash);
  if(m){
    var good=false;
    try{good=sessionStorage.getItem('bq_nonce')===m[2];sessionStorage.removeItem('bq_nonce');if(good)localStorage.setItem('bq_token',m[1])}catch(e){good=false}
    history.replaceState(null,'',location.pathname+location.search);
    if(!good)setTimeout(function(){alert('Sign-in did not complete. Please try again.')},100);
  }
  else if(/^#bqerr=/.test(location.hash)){history.replaceState(null,'',location.pathname+location.search);setTimeout(function(){alert('Sign-in did not complete. Please try again.')},100)}
})();
var hd=document.getElementById('hd'),bg=document.getElementById('bg');
function tog(o){hd.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)}
bg.onclick=function(){tog(!hd.classList.contains('open'))};
hd.querySelectorAll('.menu a').forEach(function(a){a.onclick=function(){tog(false)}});
document.addEventListener('keydown',function(e){if(e.key==='Escape')tog(false)});
document.addEventListener('click',function(e){if(hd.classList.contains('open')&&!e.target.closest('.bar,.menu'))tog(false)});

function cached(url,ttl){
  var k='c:'+url,c=null;
  try{c=JSON.parse(localStorage.getItem(k))}catch(e){}
  if(c&&Date.now()-c.t<ttl)return Promise.resolve(c.v);
  return fetch(url).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(v){
    try{localStorage.setItem(k,JSON.stringify({t:Date.now(),v:v}))}catch(e){}
    return v;
  });
}
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
var libs=null;
function needLibs(){return libs||(libs=load('https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js').then(function(){return load('https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js')}))}
var API='https://api.github.com/repos/';
var DLAPI='https://bonanto-contact.skb92-apll.workers.dev/api/downloads';
var ICONS={Windows:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',Android:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',Linux:'<path d="M5 7l5 5-5 5M12 17h7"/>'};
var ONERR="this.replaceWith(Object.assign(document.createElement('a'),{href:this.src,textContent:'[image]'}))";

function drop(i){var a=i.closest('a');(a&&a.querySelectorAll('img').length===1&&!a.textContent.trim()?a:i).remove()}
function strip(t){
  t.querySelectorAll('img').forEach(function(i){if(/shields\.io|badgen|badge/i.test(i.src))drop(i)});
  var f=t.querySelector('img');
  if(f&&/icon|logo/i.test(f.src+' '+f.alt))drop(f);
  var h=t.querySelector('h1');
  if(h){
    var n=h.nextElementSibling;h.remove();
    if(n&&n.tagName==='P'&&n.children.length===1&&n.firstElementChild.tagName==='STRONG'&&n.textContent.trim().length>20)n.remove();
  }
}
function figs(t){
  t.querySelectorAll('table').forEach(function(tb){
    if(!tb.querySelector('img'))return;
    var cap=[],out=document.createElement('div');out.className='figs';
    tb.querySelectorAll('tr').forEach(function(tr){
      [].forEach.call(tr.children,function(c,ci){
        var im=c.querySelector('img');
        if(!im){var tx=c.textContent.trim();if(tx)cap[ci]=tx;return}
        var f=document.createElement('figure');
        f.appendChild(im.closest('a')&&c.contains(im.closest('a'))?im.closest('a'):im);
        var rest=c.textContent.trim(),title=cap[ci];cap[ci]=null;
        if(title||rest){var fc=document.createElement('figcaption');fc.innerHTML=(title?'<b>'+BQ.esc(title)+'</b>':'')+(title&&rest?'<br>':'')+BQ.esc(rest);f.appendChild(fc)}
        out.appendChild(f);
      });
    });
    tb.replaceWith(out);
  });
}
function clean(t){
  for(var k=0;k<3;k++)t.querySelectorAll('p,div,a,figure,span').forEach(function(e){if(!e.textContent.trim()&&!e.querySelector('img,video,iframe,svg,input'))e.remove()});
}

window.BQ={
  apps:fetch('/apps.json').then(function(r){return r.json()}).then(function(j){return j.apps}),
  cached:cached,
  fmt:function(n){return n>=1000?(n/1000).toFixed(n>=10000?0:1)+'k':String(n)},
  esc:function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},
  date:function(s){return new Date(s).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})},
  size:function(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'},
  ver:function(t){var m=/v(\d+(?:\.\d+)+)/i.exec(t)||/(\d+(?:\.\d+)+)/.exec(t);return m?m[1]:t},
  build:function(t){var m=/[_-](\d{4}\.\d{3,4})\b/.exec(t);return m?m[1]:null},
  u:{
    app:function(id){return '/apps/'+id+'/'},
    ver:function(id){return '/apps/'+id+'/versions/'},
    doc:function(id,d){return '/apps/'+id+'/'+d.split('/').map(encodeURIComponent).join('/')+'/'}
  },
  route:function(){
    var q=new URLSearchParams(location.search),p=location.pathname.split('/').filter(Boolean),r={app:q.get('app'),doc:q.get('doc')};
    if(p[0]==='apps'){r.app=r.app||p[1];if(p[2]&&p[2]!=='versions')r.doc=r.doc||decodeURIComponent(p.slice(2).join('/'))}
    return r;
  },
  icon:function(a,c){return '<span class="ico '+(c||'')+'"><img src="/assets/'+a.icon+'" alt="" onload="this.parentNode.classList.add(\'has\')"><span class="fb">'+BQ.esc(a.mark)+'</span></span>'},
  src:function(a,k){var s=k?(a[k]||{}):(a.src||{});return{repo:a.repo,ref:s.ref||'HEAD',dir:s.dir?s.dir.replace(/\/?$/,'/'):''}},
  raw:function(a,path,k){var s=BQ.src(a,k);return fetch('https://raw.githubusercontent.com/'+s.repo+'/'+s.ref+'/'+s.dir+path).then(function(r){return r.ok?r.text():Promise.reject()})},
  readme:function(a){
    return BQ.raw(a,(a.readme&&a.readme.path)||'README.md','readme').catch(function(){
      return fetch(API+a.repo+'/readme',{headers:{Accept:'application/vnd.github.raw+json'}}).then(function(r){return r.ok?r.text():Promise.reject()});
    });
  },
  fetchDoc:function(a,name){
    var vs=[name+'.md',name,name+'.txt',name.toUpperCase()+'.md',name.toUpperCase(),name.toLowerCase()+'.md',name.toLowerCase()].filter(function(v,i,l){return l.indexOf(v)===i});
    var srcs=[BQ.src(a),BQ.src(a,'readme'),{repo:a.repo,ref:'HEAD',dir:''}],tries=[];
    srcs.forEach(function(s){vs.forEach(function(v){var u='https://raw.githubusercontent.com/'+s.repo+'/'+s.ref+'/'+s.dir+v;if(tries.indexOf(u)<0)tries.push(u)})});
    return tries.reduce(function(p,u){return p.catch(function(){return fetch(u).then(function(r){return r.ok?r.text():Promise.reject()})})},Promise.reject());
  },
  docs:function(a){
    if(a.docs)return Promise.resolve(a.docs);
    var s=BQ.src(a),hide=['readme','index'].concat((a.hideDocs||[]).map(function(x){return x.toLowerCase()}));
    return cached(API+a.repo+'/contents'+(s.dir?'/'+s.dir.replace(/\/$/,''):'')+(s.ref!=='HEAD'?'?ref='+s.ref:''),216e5).then(function(l){
      return l.filter(function(f){return f.type==='file'&&/\.md$/i.test(f.name)}).map(function(f){
        var n=f.name.replace(/\.md$/i,'');
        return{label:n.replace(/[-_]+/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()}),path:n};
      }).filter(function(d){return hide.indexOf(d.path.toLowerCase())<0});
    });
  },
  render:function(md,a,o){
    o=o||{};
    return needLibs().then(function(){
      md=md.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/,'');
      var t=document.createElement('div'),s=BQ.src(a,o.k),raw='https://raw.githubusercontent.com/'+s.repo+'/'+s.ref+'/'+s.dir;
      t.innerHTML=DOMPurify.sanitize(marked.parse(md),{ADD_ATTR:['align']});
      t.querySelectorAll('img').forEach(function(i){
        var u=i.getAttribute('src')||'';
        if(!/^(https?:|data:|\/\/)/.test(u))i.src=raw+u.replace(/^\.?\//,'');
        i.referrerPolicy='no-referrer';i.setAttribute('onerror',ONERR);
      });
      t.querySelectorAll('a').forEach(function(l){
        var h=l.getAttribute('href')||'';
        if(!h||/^(https?:|mailto:|#|\/\/)/.test(h))return;
        var p=h.replace(/^\.?\//,'').split('#')[0].replace(/\.(md|html)$/i,'');
        l.href=/\.[a-z0-9]+$/i.test(p)?'https://github.com/'+s.repo+'/blob/'+s.ref+'/'+s.dir+p:BQ.u.doc(a.id,p);
      });
      if(o.readme)strip(t);
      figs(t);clean(t);
      return t.innerHTML;
    });
  },
  rel:function(repo){return cached(API+repo+'/releases?per_page=100',36e5)},
  stable:function(rs){return rs.filter(function(r){return !r.prerelease&&!r.draft&&!/^android-/i.test(r.tag_name)})},
  android:function(rs){return rs.filter(function(r){return !r.draft&&/^android-/i.test(r.tag_name)})},
  dl:function(r){return(r.assets||[]).reduce(function(n,x){return n+(x.download_count||0)},0)},
  counts:function(){return cached(DLAPI,6e4).then(function(j){return j.apps||{}})},
  plat:function(p){
    return Object.keys(p||{}).sort().reverse().map(function(k){
      return '<span title="'+BQ.esc(k)+' downloads" aria-label="'+BQ.esc(k)+' downloads"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px" aria-hidden="true">'+(ICONS[k]||'')+'</svg> <b>'+BQ.fmt(p[k])+'</b></span>';
    }).join('');
  },
  stats:function(repo){
    return Promise.all([cached(API+repo,216e5),BQ.rel(repo).catch(function(){return[]}),BQ.counts().catch(function(){return{}}),BQ.apps]).then(function(a){
      var st=BQ.stable(a[1]),l=a[0].license&&a[0].license.spdx_id;
      var app=a[3].filter(function(x){return x.repo===repo})[0],c=(app&&a[2][app.id])||{};
      return{stars:a[0].stargazers_count,downloads:c.total||0,platforms:c.platforms||{},updated:st[0]?st[0].published_at:null,version:st[0]?BQ.ver(st[0].tag_name):null,license:l&&l!=='NOASSERTION'?l:null};
    });
  },
  card:function(a){
    var soon=a.status==='soon',tags='';
    if(soon)tags='<span class="tag soon">In development</span>';
    else{
      if(a.price)tags+='<span class="tag k">'+BQ.esc(a.price)+'</span>';
      if(a.license)tags+='<span class="tag">'+BQ.esc(a.license)+'</span>';
      (a.platforms||[]).forEach(function(p){tags+='<span class="tag">'+BQ.esc(p)+'</span>'});
    }
    var href=soon?'':(a.url||BQ.u.app(a.id)),t=href?'a':'div';
    return '<'+t+(href?' href="'+href+'"':'')+' class="card" data-repo="'+(soon?'':BQ.esc(a.repo||''))+'"><div class="top">'+BQ.icon(a)+'<h3>'+BQ.esc(a.name)+'</h3></div><p>'+BQ.esc(a.tagline)+'</p><div class="tags">'+tags+'</div><div class="meta"></div></'+t+'>';
  },
  fill:function(root){
    root.querySelectorAll('.card[data-repo]').forEach(function(c){
      if(!c.dataset.repo)return;
      BQ.stats(c.dataset.repo).then(function(s){
        var m='';
        if(s.stars)m+='<span>★ <b>'+BQ.fmt(s.stars)+'</b></span>';
        if(s.downloads)m+='<span>↓ <b>'+BQ.fmt(s.downloads)+'</b> downloads</span>';
        if(s.version)m+='<span>v<b>'+BQ.esc(s.version)+'</b></span>';
        c.querySelector('.meta').innerHTML=m;
      }).catch(function(){});
    });
  }
};
})();
