U.S. FISCAL & MONETARY DASHBOARD — NETLIFY + OFFICIAL FRED API

This package uses the interactive dashboard layout and a Netlify Function to call FRED's documented observations API. The FRED API key stays in Netlify's server-side environment and is never sent to the browser. The dashboard itself requests data from the same-site function.

SET UP A FRED API KEY
1. Create/sign in to a FRED account and request an API key: https://fred.stlouisfed.org/docs/api/api_key.html
2. Deploy the site once using the instructions below.
3. In Netlify, open the site and go to Project configuration > Environment variables.
4. Add a variable named FRED_API_KEY and paste in your key. If Netlify asks for a scope, enable Functions. Mark it as a secret if that option is shown.
5. Redeploy the site so the function receives the new value.

DEPLOY WITH NETLIFY CLI
1. Install Node.js if it is not already installed.
2. Extract this ZIP and open a terminal in the extracted us_macro_dashboard_netlify folder.
3. Run: npx netlify-cli login
4. Deploy a preview: npx netlify-cli deploy --dir=public --functions=netlify/functions
5. The first deploy asks you to create a site or link this folder to an existing site.
6. After adding FRED_API_KEY in Netlify and confirming the preview, publish with: npx netlify-cli deploy --prod --dir=public --functions=netlify/functions

You may instead connect this project to Git and let Netlify build and deploy it. The included netlify.toml sets the publish and function folders.

NETLIFY DROP
A static-only Drop cannot deploy the function, so FRED calls will fail. Use Netlify CLI or a Git-connected deploy for this package.

CONTENTS
- public/index.html: interactive dashboard with hover details, history controls, and refresh
- netlify/functions/fred.mjs: fixed allowlist FRED API proxy; reads FRED_API_KEY from server-side environment; caches responses
- netlify.toml: Netlify publish/function configuration

FRED API TERMS
The dashboard includes FRED's required non-endorsement notice. FRED says API keys identify an application and all users of an application must use their own API key. Keep this deployment for your own use unless you handle FRED's user-key and terms requirements for other users. Review: https://fred.stlouisfed.org/docs/api/terms_of_use.html

The gold panel uses an embedded TradingView market chart. Chart.js and its date adapter load from jsDelivr, so the deployed page needs internet access.
