const galeria = document.getElementById('galeria');
const mensaje = document.getElementById('mensaje');
const buscar = document.getElementById('buscar');
const botonCargar = document.getElementById('cargar');

let allItems = [];

function setMensaje(text){
  mensaje.textContent = text;
}

function crearTarjeta(item){
  const article = document.createElement('article');
  article.className = 'tarjeta';
  const img = document.createElement('img');
  img.src = item.flag || '';
  img.alt = item.name + ' - bandera';
  const title = document.createElement('h3');
  title.textContent = item.name;
  const cap = document.createElement('p');
  cap.textContent = item.capital ? `Capital: ${item.capital}` : 'Capital: —';
  const pop = document.createElement('p');
  pop.textContent = `Población: ${item.population.toLocaleString()}`;
  article.appendChild(img);
  article.appendChild(title);
  article.appendChild(cap);
  article.appendChild(pop);
  return article;
}

function renderGallery(items){
  galeria.innerHTML = '';
  if(!items || items.length === 0){
    galeria.innerHTML = '<p>No hay resultados.</p>';
    return;
  }
  const frag = document.createDocumentFragment();
  items.forEach(i => frag.appendChild(crearTarjeta(i)));
  galeria.appendChild(frag);
}

function filterAndRender(){
  const q = buscar.value.trim().toLowerCase();
  if(!q){
    renderGallery(allItems);
    return;
  }
  const filtered = allItems.filter(c => c.name.toLowerCase().includes(q));
  renderGallery(filtered);
}

async function cargarDatos(){
  setMensaje('Cargando...');
  galeria.innerHTML = '';
  try{
    const res = await fetch('https://restcountries.com/v3.1/all');
    if(!res.ok) throw new Error('Error ' + res.status);
    const data = await res.json();
    // Mapear y validar campos
    allItems = data.map(d=>({
      name: d?.name?.common || 'Sin nombre',
      flag: d?.flags?.png || d?.flags?.svg || '',
      capital: Array.isArray(d?.capital) ? d.capital[0] : (d?.capital || ''),
      population: d?.population || 0
    })).sort((a,b)=>a.name.localeCompare(b.name));
    setMensaje('');
    renderGallery(allItems);
  }catch(err){
    console.error(err);
    setMensaje('No se pudieron cargar los datos. Revisa la consola.');
    galeria.innerHTML = '';
  }
}

botonCargar.addEventListener('click', cargarDatos);
buscar.addEventListener('input', filterAndRender);

// Accessibility: allow Enter on search to trigger load when empty
buscar.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter' && !allItems.length){
    cargarDatos();
  }
});
