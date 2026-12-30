const { AgentDispatchClient } = require('livekit-server-sdk');
module.exports = async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'Use POST.'});
 const room=String(req.body?.room||'').trim().slice(0,100);
 if(!room) return res.status(400).json({error:'Room name required.'});
 if(!process.env.LIVEKIT_URL||!process.env.LIVEKIT_API_KEY||!process.env.LIVEKIT_API_SECRET) return res.status(503).json({error:'LiveKit credentials are missing in Vercel.'});
 try { const host=process.env.LIVEKIT_URL.replace(/^wss:/,'https:').replace(/^ws:/,'http:'); const client=new AgentDispatchClient(host,process.env.LIVEKIT_API_KEY,process.env.LIVEKIT_API_SECRET); const dispatch=await client.createDispatch(room,'tech-spark-atlas',{metadata:JSON.stringify({language:'hi-IN',team:'Tech Spark AI Agent 19'})}); return res.status(200).json({ok:true,dispatchId:dispatch.id,agentName:dispatch.agentName,room:dispatch.room}); } catch(e){ return res.status(502).json({error:String(e.message||'Could not invite ATLAS AI').slice(0,300)}); }
};
