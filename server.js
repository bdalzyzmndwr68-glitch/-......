const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "ELITE HUB" });
});

app.post("/api/discord/auth", async (req, res) => {
  try {
    if (!CLIENT_ID || !CLIENT_SECRET) {
      return res.status(500).json({ error: "Discord OAuth is not configured." });
    }

    const { code, redirect_uri: redirectUri } = req.body || {};
    if (typeof code !== "string" || typeof redirectUri !== "string") {
      return res.status(400).json({ error: "Missing authorization code or redirect URI." });
    }

    // Exchange the one-time authorization code using the secret on the server only.
    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri
      })
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Discord token exchange failed:", tokenData);
      return res.status(401).json({ error: "Discord authorization failed." });
    }

    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });

    const user = await userResponse.json();
    if (!userResponse.ok || !user.id) {
      console.error("Discord user lookup failed:", user);
      return res.status(401).json({ error: "Could not retrieve Discord profile." });
    }

    // Return only public profile fields needed by the website. Never return the access token.
    res.set("Cache-Control", "no-store");
    return res.json({
      id: user.id,
      username: user.username,
      global_name: user.global_name || null,
      avatar: user.avatar || null,
      discriminator: user.discriminator || null
    });
  } catch (error) {
    console.error("Discord OAuth error:", error);
    return res.status(500).json({ error: "Internal authentication error." });
  }
});

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`ELITE HUB server listening on port ${PORT}`);
});
