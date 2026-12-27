const c=$('#rana'),g=c.getContext('2d');
// Partes de la ranita: x, y, radio x, radio y, color (de atrás hacia delante)
const V='#8fbf6f',O='#6f9a5c',C='#f3e2c4',R='#C9826B';
const PARTES=[[78,292,52,30,O],[282,292,52,30,O],[52,314,13,10,O],[76,322,13,10,O],[308,314,13,10,O],[284,322,13,10,O],[180,238,100,92,V],[180,258,62,62,C],[96,232,22,48,O],[264,232,22,48,O],[96,282,22,14,V],[264,282,22,14,V],[180,140,128,82,V],[112,70,46,46,V],[248,70,46,46,V],[154,210,30,17,R],[206,210,30,17,R],[180,210,13,13,'#a9604b']];
let puntos=[],hechos=0,apretado=false,listo=false;
const capa=document.createElement('canvas');capa.width=capa.height=360;const k=capa.getContext('2d');
function circulo(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function nuevo(){k.clearRect(0,0,360,360);puntos=[];hechos=0;listo=false;c.classList.remove('salta');
for(let y=28,f=0;y<338;y+=9,f++)for(let x=36+(f%2)*4;x<328;x+=9){const p=[...PARTES].reverse().find(([a,b,rx,ry])=>((x-a)/rx)**2+((y-b)/ry)**2<=1);if(p)puntos.push({x,y,col:p[4]})}pinta();marca()}
function pinta(mano){g.clearRect(0,0,360,360);puntos.forEach(p=>{if(!p.ok)circulo(p.x,p.y,1.6,'#b9c9bb')});g.drawImage(capa,0,0);
if(listo){[112,248].forEach(x=>{circulo(x,68,27,'#fff');circulo(x,72,17,'#26352B');circulo(x+7,64,6,'#fff');circulo(x-6,78,3,'#fff')});[92,268].forEach(x=>{g.globalAlpha=.7;circulo(x,160,17,'#e58f8a');g.globalAlpha=1});circulo(166,120,3,'#26352B');circulo(194,120,3,'#26352B');g.strokeStyle='#26352B';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(180,124,52,.45,2.69);g.stroke()}
else if(mano){const{x,y}=mano;g.strokeStyle=R;g.lineWidth=2;g.beginPath();g.moveTo(0,360);g.quadraticCurveTo(x-90,y+120,x+22,y-26);g.stroke();g.strokeStyle='#777';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+28,y-34);g.stroke();circulo(x+24,y-29,1.8,'#fff')}}
function punto(p){if(p.ok)return;p.ok=true;hechos++;k.lineCap='round';
[['#26352b66',5.5,1],[p.col,4.5,0],['#ffffff55',1.2,-1]].forEach(([col,w,d])=>{k.strokeStyle=col;k.lineWidth=w;k.beginPath();k.moveTo(p.x-4,p.y-4+d);k.lineTo(p.x,p.y+3+d);k.lineTo(p.x+4,p.y-4+d);k.stroke()})}
function marca(mano){let v=Math.round(hechos/puntos.length*100);if(v>=90){puntos.forEach(punto);v=100;if(!listo){listo=true;c.classList.add('salta')}}
pinta(mano);$('#avance').value=v;$('#msj').textContent=v==100?'¡Tu ranita está lista! 🎉':v<35?v+'% · Tejiendo las patitas y el cuerpo':v<70?v+'% · Ya va tomando forma':v+'% · ¡Casi lista!'}
function cose(e){if(!apretado||listo)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*360/r.height;puntos.forEach(p=>{if(Math.hypot(p.x-x,p.y-y)<20)punto(p)});marca({x,y})}
c.onpointerdown=e=>{apretado=true;c.setPointerCapture(e.pointerId);cose(e)};c.onpointermove=cose;c.onpointerup=c.onpointercancel=()=>{apretado=false;pinta()};
$('#coser').onclick=()=>{if(!listo){puntos.filter(p=>!p.ok).slice(-130).forEach(punto);marca()}};$('#otra').onclick=nuevo;nuevo();
// Aparición al desplazarse, hilos flotantes y pantalla de carga
const ver=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('visto');ver.unobserve(x.target)}}),{threshold:.08});
document.querySelectorAll('main section:not(.hero)').forEach(s=>{s.classList.add('aparece');ver.observe(s)});
['🧶','🪡','🌸','🧵','🧶','🌿'].forEach((t,i)=>document.body.insertAdjacentHTML('beforeend',`<span class="flotante" aria-hidden="true" style="left:${5+i*17}%;animation-delay:-${i*3}s">${t}</span>`));
document.body.insertAdjacentHTML('beforeend','<div class="carga" aria-hidden="true"><span>🧶</span>Tati Tejidos</div>');setTimeout(()=>$('.carga').remove(),1400);

