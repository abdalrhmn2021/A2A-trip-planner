# 🌍 Trip Planner — Multi-Agent AI System (A2A + MCP)

A production-grade, micro-service multi-agent travel synthesis platform built upon **Google's Agent-to-Agent (A2A) protocol** and **Anthropic's Model Context Protocol (MCP)**. Each agent operates as an independent HTTP micro-service orchestrated via a central pipeline, streaming real-time execution states to a React frontend.

---

## ✨ Features & What It Does

* **Specialized AI Micro-services:** Three domain-specific agents—**Search**, **Budget**, and **Itinerary**—each running in isolated Node.js/Express processes exposing A2A-compliant JSON-RPC 2.0 endpoints.
* **Hybrid Parallel-Sequential Orchestration:** The orchestrator dispatches live web research and budget computations concurrently (Parallel Fan-Out) to minimize overall workflow latency, followed by a sequential synthesis step (Fan-In).
* **Groq LPU Acceleration:** Powered by `@langchain/groq` using high-throughput Llama 3 models (`llama-3.1-8b-instant` & `llama-3.3-70b-versatile`) with native tool-calling capabilities.
* **Model Context Protocol (MCP) Integration:** The Search agent reads real places, prices and hours from the Wikivoyage travel guide, plus a live DuckDuckGo search when it answers. No search key is needed, and the site says which source each plan is based on.
* **Real-Time UI Updates:** Server-Sent Events (SSE) stream agent discovery, task execution progress, and structured JSON results directly to the React (Vite) interface.
* **Fault Tolerance & Graceful Degradation:** Built-in fallback mechanisms allowing agents to revert to parametric internal model knowledge in case of external MCP connection timeouts.

---

## 🏗️ Architecture & Communication Flow

### Agent Roles & Specifications

| Service / Agent | Port | Engine / Model | Primary Responsibility |
| :--- | :---: | :--- | :--- |
| **Orchestrator** | `3013` | Express.js / Node.js | Discovers agents via A2A, dispatches tasks, aggregates results, and streams SSE events to UI. |
| **Search Agent** | `3010` | MCP client (no model) | Collects sights, restaurants, and hotels through the MCP server's `travel_guide` and `web_search` tools. |
| **Budget Agent** | `3011` | Groq API (`llama-3.3-70b-versatile`) | Calculates itemized daily cost estimations (accommodation, dining, transit) per traveler. |
| **Itinerary Agent** | `3012` | Groq API (`openai/gpt-oss-120b`) | Synthesizes search data and budget estimations into a structured, day-by-day JSON schedule. |
| **MCP Server** | `3002` | Node.js Express MCP Server | Exposes `travel_guide` (Wikivoyage) and `web_search` (DuckDuckGo) over HTTP. |
| **React Client** | `5175` | React + Vite | Frontend user interface consuming real-time execution progress and rendering trip cards. |

---

## 📋 Prerequisites

* **Node.js**: `v18.0.0` or higher
* **npm**: `v9.0.0` or higher
* **Groq API Key**: Obtainable from [Groq Console](https://console.groq.com/)

---

## ⚙️ Environment Configuration

1. Create a `.env` file in the `server` directory (or copy from `.env.example`):

```bash
cp server/.env.example server/.env
```
## 🚀 Installation & Getting Started
1. Install Dependencies Across All Micro-services
Run the root setup command to install root, client, server, and MCP dependencies:

```bash
npm install
npm run install:all
```
2. Start the Full System
Launch all six concurrent micro-services (MCP Server, Search Agent, Budget Agent, Itinerary Agent, Orchestrator, and React Client) using a single command:
```bash
npm run dev
```
## 📂 Project Structure
```text
├── client/                     # React (Vite) Frontend
│   ├── src/                    # UI Components & SSE Consumers
│   └── package.json
├── server/                     # Multi-Agent Backend Services
│   ├── agent-search.js         # Search Agent micro-service (:3010)
│   ├── agent-budget.js         # Budget Agent micro-service (:3011)
│   ├── agent-itinerary.js      # Itinerary Agent micro-service (:3012)
│   ├── orchestrator.js         # Central A2A Orchestrator (:3013)
│   ├── mcp-search-server/      # Standalone search MCP server (:3002)
│   └── package.json
├── package.json                # Root orchestration & Concurrent dev scripts
└── README.md
```
## 🛠️ Individual Micro-service Commands
If you need to run or debug specific micro-services independently:

Start MCP Server only: 
```bash
npm run dev:mcp
```
Start Server Agents only:
```bash
 npm run dev:server
```
Start Client UI only:
```bash
 npm run dev:client
```

## 📄 Protocol Specifications & References
Google Agent-to-Agent (A2A) Protocol: Standardized discovery via /.well-known/agent.json and task dispatching using JSON-RPC 2.0 tasks/send.

Anthropic Model Context Protocol (MCP): Dynamic tool binding and execution over HTTP transport wrappers via @langchain/mcp-adapters.

LangChain JS Groq Adapter: Utilizing @langchain/groq for native tool calling and structured output constraints.



