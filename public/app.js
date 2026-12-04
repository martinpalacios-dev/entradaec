const contenedor=document.querySelector('#eventos');
const estado=document.querySelector('#estado');
async function cargar(){
  const respuesta=await fetch('/api/eventos');
  if(!respuesta.ok)throw Error();
  const eventos=await respuesta.json();
  contenedor.replaceChildren();
  for(const evento of eventos){
    const tarjeta=document.createElement('article');
    const texto=(tipo,valor)=>{const el=document.createElement(tipo);el.textContent=valor;tarjeta.append(el);};
    texto('small',evento.ciudad);texto('h2',evento.nombre);texto('p',USD(evento.precio)+' · '+evento.cupo+' disponibles');
    const boton=document.createElement('button');
    const llave='compra-'+evento.id;
    const pendiente=sessionStorage.getItem(llave);
    boton.disabled=!evento.cupo&&!pendiente;
    boton.textContent=pendiente?'Consultar mi compra':evento.cupo?'Comprar una entrada':'Agotado';
    boton.onclick=async()=>{
      boton.disabled=true;
      const clave=sessionStorage.getItem(llave)||crypto.randomUUID();
      sessionStorage.setItem(llave,clave);
      try{
        const r=await fetch('/api/compras',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({evento:evento.id,clave})});
        const venta=await r.json();
        if(!r.ok && r.status!==409)throw Error();
        sessionStorage.removeItem(llave);
        estado.textContent=r.ok?'Compra #'+venta.id+' confirmada para '+evento.nombre+'.':venta.mensaje;
      }catch{estado.textContent='La respuesta se interrumpió. Consulta la misma compra para recuperar su resultado.';}
      try{await cargar();}catch{boton.disabled=false;}
    };
    tarjeta.append(boton);contenedor.append(tarjeta);
  }
}
function USD(valor){return new Intl.NumberFormat('es-EC',{style:'currency',currency:'USD'}).format(valor);}
cargar().catch(()=>estado.textContent='No se pudo cargar la cartelera. Actualiza la página.');
