// Startseite: Aktuelles-Box, Streamplan und Top-Clip aus eigenen Dateien. Lädt nichts von fremden Servern.
(function(){
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function links(t){return esc(t).replace(/(https:\/\/[^\s<]+)/g,'<a href="$1" rel="noopener"><u>$1</u></a>')}
  fetch('/aktuelles.txt',{cache:'no-cache'}).then(function(r){return r.ok?r.text():''}).then(function(t){
    var z=t.split(/\r?\n/).filter(function(l){return l.trim()&&!/^\s*#/.test(l)});
    var bis=z.filter(function(l){return /^bis:/i.test(l.trim())})[0];
    z=z.filter(function(l){return !/^bis:/i.test(l.trim())});
    if(bis){var d=new Date(bis.split(':')[1].trim()+'T23:59:59');if(!isNaN(d)&&Date.now()>d.getTime())return;}
    if(!z.length)return;
    document.getElementById('aktuelles-titel').textContent=z[0];
    document.getElementById('aktuelles-text').innerHTML=z.slice(1).map(links).join('<br>');
    document.getElementById('aktuelles').hidden=false;
  }).catch(function(){});
  fetch('/data/twitch.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
    var tag={weekday:'short',day:'2-digit',month:'2-digit',timeZone:'Europe/Berlin'},uhr={hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'};
    var plan=document.getElementById('plan'),h='';
    if(d.pause)h+='<li class="leer">Streampause bis '+esc(new Date(d.pause).toLocaleDateString('de-DE',tag))+'</li>';
    // Regeln: ausgesetzte Termine weg; gibt es an einem Tag einen Stream mit eigenem Titel, nur diese(n) zeigen.
    var tagKey=function(s){return new Date(s.start).toLocaleDateString('de-DE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Berlin'})};
    var standard=function(s){var t=(s.titel||'').trim().toLowerCase();return !t||t===(s.kategorie||'').trim().toLowerCase()||t==='world of warcraft'};
    var aktiv=(d.plan||[]).filter(function(s){return !s.faellt_aus&&new Date(s.start).getTime()>Date.now()-4*3600e3});
    var mitTitel={};aktiv.forEach(function(s){if(!standard(s))mitTitel[tagKey(s)]=true});
    var liste=aktiv.filter(function(s){return !mitTitel[tagKey(s)]||!standard(s)}).sort(function(a,b){return a.start<b.start?-1:1});
    liste.slice(0,4).forEach(function(s){
      var t=new Date(s.start);
      var ti=(s.titel||'').trim()||'Stream',ka=(s.kategorie||'').trim();if(ka===ti)ka='';
      h+='<li'+(s.faellt_aus?' class="aus"':'')+'><time datetime="'+esc(s.start)+'">'+esc(t.toLocaleDateString('de-DE',tag))+' · '+esc(t.toLocaleTimeString('de-DE',uhr))+'</time><span>'+esc(ti)+(ka?'<small>'+esc(ka)+'</small>':'')+'</span></li>';
    });
    if(h)plan.innerHTML=h;
    var c=d.clip;if(!c||!/^[\w-]+$/.test(c.id))return;
    var box=document.getElementById('clip');
    box.innerHTML='<button class="clip" type="button" aria-label="Clip abspielen: '+esc(c.titel)+'"><img alt="" src="'+esc(c.bild)+'"><span class="play"><span>▶</span></span></button><div class="clip-info"><strong>'+esc(c.titel)+'</strong><small>'+Number(c.aufrufe||0).toLocaleString('de-DE')+' Aufrufe · Beim Abspielen wird der Player von Twitch geladen (<a href="/datenschutz.html#twitch"><u>Datenschutz</u></a>).</small></div>';
    box.querySelector('button').addEventListener('click',function(){
      var f=document.createElement('iframe');
      f.src='https://clips.twitch.tv/embed?clip='+encodeURIComponent(c.id)+'&parent=janeli301.de&parent=www.janeli301.de&autoplay=true';
      f.allowFullscreen=true;f.title=c.titel;
      var w=document.createElement('div');w.className='clip';w.appendChild(f);
      this.replaceWith(w);
    });
  }).catch(function(){});
})();
