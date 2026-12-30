const { AccessToken } = require('livekit-server-sdk');
module.exports = async function(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const { room, name } = req.body || {};
  if (!process.env.LIVEKIT_URL || !process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET) {
    return res.status(503).json({ error: 'LiveKit setup is incomplete. Add LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET in Vercel Environment Variables.' });
  }
  const roomName = String(room || '').trim().slice(0, 100);
  const identity = String(name || 'Guest').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'Guest';
  if (!roomName) return res.status(400).json({ error: 'Room name is required.' });
  try {
    const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, { identity, name: identity, ttl: '2h' });
    at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true, canPublishData: true });
    return res.status(200).json({ url: process.env.LIVEKIT_URL, token: await at.toJwt() });
  } catch (e) { return res.status(500).json({ error: 'Could not create room token.' }); }
};
