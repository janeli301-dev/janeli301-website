const i=document.getElementById('such'),leer=document.getElementById('leer');
i.addEventListener('input',()=>{const q=i.value.trim().toLowerCase();let n=0;
document.querySelectorAll('section').forEach(s=>{let k=0;s.querySelectorAll('tr[data-s]').forEach(r=>{const ok=!q||r.dataset.s.includes(q);r.hidden=!ok;if(ok)k++});s.hidden=k==0;n+=k});
leer.style.display=n?'none':'block'});