const IDEAS=[['🐶','Perrito','Tu mascota tejida','#C9826B',['Color a elegir','Tamaño a tu gusto','Con su nombre']],['🐱','Gatito','Suave y adorable','#7f9d83',['Ojos a elegir','Con lazo','Para regalo']],['🧸','Osito','Peluche clásico','#a9745b',['Con bufanda','Varios tamaños','Personalizado']],['🎀','Muñeca','Hecha con detalle','#b96b7e',['Cabello a elegir','Vestido','Accesorios']],['🐸','Ranita','La favorita del juego','#5f8a55',['Mejillas rosadas','Tamaño mini','Llavero']],['🦸','Personaje','El que imagines','#5d6f8f',['Envía tu foto','Colores fieles','Edición única']]];
const tarjeta=([i,n,sub,col,l],k)=>`<article class="idea" style="--a:${col}"><div class="tapa"><span>${i}</span>${k<0?'':`<img src="assets/idea${k+1}.jpg" alt="" onerror="this.remove()">`}<strong>${n}</strong><small>${sub}</small></div><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul><button data-quiero="${n}">Quiero este</button></article>`;
$('#galeria').innerHTML=IDEAS.map(tarjeta).join('');
let turno=0;const gira=()=>$('.escena').innerHTML=tarjeta(IDEAS[turno++%IDEAS.length],-1);gira();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(!$('.escena').matches(':hover,:focus-within'))gira()},3200);

// Redes, pestañas en celular y chat
document.querySelectorAll('[data-red]').forEach(a=>{const n=a.dataset.red,v=CONFIG[n];if(v)a.href=n=='whatsapp'?'https://wa.me/'+v:v;else a.onclick=e=>{e.preventDefault();alert('El enlace de '+n+' aún no está configurado.')}});
function ver2(v){document.body.dataset.vista=v;document.querySelectorAll('.barra button').forEach(b=>b.classList.toggle('activa',b.dataset.ir==v));scrollTo(0,0)}
const secs=document.querySelectorAll('main>section'),nombres=['inicio','inicio','juego','biblioteca','pedir','seguir','faq','faq'];secs.forEach((s,i)=>{s.dataset.v=nombres[i];s.classList.remove('aparece')});ver2('inicio');
document.addEventListener('click',e=>{const t=e.target.closest('[data-ir],a[href^="#"],[data-quiero]');if(!t)return;const v=t.dataset.quiero?'pedir':t.dataset.ir||t.getAttribute('href').slice(1);if(nombres.includes(v)){ver2(v);if(matchMedia('(min-width:701px)').matches&&t.dataset.ir)$('#'+v)?.scrollIntoView()}},true);
const cara='<img src="assets/bot.png" alt="" onerror="this.outerHTML=\'🧶\'">';
const chat=document.body.appendChild(document.createElement('div'));chat.id='chat';chat.hidden=true;
chat.innerHTML=`<header>${cara}<strong>Asistente Tati Tejidos</strong><button class="x" aria-label="Cerrar">✕</button></header><div class="hilo" aria-live="polite"></div><input placeholder="Escribe tu duda..." enterkeyhint="send" aria-label="Escribe tu duda">`;
const hilo=chat.querySelector('.hilo');
const di=(h,cl='burbuja',tag='div')=>{const d=document.createElement(tag);d.className=cl;d.innerHTML=h;hilo.append(d);return d};
const opciones=l=>l.forEach(([q,r])=>{di(esc(q),'preg','button').onclick=()=>{di(esc(q),'burbuja mia');const b=di(esc(r));di(wa(),'burbuja');di('Ver más preguntas','preg','button').onclick=()=>opciones(faq);b.scrollIntoView({block:'nearest'})}});
const llano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f¿?]/g,'');
chat.querySelector('input').onkeydown=e=>{const t=e.target.value.trim();if(e.key!='Enter'||!t)return;e.target.value='';const w=llano(t).split(/\s+/).filter(x=>x.length>3),r=faq.filter(([q])=>w.some(x=>llano(q).includes(x)));const b=di(esc(t),'burbuja mia');di(r.length?'Quizá te sirva:':'No tengo esa respuesta. '+wa());opciones(r);b.scrollIntoView()};
chat.querySelector('.x').onclick=()=>chat.hidden=true;
$('#chatbtn').onclick=()=>{chat.hidden=!chat.hidden;if(!hilo.children.length){di('¡Hola! Soy el asistente de Tati Tejidos. Elige una pregunta o escribe tu duda 👇');opciones(faq)}};

