import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {abrir,comprar} from './tienda.js';
const db=abrir(process.env.ENTRADAS_DB || 'entradas.db');
const rutas={'/':['public/index.html','text/html'],'/app.js':['public/app.js','text/javascript']};
createServer(async(req,res)=>{
  function json(status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
  try {
    if(req.method==='GET' && Object.hasOwn(rutas,req.url)){
      const [archivo,tipo]=rutas[req.url];res.writeHead(200,{'Content-Type':tipo+'; charset=utf-8'});return res.end(readFileSync(archivo));
    }
    if(req.method==='GET' && req.url==='/api/eventos')return json(200,db.prepare('SELECT * FROM evento ORDER BY id').all());
    if(req.method==='POST' && req.url==='/api/compras'){
      let body='';for await(const chunk of req){body+=chunk;if(body.length>2048)return json(413,{});}
      let datos;try{datos=JSON.parse(body);}catch{return json(400,{mensaje:'JSON inválido.'});}
      if(!Number.isSafeInteger(datos?.evento)||typeof datos?.clave!=='string'||!/^[-\w]{6,80}$/.test(datos.clave))return json(400,{mensaje:'Datos inválidos.'});
      const result=comprar(db,datos.evento,datos.clave);return json(result.status,result);
    }
    json(404,{mensaje:'Ruta no encontrada.'});
  } catch {json(500,{mensaje:'No se pudo completar la operación.'});}
}).listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('EntradaEC en http://localhost:'+(process.env.PORT||3000)));
