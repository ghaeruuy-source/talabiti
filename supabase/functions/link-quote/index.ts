// التسعير الفوري من رابط السلة.
// read: يرسل الرابط لسيرفر كودا سوفت، يحفظ القطع وأسعارها بالدولار، ويرجّعها للزبون.
// price: الزبون يختار العدد، والسعر ينحسب هنا من القراءة المحفوظة وينحفظ كطلب مسعّر (price_requests)،
//        فـ place_order ياخذ السعر من السيرفر مثل التسعير اليدوي بالضبط.
const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
const J=(o:unknown,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,"Content-Type":"application/json"}});
const USD_AED=3.6725;
const LINK_RE=/https?:\/\/[^\s]*shein\.(com|top)[^\s]*/i;
const SU=Deno.env.get("SUPABASE_URL")!,SK=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const rest=(path:string,init:RequestInit={})=>fetch(SU+"/rest/v1/"+path,{...init,headers:{apikey:SK,Authorization:"Bearer "+SK,"Content-Type":"application/json",Prefer:"return=representation",...(init.headers||{})}});

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:CORS});
  if(req.method!=="POST")return J({ok:false,reason:"POST only"},405);
  let b:any;try{b=await req.json()}catch{return J({ok:false,reason:"طلب غير صحيح"},400)}

  if(b.action==="read"){
    const text=String(b.text||"").slice(0,2000);
    const m=text.match(LINK_RE);
    if(!m)return J({ok:false,reason:"الصق رابط سلتك من شي ان."});
    let j:any;
    try{
      const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),45000);
      const r=await fetch("https://shein.koodasoft.store/api/quote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text}),signal:ctl.signal});
      clearTimeout(t);
      j=await r.json().catch(()=>null);
      if(!r.ok||!j)return J({ok:false,reason:(j&&j.error)||"ما گدرنا نقرا السلة."});
    }catch(e){console.error("quote",String(e));return J({ok:false,reason:"ما گدرنا نقرا السلة هسه."})}
    const items=(Array.isArray(j.items)?j.items:[]).slice(0,200).map((x:any)=>({
      name:String(x.name||"").slice(0,200),attr:String(x.attr||"").slice(0,120),
      gid:/^\d{1,15}$/.test(String(x.goods_id||""))?String(x.goods_id):"",
      img:/^https:\/\//.test(String(x.img||""))?String(x.img):"",
      usd:Math.round((+x.usd||0)*100)/100,usd_before:Math.round((+x.usd_before||0)*100)/100,
    })).filter((x:any)=>x.usd>0&&x.usd<5000);
    if(!items.length)return J({ok:false,reason:"ما لگينا قطع متوفرة بالسلة."});
    const unavailable=(Array.isArray(j.unavailable)?j.unavailable:[]).slice(0,100).map((x:any)=>({name:String(x.name||"").slice(0,200),attr:String(x.attr||"").slice(0,120),img:/^https:\/\//.test(String(x.img||""))?String(x.img):""}));
    const ins=await rest("link_quotes",{method:"POST",body:JSON.stringify({link:m[0].slice(0,600),items})});
    if(!ins.ok){console.error("link_quotes",ins.status,(await ins.text()).slice(0,300));return J({ok:false,reason:"صار خطأ، جرّب مرة ثانية."})}
    const [row]=await ins.json();
    return J({ok:true,id:row.id,items,unavailable,total_count:+j.total_count||items.length});
  }

  if(b.action==="price"){
    const id=String(b.id||"");
    if(!/^[0-9a-f-]{36}$/i.test(id))return J({ok:false,reason:"طلب غير صحيح"},400);
    const r=await rest(`link_quotes?id=eq.${id}&created_at=gt.${new Date(Date.now()-6*3600e3).toISOString()}&select=link,items`,{headers:{Prefer:""}});
    const [q]=r.ok?await r.json():[];
    if(!q)return J({ok:false,reason:"انتهت صلاحية التسعيرة، سعّر السلة مرة ثانية."});
    const qty:number[]=Array.isArray(b.qty)?b.qty:[];
    let usd=0,pieces=0;
    q.items.forEach((x:any,i:number)=>{const n=Math.max(0,Math.min(50,Math.floor(+qty[i]||0)));usd+=x.usd*n;pieces+=n});
    if(pieces<1)return J({ok:false,reason:"اختار قطعة وحدة على الأقل."});
    if(pieces>500)return J({ok:false,reason:"عدد القطع كبير."});
    const phone=String(b.phone||"").replace(/\D/g,"").replace(/^964/,"0").slice(0,11);
    const total_aed=Math.round(usd*USD_AED*100)/100;
    const ins=await rest("price_requests",{method:"POST",body:JSON.stringify({link:q.link,phone:/^07\d{9}$/.test(phone)?phone:"",status:"priced",total_aed,pieces,priced_at:new Date().toISOString(),auto:true,admin_note:`تسعير تلقائي: ${Math.round(usd*100)/100}$`})});
    if(!ins.ok){console.error("price_requests",ins.status,(await ins.text()).slice(0,300));return J({ok:false,reason:"صار خطأ، جرّب مرة ثانية."})}
    const [pr]=await ins.json();
    return J({ok:true,code:pr.code,total_aed,pieces,usd:Math.round(usd*100)/100});
  }
  return J({ok:false,reason:"طلب غير صحيح"},400);
});
