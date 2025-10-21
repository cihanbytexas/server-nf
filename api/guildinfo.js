export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Yalnızca POST istekleri destekleniyor." });

  const { guild_id, bot_token } = req.body;

  if (!guild_id || !bot_token)
    return res.status(400).json({ error: "guild_id ve bot_token alanları zorunludur." });

  try {
    const headers = { Authorization: `Bot ${bot_token}` };

    const guildRes = await fetch(
      `https://discord.com/api/v10/guilds/${guild_id}?with_counts=true`,
      { headers }
    );
    if (!guildRes.ok)
      return res.status(guildRes.status).json({ error: "Sunucu bilgisi alınamadı." });

    const guild = await guildRes.json();

    const channelsRes = await fetch(
      `https://discord.com/api/v10/guilds/${guild_id}/channels`,
      { headers }
    );
    const channels = channelsRes.ok ? await channelsRes.json() : [];

    const rolesRes = await fetch(
      `https://discord.com/api/v10/guilds/${guild_id}/roles`,
      { headers }
    );
    const roles = rolesRes.ok ? await rolesRes.json() : [];

    const result = {
      developer: "Texas API",
      guild_id: guild.id,
      name: guild.name,
      icon: guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`
        : null,
      description: guild.description,
      owner_id: guild.owner_id,
      stats: {
        member_count:
          guild.approximate_member_count || guild.member_count || null,
        online_count: guild.approximate_presence_count || null,
        boost_count: guild.premium_subscription_count || 0,
        boost_level: guild.premium_tier,
        role_count: roles.length,
        total_channels: channels.length,
        text_channels: channels.filter((c) => c.type === 0).length,
        voice_channels: channels.filter((c) => c.type === 2).length,
        categories: channels.filter((c) => c.type === 4).length,
        stage_channels: channels.filter((c) => c.type === 13).length,
        forum_channels: channels.filter((c) => c.type === 15).length
      },
      verification_level: guild.verification_level,
      locale: guild.preferred_locale,
      features: guild.features,
      timestamp: new Date().toISOString()
    };

    res.status(200).json(result);
  } catch (err) {
    console.error("Guild info hatası:", err);
    res.status(500).json({ error: "Sunucu bilgileri alınırken hata oluştu." });
  }
}
