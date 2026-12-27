// Fotos de las creaciones (solo administrador)
const CATS=['Animalitos','Muñecas','Personajes','Accesorios','Otros'],opts=v=>CATS.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
// Reduce la foto antes de subirla para que la web cargue rápido
async function reduce(f){const i=await createImageBitmap(f),e=Math.min(1,1200/Math.max(i.width,i.height)),l=document.createElement('canvas');l.width=i.width*e;l.height=i.height*e;const x=l.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,l.width,l.height);x.drawImage(i,0,0,l.width,l.height);return new Promise(r=>l.toBlob(r,'image/jpeg',.82))}
async function fotos(){if(!(await sb.rpc('es_admin')).data)return;const{data}=await sb.from('gallery').select().order('creado',{ascending:false});
$('#fotos').innerHTML=`<h2>📸 Mis creaciones</h2><article><input id="gf" type="file" accept="image/*" aria-label="Foto"><img id="prev" alt="" hidden><input id="gn" placeholder="Nombre" maxlength="80"><input id="gd" placeholder="Descripción" maxlength="300"><select id="gc">${opts()}</select><button id="pub">Publicar foto</button></article><div class="rejilla">${(data||[]).map(g=>`<article data-g="${g.id}" data-url="${esc(g.foto)}"><img src="${esc(g.foto)}" alt=""><input class="n" value="${esc(g.nombre)}"><input class="d" value="${esc(g.descripcion)}"><select class="c">${opts(g.categoria)}</select><button data-ed>Guardar</button> <button data-del>Eliminar</button></article>`).join('')}</div>`;
$('#gf').onchange=e=>{const f=e.target.files[0];if(f){$('#prev').src=URL.createObjectURL(f);$('#prev').hidden=false}}}
$('#fotos').onclick=async e=>{const t=e.target,a=t.closest('article');
if(t.id=='pub'){const f=$('#gf').files[0],nombre=$('#gn').value.trim();if(!f||!nombre)return alert('Elige una foto y escribe el nombre.');t.disabled=true;
try{const ruta=crypto.randomUUID()+'.jpg',up=await sb.storage.from('galeria').upload(ruta,await reduce(f),{contentType:'image/jpeg'});if(up.error)throw up.error;
const{error}=await sb.from('gallery').insert({nombre,descripcion:$('#gd').value,categoria:$('#gc').value,foto:sb.storage.from('galeria').getPublicUrl(ruta).data.publicUrl});if(error)throw error;alert('¡Publicada!');fotos()}catch{t.disabled=false;alert('No se pudo publicar. Prueba con una foto JPG o PNG.')}}
else if('ed'in t.dataset){const{error}=await sb.from('gallery').update({nombre:a.querySelector('.n').value,descripcion:a.querySelector('.d').value,categoria:a.querySelector('.c').value}).eq('id',a.dataset.g);alert(error?'No se pudo guardar.':'Guardado.')}
else if('del'in t.dataset&&confirm('¿Eliminar esta foto?')){const{error}=await sb.from('gallery').delete().eq('id',a.dataset.g);if(error)return alert('No se pudo eliminar.');await sb.storage.from('galeria').remove([a.dataset.url.split('/').pop()]);fotos()}};
fotos();
