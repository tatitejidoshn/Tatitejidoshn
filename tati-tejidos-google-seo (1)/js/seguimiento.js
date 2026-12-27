faq[4]=['¿Cuánto cuesta un tejido?','La cotización es gratuita. El precio varía según el tamaño y los detalles del muñeco.'];
faq[5]=['¿Cómo funciona el anticipo del 50%?','Acordados el diseño y el precio, se agenda con el 50%. El resto, más el envío, se paga antes de enviarlo.'];
faq[6]=['¿Cuánto tiempo tarda la elaboración?','Trabajamos por agenda y las entregas siguen su orden. Agenda con anticipación.'];
faq[8]=['¿Realizan envíos?','Sí. El costo de envío se paga junto con el 50% restante.'];
faq.push(['¿Puedo cancelar mi pedido?','Si el muñeco no se ha iniciado, el adelanto puede devolverse. Una vez iniciado, no.']);
$('#preguntas').innerHTML=lista();
const ICONOS=['📩','🤝','💳','✅','📋','🧶','🧸','📦','🚚','🎉'];
ficha=function(p){const i=ESTADOS.indexOf(p.estado),no=i<0,mitad=p.precio?(p.precio/2).toFixed(2):null;
return`<article class="seg" data-c="${esc(p.codigo)}" data-w="${esc(p.whatsapp)}"><header><div><small>Pedido ${esc(p.codigo)}</small><h3>${esc(p.tejido)}</h3></div><span class="chip">${no?'❌':ICONOS[i]} ${esc(p.estado)}</span></header>
${no?'':`<progress max="9" value="${i}"></progress><ol class="linea">${ESTADOS.map((e,n)=>`<li class="${n<i?'ok':n==i?'ok ahora':''}"><b>${n<i?'✓':ICONOS[n]}</b><span>${e}<small data-f="${e}"></small></span></li>`).join('')}</ol>`}
<div class="montos"><div><small>Total</small><strong>${mitad?esc(p.precio):'Por confirmar'}</strong></div><div><small>Pagado</small><strong>${!mitad?'—':p.pago=='Pagado total'?esc(p.precio):p.pago=='Anticipo 50%'?mitad:'0.00'}</strong><small>${p.pago=='Pagado total'?'Cancelado total ✅':p.pago=='Anticipo 50%'?'Mitad pagada ✅':'Pendiente'}</small></div><div><small>Saldo</small><strong>${!mitad?'—':p.pago=='Pagado total'?'0.00':p.pago=='Anticipo 50%'?mitad:esc(p.precio)}</strong><small>${p.envio?'+ envío '+esc(p.envio):'+ envío'}</small></div></div>
${p.comentario?`<p>💬 ${esc(p.comentario)}</p>`:''}${p.guia?`<p>🚚 ${esc(p.transporte)} · Guía <strong>${esc(p.guia)}</strong></p>`:''}
<label>🧾 Subir comprobante de pago (foto o PDF, máx. 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label><button type="button" data-sube>Enviar comprobante</button><p role="status" class="aviso"></p></article>`};
new MutationObserver(()=>document.querySelectorAll('.seg:not([data-ok])').forEach(async a=>{a.dataset.ok=1;const{data}=await sb.rpc('historial_pedido',{p_codigo:a.dataset.c,p_whatsapp:a.dataset.w});(data||[]).forEach(h=>{const s=a.querySelector(`[data-f="${h.estado}"]`);if(s&&!s.textContent)s.textContent=new Date(h.creado).toLocaleString('es-HN',{dateStyle:'medium',timeStyle:'short'})})})).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sube]');if(!b)return;const a=b.closest('.seg'),f=a.querySelector('input').files[0],m=a.querySelector('.aviso');
if(!f)return m.textContent='Elige primero tu comprobante.';b.disabled=true;m.textContent='Subiendo...';
const ruta=crypto.randomUUID()+(f.type=='application/pdf'?'.pdf':'.img');let r=await sb.storage.from('comprobantes').upload(ruta,f,{contentType:f.type});
if(!r.error)r=await sb.rpc('registrar_comprobante',{p_codigo:a.dataset.c,p_whatsapp:a.dataset.w,p_ruta:ruta});b.disabled=false;
m.textContent=r.error?'No se pudo subir. Revisa el formato y el tamaño.':'¡Recibido! Revisaremos tu pago y lo confirmaremos.'});
async function seguir(codigo,tel){const out=$('#estado');out.textContent='Buscando...';const{data}=await sb.rpc('consultar_pedido',{p_codigo:codigo.trim().toUpperCase(),p_whatsapp:tel});out.innerHTML=data?.length?ficha({...data[0],whatsapp:tel}):'No encontramos ese pedido. Revisa el número y el WhatsApp.'}
$('#buscar').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);seguir(d.get('codigo'),d.get('tel'))};
let telUsado='';$('#form').addEventListener('submit',()=>telUsado=$('#form').whatsapp.value);
new MutationObserver(()=>{const c=$('#hecho [data-copiar]');if(!c||$('#irSeg'))return;$('#hecho article').insertAdjacentHTML('afterbegin','<button class="btn" id="irSeg" data-ir="seguir">📍 Consultar mi seguimiento</button>');
$('#irSeg').onclick=()=>{const f=$('#buscar');f.codigo.value=c.dataset.copiar;f.tel.value=telUsado;ver2('seguir');$('#seguir').scrollIntoView();seguir(f.codigo.value,telUsado)}}).observe($('#hecho'),{childList:true,subtree:true});

// Fotos y mensajes que envía Tati Tejidos
new MutationObserver(()=>document.querySelectorAll('.seg:not([data-av])').forEach(async a=>{a.dataset.av=1;const{data}=await sb.rpc('avances_pedido',{p_codigo:a.dataset.c,p_whatsapp:a.dataset.w});if(!data?.length)return;
a.querySelector('.montos').insertAdjacentHTML('afterend',`<h4>📸 Novedades de tu pedido</h4><div class="avances">${data.map(v=>{const u=esc(sb.storage.from('avances').getPublicUrl(v.ruta).data.publicUrl);return`<figure><a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${esc(v.tipo)}" loading="lazy"></a><figcaption><strong>${esc(v.tipo)}</strong><br>${esc(v.mensaje)}<small>${new Date(v.creado).toLocaleString('es-HN',{dateStyle:'medium',timeStyle:'short'})}</small></figcaption></figure>`}).join('')}</div>`)})).observe(document.body,{childList:true,subtree:true});
