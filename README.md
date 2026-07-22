# Axiom

AI Cloud Architecture Designer & Optimizer.

Design, price, review, and export cloud architecture — all on one canvas. No more juggling five tabs.

🎥 **Demo:**  [https://youtu.be/_1bOpLpO9lI]
🌐 **Live app:** [http://ec2-52-55-252-159.compute-1.amazonaws.com]

---

## The problem

Designing cloud infra means bouncing between a diagramming tool, a pricing calculator, provider docs, and a separate AI chat window. Nothing talks to anything else. You end up doing the same math three times and still second-guessing the tradeoffs.

## What we built

Axiom puts the whole workflow on one canvas. Drag services in, watch the price update live, get a real architecture review (not generic AI fluff), compare AWS vs Azure vs GCP side by side, and export Terraform when you're done.

## How ChatGPT / GPT-5.6 & Codex helped

We didn't just ask it to "build an app." We used it in the messy middle of real decisions.

Started with a fake JSON catalog just to get pixels on screen. GPT-5.6 pointed out Azure's pricing API is free, no auth needed — so that went live first. AWS needed an IAM user group before it'd hand over real prices, so we set that up too.

Then hit a wall: the frontend had its own hardcoded list of "available" regions/services that didn't match what the backend could actually serve. Dropdowns looked fine, saves failed. GPT-5.6's fix: stop hardcoding on the frontend, let the backend cache what AWS/Azure actually confirm, frontend renders only from that. Codex did the refactor across the registry + routes. Fixed almost every broken dropdown in one shot.

Codex also handled the grunt work — registry entries, route scaffolding, Terraform mappings — while we made the actual calls on pricing logic, review rules, and prompt design.

## What it can do

- Drag-and-drop canvas → build architecture visually, no diagramming tool needed
- Search-first catalog (`Cmd+K`) → type "redis," get Redis, done
- Auto-layout templates → 3-tier, microservices, RAG stack, and 7 more, one click
- Live pricing → move a node, price updates, no refresh
- Architecture review → catches single points of failure, missing CDN/cache, before you ship them
- Cross-cloud comparison → same design, priced across AWS/Azure/GCP, side by side
- Terraform export → working `.tf` code straight from the graph
- AI assistant → ask it what breaks at 1M users, it answers from your actual graph

## Screenshots

| Canvas + Template | Architecture Review |
|---|---|
| ![Canvas](./docs/Canvas.png) | ![Review](./docs/Review_Architecture.png) |

| Cross-Cloud Comparison | AI Assistant |
|---|---|
| ![Comparison](./docs/Cloud_comparison.png) | ![AI Assistant](./docs/images/AI_chat.png) |

## Tech used

ChatGPT / GPT-5.6, Codex, React, TypeScript, Vite, React Flow, Node.js, Express, Zustand, Google Gemini, AWS, Docker, Cloudflare Tunnel, Terraform, Python, Git

## How to run it

Clone it, then:

```bash
npm run install:all
```
Installs everything — frontend and backend, one shot.

```bash
cp backend/.env.example backend/.env
```
Copy the env template, drop in your keys.

```bash
npm run dev
```
Frontend on `localhost:5173`, backend on `localhost:3001`.

```bash
cd frontend && npm run build
```
Production frontend build.

```bash
cd backend && npm run build
```
Production backend build.

---

Designed and ideated by **Pro-Joshi-grammer**. Built with **GPT-5.6,Codex**. Live on **AWS**.
## License

MIT
