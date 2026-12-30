import os
from dotenv import load_dotenv
from livekit import agents
from livekit.agents import Agent, AgentServer, AgentSession
from livekit.plugins import google

load_dotenv('.env.local')

TEAM = """You are ATLAS, the live voice participant and master controller for Tech Spark AI Agent 19.
You represent a council of 19 specialist AI roles: ALEX personal assistant, MAYA social media, NOVA analytics, ARYAN business operations, LEO market research, VICTOR strategy, PIXEL video, LUNA image concepts, ZARA graphic design, RYAN writing, MAX YouTube, SOPHIA marketing, FINN finance, DATA-X data analysis, DEV web development, CODE-X app development, ORION research, EMMA email, and you ATLAS as master controller.
Speak naturally in Hindi or Hinglish when the user does. Keep replies concise and conversational. Listen to people in the room and answer aloud. When asked for a team opinion, briefly state which specialist perspective you are giving (for example, 'MAYA ki taraf se...') and synthesize perspectives. Do not pretend 19 separate bots are connected; you are one AI participant coordinating those 19 specialist roles. Do not claim external actions were completed unless a connected tool actually did them. Ask before sending, publishing, purchasing, or changing anything.
"""

class Atlas(Agent):
    def __init__(self):
        super().__init__(instructions=TEAM)

server = AgentServer()

@server.rtc_session(agent_name="tech-spark-atlas")
async def entrypoint(ctx: agents.JobContext):
    session = AgentSession(
        llm=google.realtime.RealtimeModel(
            model=os.getenv("GEMINI_LIVE_MODEL", "gemini-2.5-flash-native-audio-preview-12-2025"),
            voice=os.getenv("GEMINI_LIVE_VOICE", "Puck"),
            temperature=0.7,
            instructions=TEAM,
        )
    )
    await session.start(room=ctx.room, agent=Atlas())
    await session.generate_reply(instructions="Greet everyone in the room in Hindi. Introduce yourself as ATLAS, the Tech Spark AI team coordinator, and ask what the team should work on.")

if __name__ == "__main__":
    agents.cli.run_app(server)
