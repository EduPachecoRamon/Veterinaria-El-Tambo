import React,{useEffect,useState} from 'react';
import {ShieldCheck,ShieldAlert,LogOut,LogIn,RefreshCcw} from 'lucide-react';
import Administracion from './Administracion.jsx';
import {api} from './api.js';

export default function AdminBoard({user,rol,estadoConexion,Ingreso,reintentar,cerrarSesion}){
  const [verificacion,setVerificacion]=useState(null);
  const [revision,setRevision]=useState(0);
  const uid=user?.uid;
  useEffect(()=>{
    if(!uid||rol!=='administrador'||estadoConexion!=='ready')return;
    const ctrl=new AbortController();
    setVerificacion(null);
    api.adminAcceso({signal:ctrl.signal}).then(r=>{
      if(!ctrl.signal.aborted)setVerificacion({uid,revision,estado:r?.autorizado===true&&r?.rol==='administrador'?'ok':'denegado'});
    }).catch(e=>{
      if(!ctrl.signal.aborted)setVerificacion({uid,revision,estado:[401,403].includes(e?.status)?'denegado':'error'});
    });
    return()=>ctrl.abort();
  },[uid,rol,estadoConexion,revision]);
  useEffect(()=>{
    if(!uid||rol!=='administrador')return;
    const denegar=()=>setVerificacion({uid,revision,estado:'denegado'});
    window.addEventListener('vet-admin-denied',denegar);
    return()=>window.removeEventListener('vet-admin-denied',denegar);
  },[uid,rol,revision]);
  const estado=verificacion?.uid===uid&&verificacion?.revision===revision?verificacion?.estado:null;
  if(user&&rol==='administrador'&&estadoConexion==='ready'&&estado==='ok')
    return <Administracion key={uid} rol="administrador"/>;
  const esperando=user===undefined||!!user&&(estadoConexion==='checking'||estadoConexion==='ready'&&rol==='administrador'&&!estado);
  const denegado=!!user&&(estadoConexion==='ready'&&rol!=='administrador'||estado==='denegado');
  return <main className="container py-5 admin-gateway">
    <header className="text-center mb-4"><span className="section-kicker">ACCESO RESTRINGIDO</span><h1 className="section-heading">AdminBoard</h1><p className="text-muted">Área de trabajo exclusiva del personal autorizado.</p></header>
    {user===null?<><Ingreso admin/><div className="text-center mt-3"><a href="#ingresar">Acceso para clientes</a></div></>:
      <section className="panel admin-gateway-card text-center" aria-live="polite">
        <div className="connection-icon">{denegado?<ShieldAlert size={34}/>:<ShieldCheck size={34}/>}</div>
        <h2 className="h4">{esperando?'Verificando permisos…':denegado?'Acceso no autorizado':'No se pudo verificar el acceso'}</h2>
        <p className="text-muted">{esperando?'Comprobamos tu sesión y el rol asignado por el servidor.':denegado?'Esta cuenta no tiene autorización administrativa vigente. Elige otra cuenta o continúa como cliente.':'El panel permanece bloqueado hasta que el servidor confirme los permisos.'}</p>
        {!esperando&&<div className="d-flex justify-content-center gap-2 flex-wrap">
          {!denegado&&<button className="btn btn-vet" onClick={()=>{setRevision(n=>n+1);reintentar();}}><RefreshCcw size={16}/> Reintentar</button>}
          <a href="#citas" className="btn btn-outline-vet">Mis citas</a>
          <button className="btn btn-outline-secondary" onClick={cerrarSesion}><LogOut size={16}/> Cambiar cuenta</button>
        </div>}
      </section>}
  </main>;
}
