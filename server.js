require("dotenv").config();
const express=require("express"),path=require("path");
const app=express();app.use(express.json({limit:"3mb"}));
app.use(express.static(path.join(__dirname,"../Website")));
app.post("/api/chat",async(req,res)=>{
 try{
  const msgs=req.body?.messages;
  if(!Array.isArray(msgs)||!msgs.length)return res.status(400).json({error:"پیام معتبر نیست."});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:"کلید API در فایل .env تنظیم نشده است."});
  const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4o-mini",messages:[{role:"system",content:"You are MR AI, a helpful and accurate assistant. Reply in Persian when the user writes Persian."},...msgs.slice(-20).map(m=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content||"").slice(0,12000)}))],temperature:.7})});
  const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"خطای سرویس هوش مصنوعی"});res.json({reply:d.choices?.[0]?.message?.content||"پاسخی دریافت نشد."});
 }catch(e){res.status(500).json({error:"خطای سرور: "+e.message})}
});
const port=process.env.PORT||3000;app.listen(port,"0.0.0.0",()=>console.log("MR AI server on "+port));