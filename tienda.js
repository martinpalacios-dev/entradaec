import { DatabaseSync } from 'node:sqlite';
export function abrir(ruta) {
  const db = new DatabaseSync(ruta);
  db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS evento(id INTEGER PRIMARY KEY,nombre TEXT, ciudad TEXT,precio INTEGER,cupo INTEGER CHECK(cupo>=0));
    CREATE TABLE IF NOT EXISTS venta(id INTEGER PRIMARY KEY,clave TEXT UNIQUE,evento INTEGER);
    INSERT OR IGNORE INTO evento VALUES(1,'Festival Andino','Ambato',25,1),(2,'Jazz al anochecer','Quito',18,24),(3,'Teatro en el parque','Cuenca',12,16);`);
  return db;
}
export function comprar(db, evento, clave) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const previa=db.prepare('SELECT id,evento FROM venta WHERE clave=?').get(clave);
    let resultado;
    if (previa) {
      resultado=previa.evento===evento ? {status:200,id:previa.id} : {status:409,mensaje:'La clave corresponde a otro evento.'};
    } else if (db.prepare('UPDATE evento SET cupo=cupo-1 WHERE id=? AND cupo>0').run(evento).changes) {
      const venta=db.prepare('INSERT INTO venta(clave,evento) VALUES(?,?)').run(clave,evento);
      resultado={status:201,id:Number(venta.lastInsertRowid)};
    } else {
      resultado={status:409,mensaje:'Entradas agotadas o evento no disponible.'};
    }
    db.exec('COMMIT');
    return resultado;
  } catch(error) {db.exec('ROLLBACK');throw error;}
}