// Botón del panel en "Mi perfil" (solo administrador)
new MutationObserver(async()=>{const s=$('#modal [data-a="salir"]');if(!s||$('#irPanel'))return;const{data}=await sb.rpc('es_admin');if(data&&!$('#irPanel'))s.insertAdjacentHTML('beforebegin','<a class="btn" id="irPanel" href="admin.html">📸 Subir fotos y ver pedidos</a> ')}).observe($('#modal'),{childList:true});

// Elegir envío del pedido: WhatsApp o web
const formP=$('#form'),enviarWeb=formP.onsubmit;let ultimo='';
function mensajePedido(){const d=Object.fromEntries(new FormData(formP)),foto=d.foto&&d.foto.size;
const t=d.tejido.trim(),que=/^(un|una|unos|unas|el|la) /i.test(t)?t:'un tejido de '+t;
return`¡Holaa, Tati Tejidos! 👋🧶\n\nSoy ${d.cliente.trim()}. Vi su página y me encantaron sus tejidos 😍\nQuisiera encargar *${que}*.\n\nAsí me lo imagino: ${d.descripcion.trim()}${d.notas.trim()?`\nAh, y también: ${d.notas.trim()}`:''}${foto?'\n📷 Tengo una foto para que vean la idea.':''}\n\n¿Cuánto me saldría? 💰\n¿Para cuándo podría estar listo? 📅\n¿Dónde hago el pago del anticipo? 💳\n\nMi número es ${d.whatsapp.trim()}. ¡Quedo pendiente, gracias! 💕`}
const abreWa=t=>{if(!CONFIG.whatsapp)return alert('El WhatsApp de Tati Tejidos aún no está configurado.');window.open(`https://wa.me/${CONFIG.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(t)}`,'_blank','noopener')};
formP.querySelector('button').textContent='Continuar mi pedido';
formP.onsubmit=e=>{e.preventDefault();ultimo=mensajePedido();modal(`<h2>¿Cómo quieres enviar tu pedido?</h2><p class="vista">${esc(ultimo)}</p><button data-env="wa">💬 Enviar por WhatsApp</button> <button data-env="web">🌐 Enviar desde la web</button>`)};
$('#modal').addEventListener('click',e=>{const v=e.target.dataset.env;if(!v)return;$('#modal').close();if(v=='wa')abreWa(ultimo);else enviarWeb({preventDefault(){},target:formP})});
new MutationObserver(()=>{const b=$('#hecho [data-copiar]');if(!b||$('#avisar'))return;const t=ultimo+`\n\n🔖 Número de solicitud: ${b.dataset.copiar}`;
$('#hecho article').insertAdjacentHTML('beforeend',`<p class="vista">${esc(t)}</p><p><strong>Pago:</strong> primero te confirmamos el valor. El anticipo es del 50%.</p><img class="qr" src="assets/paypal.png" alt="Código QR de PayPal" onerror="this.remove()"><p><button id="avisar">💬 Avisar también por WhatsApp</button></p>`);
$('#avisar').onclick=()=>abreWa(t)}).observe($('#hecho'),{childList:true});

// Mensaje inicial del botón de WhatsApp
if(CONFIG.whatsapp)document.querySelector('.red.whatsapp').href=`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('¡Holaa! 👋 Vi su página y quiero preguntar por un tejido 🧶 ¿Me pueden ayudar?')}`;
document.querySelectorAll('[data-red]').forEach(a=>a.insertAdjacentHTML('beforeend',`<small>${{whatsapp:'WhatsApp',tiktok:'TikTok',instagram:'Instagram',facebook:'Facebook'}[a.dataset.red]}</small>`));
