import React,{useMemo,useState} from 'react';
import {ArrowUpRight,BookOpen,Search,ChevronLeft,ChevronRight,Package,Dog,Cat,Bone,PawPrint,ShoppingBag,Sparkles,Heart,MapPin,Clock3,ShieldCheck,CalendarDays,ClipboardList} from 'lucide-react';
import {referencias,recursosCuidado} from './data/referencias.js';

const iconos={food:Bone,leash:PawPrint,carrier:ShoppingBag,bowl:Package,bed:Heart,toy:Dog,groom:Sparkles,litter:Cat};
const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const categorias=['Todas',...new Set(referencias.map(p=>p.categoria))];
const especies=['Todas','Perro','Gato','Ambos'];
const paginaTam=9;

export function BibliotecaCuidado(){
  return <section className="clinic-library clinic-section container" aria-labelledby="care-library-title">
    <div className="clinic-section-head"><div><span className="section-kicker">BIENESTAR INFORMADO</span><h2 className="section-heading" id="care-library-title">Aprende a cuidar mejor</h2><p className="text-muted mb-0">Recursos externos para complementar tu consulta veterinaria.</p></div><BookOpen size={34} className="library-heading-icon"/></div>
    <div className="row g-3">{recursosCuidado.map(r=><div className="col-md-4" key={r.titulo}><article className="clinic-resource h-100"><span className="resource-source"><BookOpen size={16}/> {r.fuente}</span><h3 className="h5">{r.titulo}</h3><p>{r.descripcion}</p><a href={r.url} target="_blank" rel="noopener noreferrer">Consultar fuente <ArrowUpRight size={16}/></a></article></div>)}</div>
  </section>;
}

export function CentroReferencias(){
  const [busqueda,setBusqueda]=useState('');
  const [categoria,setCategoria]=useState('Todas');
  const [especie,setEspecie]=useState('Todas');
  const [orden,setOrden]=useState('relevancia');
  const [pagina,setPagina]=useState(1);
  const filtrados=useMemo(()=>{
    const q=normalizar(busqueda.trim());
    const lista=referencias.filter(p=>(categoria==='Todas'||p.categoria===categoria)&&(especie==='Todas'||p.especie===especie||p.especie==='Ambos'&&especie!=='Ambos')&&(!q||normalizar([p.nombre,p.descripcion,p.categoria,p.fuente,p.especie].join(' ')).includes(q)));
    return orden==='nombre'?lista.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')):lista;
  },[busqueda,categoria,especie,orden]);
  const paginas=Math.max(1,Math.ceil(filtrados.length/paginaTam));
  const actual=Math.min(pagina,paginas);
  const visibles=filtrados.slice((actual-1)*paginaTam,actual*paginaTam);
  const limpiar=()=>{setBusqueda('');setCategoria('Todas');setEspecie('Todas');setOrden('relevancia');setPagina(1);};
  return <section id="referencias-productos" className="clinic-reference-section" aria-labelledby="ref-title">
    <header className="reference-header"><div><span className="section-kicker"><BookOpen size={16}/> DESCUBRE Y COMPARA</span><h2 id="ref-title">Guía ampliada de productos</h2><p>Conoce alternativas de alimentación, higiene, paseo, descanso y juego con enlaces a fabricantes y comercios.</p></div><div className="reference-count"><strong>{referencias.length}</strong><span>Referencias externas</span></div></header>
    <p className="reference-notice"><ShieldCheck size={19}/><span><strong>Información independiente.</strong> No son existencias de Vet El Tambo. Las fichas se consultaron el 30/11/2026; verifica información, precios y disponibilidad en la fuente. No se realizan compras aquí.</span></p>
    <div className="reference-controls">
      <label className="catalog-search"><Search size={19}/><input className="form-control" type="search" value={busqueda} onChange={e=>{setBusqueda(e.target.value);setPagina(1);}} placeholder="Busca una marca, artículo o necesidad" aria-label="Buscar referencias externas"/></label>
      <div className="catalog-chips" aria-label="Categoría de referencia">{categorias.map(c=><button key={c} type="button" className={`catalog-chip ${categoria===c?'active':''}`} aria-pressed={categoria===c} onClick={()=>{setCategoria(c);setPagina(1);}}>{c}</button>)}</div>
      <div className="reference-options"><label>Mascota <select className="form-select form-select-sm" value={especie} onChange={e=>{setEspecie(e.target.value);setPagina(1);}}>{especies.map(s=><option key={s}>{s}</option>)}</select></label><label>Orden <select className="form-select form-select-sm" value={orden} onChange={e=>{setOrden(e.target.value);setPagina(1);}}><option value="relevancia">Selección editorial</option><option value="nombre">Nombre A–Z</option></select></label><button className="btn btn-outline-vet btn-sm" onClick={limpiar}>Restablecer</button></div>
    </div>
    <div className="reference-results" role="status">{filtrados.length} referencias · Página {actual} de {paginas}</div>
    {visibles.length?<div className="row g-3">{visibles.map(p=>{const Icon=iconos[p.arte]||Package;return <div key={p.id} className="col-sm-6 col-lg-4"><article className="reference-card h-100"><div className={`reference-art art-${p.arte}`} aria-hidden="true"><Icon size={58} strokeWidth={1.4}/><span>{p.categoria}</span></div><div className="reference-body"><div className="reference-meta"><span className="tag">{p.especie==='Ambos'?'Perro y gato':p.especie}</span><span className="reference-label">Referencia externa</span></div><h3 className="h5">{p.nombre}</h3><p>{p.descripcion}</p><div className="reference-source">Fuente: {p.fuente}</div><a className="btn btn-outline-vet btn-sm w-100" href={p.url} target="_blank" rel="noopener noreferrer">Ver información <ArrowUpRight size={15}/></a></div></article></div>})}</div>:<div className="clinic-empty"><Search size={30}/><h3 className="h6">No encontramos referencias</h3><p>Prueba otra búsqueda o ajusta los filtros.</p><button className="btn btn-outline-vet" onClick={limpiar}>Limpiar búsqueda</button></div>}
    <div className="reference-pagination"><span>{filtrados.length?((actual-1)*paginaTam+1)+'–'+Math.min(actual*paginaTam,filtrados.length)+' de '+filtrados.length:'0 resultados'}</span><div className="d-flex gap-2"><button type="button" className="btn btn-outline-vet btn-sm" disabled={actual===1} aria-label="Página anterior de referencias" onClick={()=>setPagina(actual-1)}><ChevronLeft size={17}/> Anterior</button><button type="button" className="btn btn-outline-vet btn-sm" disabled={actual===paginas} aria-label="Página siguiente de referencias" onClick={()=>setPagina(actual+1)}>Siguiente <ChevronRight size={17}/></button></div></div>
  </section>;
}

export function GuiaProceso({tipo='citas'}){
  const items=tipo==='agenda'?
  [[CalendarDays,'Elige una fecha','Consulta los próximos días.'],[Clock3,'Selecciona un turno','Los horarios se consultan al servidor.'],[ClipboardList,'Confirma tus datos','Continúa hacia el formulario.']]:
  [[CalendarDays,'Reserva','Selecciona profesional y horario.'],[ClipboardList,'Gestiona','Revisa tus citas desde tu cuenta.'],[ShieldCheck,'Privacidad','Tu historial pertenece a tu sesión.']];
  return <section className="clinic-flow" aria-label="Guía de uso">{items.map(([Icon,t,d],i)=><article key={t}><span className="flow-icon"><Icon size={21}/></span><div><small>PASO 0{i+1}</small><strong>{t}</strong><p>{d}</p></div></article>)}</section>;
}
