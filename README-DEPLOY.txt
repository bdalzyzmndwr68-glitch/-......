# ELITE HUB

## Files
- `public/index.html`: your website homepage
- `server.js`: backend endpoint that securely exchanges the Discord OAuth code
- `package.json`: Node.js dependencies and start command
- `render.yaml`: Render deployment configuration

## Deploy
1. Upload these files/folders to the root of your GitHub repository, keeping `index.html` inside `public/`.
2. In Discord Developer Portal, open your application > OAuth2 and add the exact Render website URL (for example `https://YOUR-SERVICE.onrender.com/`) to Redirects.
3. In Render, create a new Web Service from this GitHub repository. Choose the Free plan.
4. Add environment variables in Render:
   - `DISCORD_CLIENT_ID` = your Discord application's Client ID
   - `DISCORD_CLIENT_SECRET` = your Discord application's Client Secret
5. Deploy. The website URL is the same URL to use as the Discord OAuth2 Redirect URI.

Do not put the Client Secret in `index.html`, GitHub, or any public file.
The free Render service may sleep after inactivity and take a little time to wake up.
