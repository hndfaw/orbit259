# Orbit259

**[www.orbit259.ai](https://www.orbit259.ai)**

Applied AI for enterprise teams — custom AI agents that accelerate your team's work.

Orbit259 is a done-for-you studio. We design, build, and integrate agents that deliver measurable
outcomes, securely, on your stack, with your people in control.

## Visit the site

| | |
| --- | --- |
| **Home** | [www.orbit259.ai](https://www.orbit259.ai) |
| **Services** | [www.orbit259.ai/services](https://www.orbit259.ai/services) |
| **Contact** | [hello@orbit259.ai](mailto:hello@orbit259.ai) |

## What we build

Six practical engagements, scoped around measurable operating leverage rather than novelty:

1. **Conversational Agents**
2. **Internal Copilots**
3. **Workflow Automation**
4. **System Integration**
5. **Domain-Specific Assistants**
6. **Strategic Consulting**

See [the services page](https://www.orbit259.ai/services) for what each one covers.

## Work with us

Most AI projects stall between a promising prototype and something a business can actually rely on.
Orbit259 closes that gap — we scope the high-impact use cases, build the agents end to end, and
connect them to the systems your team already uses.

Tell us where your team spends its time and we'll show you what's worth automating:
**[hello@orbit259.ai](mailto:hello@orbit259.ai)**

---

<details>
<summary>Developer notes</summary>

This repository holds the Orbit259 site — a Next.js 16 (App Router) app styled with Tailwind CSS 4,
deployed on Vercel.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

Layout:

- `app/` — routes and global layout (`/`, `/services`, and the `/finance` tooling area)
- `components/` — UI components; `Website/` holds the marketing shell (nav, footer, CTA)
- `data/` — JSON data files that drive the finance views
- `lib/` — shared utilities

</details>
