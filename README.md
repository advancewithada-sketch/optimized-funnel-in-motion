# The Optimized Funnel in Motion

A five-stage interactive customer journey from [The Optimized CEO](https://www.theoptimized.ceo/guides): attract, capture, nurture, convert, and keep + refer. Watch a fictional full-width five-stage branching funnel, click a source or stage node, then map your own. The authentic TOC wireframe octahedron rotates slowly and floats in place.

## Start in 5 steps

1. Select **Code → Download ZIP**, unzip it, then open `index.html`. Keep `funnel.css` and `funnel.js` alongside it. No build step, server, or API keys.
2. Switch between **Sample data** and **Setup**. Try Replay and select a stage to inspect its metrics and handoff. Sample data is fictional and never copied into your setup.
3. Click a platform/source node to open guided setup. Choose the relevant sources and stages, name your business/offer, configure your channels, events, review cadence, observed counts and targets. Add counts manually or import a local aggregate CSV with columns `stage,count` using the source wizard. The manual board calculates metrics from your inputs. Unknown is not zero. Saving a source configuration is not a live platform connection; authorization for live OAuth is a separate pilot, not public yet.
4. Copy your setup and the CSV starter header into a new private Google Sheet, and keep the exported setup JSON. The downloaded page does not auto-create or sync a Sheet; your manual source import stays on your device. Data entered in Setup stays in this browser until you choose to copy/download it; if storage is unavailable, export before leaving.
5. If you want an agent to collect or analyze numbers, give Claude the downloaded folder and the private Sheet link you authorize. Use the copyable prompt and specify each approved source, stage definition, date range and review cadence. Run a small read-only check before scheduling it. The public HTML does not connect to Sheets or APIs by itself.

### A prompt to get started

> I downloaded The Optimized Funnel in Motion from https://github.com/advancewithada-sketch/optimized-funnel-in-motion. I will attach index.html, funnel.css and funnel.js from my extracted folder, or select them in my private Claude project's GitHub knowledge if available, and attach the setup JSON I exported. Read the supplied files; the public demo does not import the JSON or create the Sheet automatically. Help me map my five stages to actual events in my business. Ask which private Google Sheet and reporting sources I authorize, then help me set up a dated event log using the supplied CSV header. Keep fictional sample data out of my records. Count distinct people within comparable cohorts, report missing coverage instead of assuming zero, and explain which handoff needs attention. Start read-only and show a test with the actual runner before adding any recurring tasks. If a recurring write is needed, verify a harmless dummy write to the private destination survives a reload. No writes, contact, API keys in public source, or changes to a live campaign without my approval.

## Optional weekly reporting

The separate [Optimized Marketing Funnel guide](https://www.theoptimized.ceo/guides/funnel-digest) explains a scheduled reporting agent and source access. That agent is separate from this portable demo. Only connect your own accounts, keep credentials in secure local settings, and verify the actual data path before calling it live.

Made by Ada, Fractional COO, at [The Optimized CEO](https://www.theoptimized.ceo).