"""Optional Sherlock Investigation bridge for Chissyy (discord.py 2.x).
Load with: await bot.load_extension("sherlock_cog")
Environment: SHERLOCK_SUPABASE_URL, SHERLOCK_SUPABASE_ANON_KEY,
SHERLOCK_DISCORD_TOKEN. Never commit these values.
"""
import os
import aiohttp
import discord
from discord.ext import commands

class SherlockCog(commands.Cog):
    def __init__(self, bot: commands.Bot):
        self.bot = bot
        self.url = os.getenv("SHERLOCK_SUPABASE_URL", "https://qwgqftvmbpfovqmkbafd.supabase.co").rstrip("/")
        self.anon_key = os.getenv("SHERLOCK_SUPABASE_ANON_KEY", "")
        self.bridge_token = os.getenv("SHERLOCK_DISCORD_TOKEN", "")

    async def _call(self, ctx, operation: str, **extra):
        if not self.anon_key or not self.bridge_token:
            raise RuntimeError("Tetapan Sherlock belum lengkap. Semak environment variables FadeHost.")
        endpoint = self.url + "/functions/v1/sherlock"
        headers = {
            "apikey": self.anon_key,
            "Content-Type": "application/json",
            "X-Sherlock-Discord-Token": self.bridge_token,
        }
        body = {
            "action": "discord",
            "operation": operation,
            "discord_user_id": str(ctx.author.id),
            **extra,
        }
        timeout = aiohttp.ClientTimeout(total=100)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(endpoint, headers=headers, json=body) as response:
                data = await response.json(content_type=None)
                if response.status >= 400:
                    raise RuntimeError(data.get("error") or "Sherlock API gagal (" + str(response.status) + ").")
                return data

    async def _send_long(self, ctx, text: str):
        text = str(text or "Tiada kandungan diterima.")
        for start in range(0, len(text), 1850):
            await ctx.author.send(text[start:start + 1850], allowed_mentions=discord.AllowedMentions.none())

    @commands.group(name="sherlock", invoke_without_command=True)
    async def sherlock(self, ctx):
        await ctx.author.send(
            "**SHERLOCK COMMAND CENTER**\n"
            "`!sherlock status` — status ruang cloud\n"
            "`!sherlock kes` — senarai fail kes\n"
            "`!sherlock analisis <ID> <soalan>` — analisis kes\n"
            "`!sherlock laporan <ID>` — jana laporan ringkas",
            allowed_mentions=discord.AllowedMentions.none()
        )

    @sherlock.command(name="status")
    async def status(self, ctx):
        try:
            d = await self._call(ctx, "status")
            await ctx.author.send(
                f"**SHERLOCK · STATUS**\nJumlah kes: **{d.get('case_count', 0)}**\n"
                f"Kes aktif: **{d.get('active_count', 0)}**\nCloud dikemas kini: {d.get('updated_at') or 'Belum diketahui'}",
                allowed_mentions=discord.AllowedMentions.none()
            )
        except Exception as e:
            await ctx.author.send("Sherlock: " + str(e))

    @sherlock.command(name="kes")
    async def cases(self, ctx):
        try:
            d = await self._call(ctx, "cases")
            items = d.get("cases", [])
            if not items:
                return await ctx.author.send("Belum ada fail kes dalam Cloud Sherlock.")
            lines = ["**ARKIB KES SHERLOCK**"]
            for c in items:
                lines.append(f"• **{c.get('title','Kes')}** · {c.get('status','?')} · ID: `{c.get('id','')[:12]}`")
            await self._send_long(ctx, "\n".join(lines))
        except Exception as e:
            await ctx.author.send("Sherlock: " + str(e))

    @sherlock.command(name="analisis")
    async def analyze(self, ctx, case_id: str, *, question: str):
        try:
            await ctx.author.send("Sherlock Intelligence Engine sedang menganalisis kes…")
            d = await self._call(ctx, "analyze", case_id=case_id, question=question)
            await self._send_long(ctx, "**ANALISIS · " + d.get("case_title", "SHERLOCK") + "**\n\n" + str(d.get("reply", "")))
        except Exception as e:
            await ctx.author.send("Sherlock: " + str(e))

    @sherlock.command(name="laporan")
    async def report(self, ctx, case_id: str):
        try:
            await ctx.author.send("Sherlock sedang menyediakan laporan…")
            d = await self._call(ctx, "report", case_id=case_id)
            await self._send_long(ctx, "**LAPORAN · " + d.get("case_title", "SHERLOCK") + "**\n\n" + str(d.get("reply", "")))
        except Exception as e:
            await ctx.author.send("Sherlock: " + str(e))

async def setup(bot: commands.Bot):
    await bot.add_cog(SherlockCog(bot))
