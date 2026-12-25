import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { RawnaqNative, isNative, fileSrc } from "./native";

// Native device gallery overlay: real photos/videos from Android MediaStore
function NativeGallery(){
  const [open,setOpen]=useState(false); const [items,setItems]=useState<any[]>([]); const [err,setErr]=useState("");
  if(!isNative()) return null;
  const load=async()=>{ setOpen(true); try{ const r=await RawnaqNative.getMedia({limit:500}); setItems(r.items);}catch(e:any){ setErr(e?.message||"تعذر الوصول للصور"); } };
  return <>
    <button onClick={load} style={{position:"fixed",top:14,insetInlineStart:14,zIndex:9999,background:"rgba(53,76,182,.85)",color:"#fff",border:"1px solid rgba(145,178,255,.6)",borderRadius:999,padding:"8px 16px",fontWeight:700}}>صوري وفيديوهاتي</button>
    {open && <div style={{position:"fixed",inset:0,zIndex:10000,background:"#000",overflowY:"auto",padding:12}}>
      <button onClick={()=>setOpen(false)} style={{color:"#fff",background:"#354CB6",border:0,borderRadius:999,padding:"8px 18px",marginBottom:12}}>رجوع</button>
      {err && <p style={{color:"#91B2FF"}}>{err}</p>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4}}>
        {items.map(it=> it.type==="video"
          ? <video key={it.id} src={fileSrc(it.uri)} controls style={{width:"100%",aspectRatio:"1",objectFit:"cover",borderRadius:12}}/>
          : <img key={it.id} src={fileSrc(it.uri)} alt={it.name} loading="lazy" style={{width:"100%",aspectRatio:"1",objectFit:"cover",borderRadius:12}}/>)}
      </div>
    </div>}
  </>;
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><App/><NativeGallery/></React.StrictMode>);
