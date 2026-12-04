








# Agentic Generative AI-Based Intelligent Software Project Management System

An AI-powered Agile project management platform that helps software teams transform natural-language requirements into structured user stories, acceptance criteria, development tasks, and sprint plans. It uses Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), and specialized AI agents to assist with project planning, monitoring, and decision-making.

> **Project Name:** AI Product & Agile Development Manager  
> **Project Domain:** Generative AI, Agentic AI, Agile & Software Engineering  
> **Project Type:** B.Tech Major Project  
> **Status:** In Development


---
Here is the complete **End-to-End User Journey & Screen Navigation Flow**—from visiting the public landing page, through authentication and onboarding, all the way into the dashboard, Agile workflows, and AI-powered modules.

---

## End-to-End Application User Flow Diagram

```mermaid
flowchart TD
    %% Styling
    classDef public fill:#1e293b,stroke:#94a3b8,stroke-width:2px,color:#f8fafc
    classDef auth fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#f8fafc
    classDef core fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
    classDef ai fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc
    classDef hitl fill:#78350f,stroke:#fbbf24,stroke-width:2px,color:#f8fafc

    %% 1. Public Entry
    Start(["Visitor Opens App"]) --> Landing["Landing Page (/)\nHero, Product Tour, AI Capabilities, CTA"]
    Landing -->|"Click Get Started"| SignUp["Sign Up Page (/register)\nName, Email, Password, Role"]
    Landing -->|"Click Sign In"| Login["Login Page (/login)\nEmail & Password"]

    SignUp -->|"POST /api/auth/register\n(Validation via Zod)"| AuthCheck{"JWT Issued\n& Valid?"}
    Login -->|"POST /api/auth/login"| AuthCheck

    AuthCheck -->|"Invalid Credentials / Error"| Login
    AuthCheck -->|"Success (JWT Stored)"| HasProjects{"Has Existing\nProjects?"}

    %% 2. Onboarding / Workspace
    HasProjects -->|"No (First-Time User)"| CreateFirst["Create First Project Wizard\nProject Name, Key, Description, Methodology"]
    HasProjects -->|"Yes"| GlobalDash["Main Dashboard (/dashboard)\nMy Projects, Active Sprints, Pending AI Drafts,\nKPIs & Recharts Summary"]

    CreateFirst -->|"Optional Step"| InviteTeam["Invite Team Members\nAssign Roles (PM, Tech Lead, Developer)"]
    InviteTeam -->|"Optional Step"| UploadInitDoc["Upload PRD / Spec Docs\n(Indexed into pgvector for AI RAG)"]
    UploadInitDoc --> GlobalDash
    CreateFirst -->|"Skip Optional Steps"| GlobalDash

    %% 3. Project Workspace Hub
    GlobalDash -->|"Select or Create Project"| ProjOverview["Project Overview (/projects/:id)\nProgress, Velocity & Burndown Charts,\nRecent Activity, AI Risk Alerts"]

    %% Navigation Sidebar inside Project
    ProjOverview --> Backlog["Backlog & Epics (/projects/:id/backlog)\nEpics, User Stories, Story Points, Tasks"]
    ProjOverview --> Sprints["Sprint Management (/projects/:id/sprints)\nPlan Sprints, Set Capacity, Start/Close Sprint"]
    ProjOverview --> Kanban["Kanban Board (/projects/:id/board)\nTo Do -> In Progress -> In Review -> Done"]
    ProjOverview --> Analytics["Analytics & Risk (/projects/:id/analytics)\nBurndown, Velocity, Workload, Risk Radar"]
    ProjOverview --> DocsQA["Project Docs & AI Q&A (/projects/:id/docs)\nUpload PDF/MD/TXT, Ask Questions with Citations"]
    ProjOverview --> Retro["Sprint Retrospectives (/projects/:id/retro)\nWent Well, Bottlenecks, Action Items"]
    ProjOverview --> Settings["Project & Team Settings (/projects/:id/settings)\nMembers, Roles, Project Config"]

    %% 4. AI Copilot Triggers & Human-in-the-Loop
    Backlog -->|"Click AI Generate\nStories / Tasks / AC"| AIAgent["Python FastAPI + LangGraph\nGenerates Structured Draft"]
    Sprints -->|"Click AI Recommend\nSprint Plan"| AIAgent
    Analytics -->|"Click Run AI\nRisk Analysis"| AIAgent
    Retro -->|"Click Generate AI\nRetrospective"| AIAgent

    AIAgent --> DraftReview{"Human-in-the-Loop\nAI Draft Review Drawer\n(Edit / Approve / Reject)"}
    DraftReview -->|"Approve (with optional edits)"| CommitDB["ASP.NET Core Commits\nto PostgreSQL & Updates UI"]
    DraftReview -->|"Reject / Discard"| NoChange["Draft Marked Rejected\n(Zero Board Mutation)"]

    CommitDB --> Backlog
    CommitDB --> Sprints
    CommitDB --> Analytics
    CommitDB --> Retro

    %% 5. Execution Cycle Loop
    Backlog -->|"Assign Stories to Sprint"| Sprints
    Sprints -->|"Start Sprint"| Kanban
    Kanban -->|"Complete Sprint"| Retro
    Retro -->|"Convert Action Items to Tasks"| Backlog

    %% Profile & Logout
    GlobalDash --> Profile["User Profile & Account (/profile)\nUpdate Info, Change Password, Sign Out"]
    Profile -->|"Sign Out (Clear Token)"| Landing

    class Landing public
    class SignUp,Login,AuthCheck,Profile auth
    class GlobalDash,CreateFirst,InviteTeam,ProjOverview,Backlog,Sprints,Kanban,Analytics,Settings,NoChange,CommitDB core
    class UploadInitDoc,DocsQA,Retro,AIAgent ai
    class DraftReview hitl
```

---

## Screen-by-Screen Route & Flow Breakdown

| Stage | Route | Primary Purpose & Key Actions |
| :--- | :--- | :--- |
| **1. Landing Website** | `/` | Public marketing entry point: value proposition, feature showcase (Agile + Agentic AI), workflow preview, and **Sign In / Get Started** CTAs. |
| **2. Authentication** | `/register`, `/login` | Form validation with **React Hook Form + Zod**. Authenticates against ASP.NET Core JWT endpoints and redirects to onboarding or dashboard. |
| **3. First-Time Onboarding** | `/onboarding` *(or modal)* | Guides new users to create their first project, optionally invite team members, and upload initial PRDs/specs for RAG indexing. |
| **4. Main Dashboard** | `/dashboard` | Central command center showing all accessible projects, assigned tasks, active sprints, high-level **Recharts** metrics, and **Pending AI Drafts** awaiting review. |
| **5. Project Overview** | `/projects/:id` | Project-level summary: sprint progress, burn-down/velocity snapshot, team workload, and AI-flagged project risks. |
| **6. Backlog & AI Studio** | `/projects/:id/backlog` | Manage Epics, User Stories, Acceptance Criteria, and Subtasks manually—or trigger **AI Story & Task Generation** into the Draft Review panel. |
| **7. Sprint Planning** | `/projects/:id/sprints` | Create sprints, set dates & team capacity, or invoke the **AI Sprint Planner** to suggest balanced backlog scope before starting the sprint. |
| **8. Kanban Board** | `/projects/:id/board` | Interactive sprint execution board (*To Do / In Progress / In Review / Done*) with task detail drawers, status updates, and blocker flags. |
| **9. Docs & RAG Q&A** | `/projects/:id/docs` | Upload project specifications (embedded via FastAPI into `pgvector`) and chat with an AI assistant that answers with grounded document citations. |
| **10. Analytics & Risks** | `/projects/:id/analytics` | Deep **Recharts** visualizations (Velocity, Burndown, Task Distribution) plus on-demand **AI Risk Analysis** with draft mitigation recommendations. |
| **11. Retrospectives** | `/projects/:id/retro` | Triggered at sprint close: generates an **AI Retrospective Draft** from completed vs. missed stories and bottlenecks; approved action items flow back to the backlog. |
| **12. Settings & Profile** | `/projects/:id/settings`, `/profile` | Manage team members, RBAC permissions, project metadata, personal user settings, and logout. |

---

### Continuous Agile + AI Feedback Loop
Notice the closed loop at the bottom of the flow:
1. **Plan** (*Backlog & AI Story/Task Drafts* $\rightarrow$ *Human Approval*)
2. **Commit** (*Sprint Planning & AI Capacity Recommendation* $\rightarrow$ *Human Approval*)
3. **Execute** (*Kanban Board & RAG Docs Q&A*)
4. **Analyze & Adapt** (*Recharts Analytics + AI Risk Radar* $\rightarrow$ *Sprint Close & AI Retrospective* $\rightarrow$ *Action Items fed back into Backlog*)

Let me know if you want to start **Milestone 1** (e.g., repository inspection/scaffolding, database schema design, or project initialization), and tell me which component or milestone to focus on first.
---


---

## 📌 Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Proposed Solution](#-proposed-solution)
- [Objectives](#-objectives)
- [Key Features](#-key-features)
- [AI Capabilities](#-ai-capabilities)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Workflow](#-project-workflow)
- [Core Modules](#-core-modules)
- [Database Design](#-database-design)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [AI Evaluation](#-ai-evaluation)
- [Security Considerations](#-security-considerations)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)

---

## 📖 Overview

Software development projects involve multiple activities, including requirement analysis, backlog creation, sprint planning, task assignment, progress monitoring, testing, and retrospective analysis.

These activities can become difficult to coordinate when requirements are unclear, project documentation is scattered, team members have different workloads, or tasks are delayed.

The **AI Product & Agile Development Manager** aims to simplify these activities through an intelligent, full-stack project management platform.

Users will be able to describe a software idea in natural language. The AI system will analyze the requirements and propose epics, user stories, acceptance criteria, development tasks, and sprint plans.

The platform will also provide a project knowledge assistant that retrieves information from project documents and an AI-driven risk analysis module that examines sprint progress and highlights potential delays.

The objective is to combine traditional Agile project management with Generative AI to create a more intelligent and context-aware software development workflow.

---

## ❗ Problem Statement

Traditional project management tools generally require users to create and organize most project information manually.

Common challenges include:

- Unclear or incomplete software requirements.
- Time-consuming user story and acceptance criteria creation.
- Difficulty estimating and organizing sprint work.
- Scattered project documentation and decisions.
- Limited visibility into potential sprint delays.
- Repetitive work involved in sprint reports and retrospectives.
- Difficulty identifying recurring blockers and improving team processes.

The proposed system addresses these challenges by combining structured Agile workflows, project analytics, LLM-powered assistance, RAG, and specialized AI agents.

---

## 💡 Proposed Solution

The platform will provide a centralized workspace where teams can manage software projects and receive AI assistance throughout the development lifecycle.

The system will:

1. Accept software requirements in natural language.
2. Analyze requirements and identify missing or ambiguous details.
3. Generate epics, user stories, and acceptance criteria.
4. Break stories into actionable development tasks.
5. Help teams organize product backlogs and sprints.
6. Retrieve relevant information from project documentation using RAG.
7. Analyze project progress and identify potential risks.
8. Generate sprint summaries and retrospective recommendations.
9. Allow users to review, edit, and approve AI-generated outputs.

AI-generated content will remain subject to user review before it becomes part of the team's approved project plan.

---

## 🎯 Objectives

- Build a full-stack Agile project management application.
- Integrate an LLM for natural-language requirement processing.
- Implement RAG for context-aware project knowledge retrieval.
- Develop specialized AI agents for requirements, sprint planning, risk analysis, and retrospectives.
- Store and retrieve project data using PostgreSQL and pgvector.
- Visualize tasks, sprint progress, and project metrics.
- Evaluate the quality and reliability of AI-generated results.
- Deploy the application for practical demonstration and testing.

---

## ✨ Key Features

### 1. Project and Team Management

- Create and manage software projects.
- Organize projects into workspaces.
- Manage team members and roles.
- Maintain project descriptions and documentation.
- Track project activity and progress.

### 2. AI Requirement Analyzer

Convert a natural-language project description into structured requirements.

**Example input:**

> Build a college lost-and-found portal where students can report lost items, publish found items, and search existing listings.

**Potential AI output:**

- Epics: Authentication, Lost Items, Found Items, Search.
- User stories for each major feature.
- Acceptance criteria for individual stories.
- Suggested development tasks.
- Clarifying questions for incomplete requirements.

### 3. Product Backlog Management

- Create and organize epics and user stories.
- Define acceptance criteria.
- Assign priorities.
- Estimate story points.
- Track dependencies.
- Edit and approve AI-generated items.

### 4. Sprint Planning

- Create and manage sprints.
- Select backlog items for a sprint.
- Record team capacity.
- Recommend sprint scope.
- Identify dependencies and overloaded plans.
- Track sprint goals and completion.

AI recommendations will be based on available project data and configurable planning rules.

### 5. Kanban Board

Track work using configurable task statuses, such as:

- To Do
- In Progress
- In Review
- Done

Team members will be able to view tasks, update statuses, and monitor progress.

### 6. AI Project Risk Analyzer

Analyze project metrics to identify potential delivery risks.

Possible indicators include:

- Overdue tasks.
- Incomplete high-priority work.
- Blocked tasks.
- Remaining work versus available time.
- Changes in sprint velocity.
- Repeated delays or unresolved dependencies.

The system will explain why a risk was flagged and suggest possible corrective actions.

Risk estimates will be treated as recommendations rather than guaranteed predictions.

### 7. Project Knowledge Assistant (RAG)

Allow users to upload and search project documentation.

Supported document types will depend on the implemented document-processing pipeline.

Potential capabilities include:

- Ask questions about project requirements.
- Retrieve architecture decisions.
- Summarize meeting notes.
- Search project specifications.
- Explain previous design decisions.
- Display supporting document references.

### 8. AI Sprint Retrospective

At the end of a sprint, generate a summary containing:

- Completed work.
- Incomplete tasks.
- Common blockers.
- Progress against sprint goals.
- Lessons learned.
- Suggested improvements for the next sprint.

### 9. Analytics Dashboard

Provide visualizations for:

- Sprint progress.
- Task completion.
- Backlog distribution.
- Team workload.
- Sprint velocity.
- Burndown charts.
- Project risks.

---

## 🧠 AI Capabilities

### Large Language Models (LLMs)

LLMs will be used to understand natural-language requirements and generate structured outputs such as user stories, acceptance criteria, task descriptions, summaries, and recommendations.

Structured outputs and validation rules will be used wherever possible to ensure that generated content can be processed safely by the application.

### Retrieval-Augmented Generation (RAG)

RAG will allow the AI to use relevant project documentation when answering questions.

**Planned workflow:**

1. Upload project documents.
2. Extract and clean their text.
3. Split text into manageable chunks.
4. Generate embeddings for the chunks.
5. Store embeddings and metadata in PostgreSQL with pgvector.
6. Retrieve relevant chunks when a user asks a question.
7. Supply the retrieved context to the LLM.
8. Return an answer with supporting source references.

### Multi-Agent AI

The system is planned to include specialized agents with clearly defined responsibilities.

| Agent | Responsibility |
|---|---|
| Requirements Agent | Analyze requirements and propose user stories and acceptance criteria |
| Sprint Planning Agent | Recommend sprint scope, priorities, and task allocation |
| Risk Analysis Agent | Analyze project metrics and explain possible delivery risks |
| Retrospective Agent | Summarize sprint outcomes and recommend improvements |

Agents may use approved tools and shared project context. Important changes to project data will require suitable validation and user authorization.

---

## 🏗️ System Architecture

The planned architecture separates the user interface, application backend, AI services, and persistent data storage.

```text
                    ┌─────────────────────────┐
                    │       React UI          │
                    │   TypeScript + Tailwind │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │    ASP.NET Core API     │
                    │ Authentication &        │
                    │ Project Management      │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Python / FastAPI      │
                    │    AI Orchestration     │
                    └────────────┬────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                  │
              ▼                  ▼                  ▼
       ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
       │ Requirements│    │ Sprint      │    │ Risk and    │
       │ Agent       │    │ Planning    │    │ Retrospective│
       │             │    │ Agent       │    │ Agents      │
       └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
              │                  │                  │
              └──────────────────┼──────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │     LLM + RAG Engine    │
                    │ Embeddings + Retrieval  │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │ PostgreSQL + pgvector   │
                    │ Projects, Tasks, Data,  │
                    │ Documents and Embeddings│
                    └─────────────────────────┘
```

This architecture is a design target and may evolve during implementation.

---

Here is the complete **Flow Architecture** for the **AI Product & Agile Development Manager** (*Agentic Generative AI-Based Intelligent Software Project Management System*), aligned strictly with your architecture rules, technology stack, and human-in-the-loop safety requirements.

---

## 1. High-Level System & Data Flow Architecture

This diagram illustrates the strict boundary between the **ASP.NET Core main backend** (business logic, auth, persistence) and the **Python FastAPI AI service** (orchestration, RAG, LLM execution).

```mermaid
flowchart TB
    %% Styling
    classDef frontend fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
    classDef dotnet fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#f8fafc
    classDef python fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc
    classDef db fill:#3f2e18,stroke:#f59e0b,stroke-width:2px,color:#f8fafc
    classDef ext fill:#3b0764,stroke:#c084fc,stroke-width:2px,color:#f8fafc

    subgraph Client["Presentation Layer (React + TypeScript + Vite)"]
        UI["shadcn/ui + Tailwind + Lucide Icons"]
        State["TanStack Query (Server State) + React Router"]
        Forms["React Hook Form + Zod Validation"]
        Charts["Recharts (Velocity, Burndown, Risk Analytics)"]
        DraftReview["AI Draft Review UI (Edit / Approve / Reject)"]
    end

    subgraph Backend["Main Application Backend (ASP.NET Core Web API)"]
        Gateway["API Controllers + JWT Auth + RBAC"]
        CoreServices["Application Services & DTO Mapping"]
        Validation["Fluent/DataAnnotation Validation & Error Middleware"]
        EF["Entity Framework Core (Migrations & Repositories)"]
        AIBridge["Typed HttpClient (AI Service Bridge + Draft Staging)"]
    end

    subgraph Data["Data & Vector Persistence (PostgreSQL)"]
        RelDB[("PostgreSQL Relational Schema\n(Users, Projects, Epics, Stories,\nTasks, Sprints, Kanban, AI Drafts)")]
        VecDB[("pgvector Extension\n(Document Chunks & Embeddings)")]
    end

    subgraph AIService["AI Microservice (Python + FastAPI + Pydantic)"]
        FastAPI["FastAPI Endpoints + Request/Response Schemas"]
        LangGraph["LangGraph Agent Orchestrator\n(Planner, Story Writer, Risk Analyst, Retro Agent)"]
        RAG["LangChain RAG Pipeline\n(Chunking, Retriever, Context Builder)"]
        Embedder["Embedding Model Client"]
    end

    subgraph External["External AI Provider"]
        LLM["LLM Provider API\n(Structured JSON / Tool Calling)"]
    end

    %% Connections
    Client <-->|"HTTPS / JSON + JWT Bearer"| Gateway
    Gateway --> Validation --> CoreServices
    CoreServices <-->|"Business Entities"| EF <--> RelDB
    CoreServices <-->|"AI Requests & Drafts"| AIBridge
    AIBridge <-->|"Internal HTTP/JSON + Service Key"| FastAPI

    FastAPI --> LangGraph
    FastAPI --> RAG
    RAG <-->|"Vector Similarity Search"| VecDB
    RAG --> Embedder
    LangGraph <-->|"Retrieved Project Context"| RAG
    LangGraph <-->|"Prompts + Structured Output"| LLM
    Embedder <-->|"Vector Generation"| LLM

    class UI,State,Forms,Charts,DraftReview frontend
    class Gateway,CoreServices,Validation,EF,AIBridge dotnet
    class FastAPI,LangGraph,RAG,Embedder python
    class RelDB,VecDB db
    class LLM ext
```

---

## 2. Core Functional Flow Diagram (Agile + RAG + Human-in-the-Loop AI)

The application operates across **three primary runtime flows**. Notice that **the React client never calls the Python AI service directly**, and **the AI service never mutates Agile production tables directly**.

```mermaid
flowchart LR
    User(["Product Manager / Developer"])

    %% Flow 1: Core Agile
    subgraph F1["Flow 1: Core Agile & Kanban Operations"]
        A1["Create/Update Project, Epic,\nStory, Task, Sprint"] --> A2["ASP.NET Core Controller\n(JWT + Role Check)"]
        A2 --> A3["Service Layer + EF Core"]
        A3 --> A4[("PostgreSQL\nAgile Tables")]
    end

    %% Flow 2: RAG Ingestion
    subgraph F2["Flow 2: Project Document Ingestion (RAG)"]
        B1["Upload PRD / Architecture / Spec"] --> B2["ASP.NET Core\nValidates & Stores Metadata"]
        B2 --> B3["FastAPI /ingest Endpoint"]
        B3 --> B4["LangChain Text Splitter\n+ Embedding Model"]
        B4 --> B5[("PostgreSQL + pgvector\n(Scoped by ProjectId)")]
    end

    %% Flow 3: Agentic AI + HITL
    subgraph F3["Flow 3: Agentic AI Generation (Human-in-the-Loop)"]
        C1["Request AI Action\n(Stories, Tasks, Sprint Plan,\nRisk Analysis, Q&A, Retro)"] --> C2["ASP.NET Core AIBridge\nAssembles Project Context"]
        C2 --> C3["FastAPI + LangGraph\nMulti-Step Agent Workflow"]
        C3 <-->|"Semantic Retrieval"| B5
        C3 -->|"Structured Draft JSON"| C4["ASP.NET Core Saves\nas Pending AI Draft"]
        C4 --> C5["React Draft Review Modal\n(User Reviews / Edits)"]
        C5 -->|"Reject"| C6["Mark Draft Rejected\n(No Board Changes)"]
        C5 -->|"Approve"| C7["Commit to Agile Tables\nvia EF Core Transaction"]
        C7 --> A4
    end

    User --> A1
    User --> B1
    User --> C1
```

---

## 3. Runtime Sequence Flow: AI Planning with Human Approval

This sequence shows how an AI feature (e.g., *Generate User Stories & Task Breakdowns* or *Sprint Recommendation*) preserves strict data consistency and human control:

```mermaid
sequenceDiagram
    autonumber
    actor U as User (React + TanStack Query)
    participant API as ASP.NET Core Web API
    participant DB as PostgreSQL (EF Core)
    participant AI as Python FastAPI + LangGraph
    participant VEC as pgvector (RAG Store)
    participant LLM as External LLM Provider

    U->>API: POST /api/projects/{id}/ai/generate-stories (JWT + Prompt/Epic)
    API->>API: Validate JWT, Project Access & Request DTO
    API->>DB: Fetch Project, Existing Epics & Sprint Velocity
    API->>AI: POST /ai/v1/agents/backlog-planner (Project Context + Goal)
    
    AI->>VEC: Query top-k document chunks (filtered by project_id)
    VEC-->>AI: Relevant PRD / Requirement snippets
    
    Note over AI,LLM: LangGraph Agent Nodes:<br/>1. Analyze Context -> 2. Draft Stories & AC<br/>-> 3. Validate Schema (Pydantic) -> 4. Estimate Tasks
    AI->>LLM: Execute structured agent steps
    LLM-->>AI: Strict JSON output (Stories, Acceptance Criteria, Tasks)
    
    AI-->>API: Return AIRecommendationResponse (Draft Payload)
    API->>DB: Save to AiSuggestions table (Status = PendingReview)
    API-->>U: 200 OK (Draft Suggestions + Source Citations)

    Note over U: User reviews, edits fields,<br/>or unchecks unwanted items in UI

    alt User Approves Draft
        U->>API: POST /api/ai-suggestions/{draftId}/approve (Edited Payload)
        API->>DB: Begin Transaction -> Insert Epics/Stories/Tasks + Mark Draft Approved
        DB-->>API: Committed
        API-->>U: 200 OK -> TanStack Query invalidates Backlog & Board caches
    else User Rejects Draft
        U->>API: POST /api/ai-suggestions/{draftId}/reject
        API->>DB: Mark Draft Rejected (Zero changes to Agile backlog)
        API-->>U: 200 OK
    end
```

---

## 4. LangGraph Agent Orchestration Flow (Inside Python FastAPI)

Inside the Python AI microservice, requests are routed to specialized, stateful LangGraph workflows validated by Pydantic contracts:

```mermaid
flowchart TD
    Req["FastAPI Router\n(Pydantic Input Validation)"] --> Router{"AI Capability Router"}

    Router -->|"Requirements & Stories"| BA["Backlog Architect Graph\n(Extract Reqs -> Draft Stories -> Add Acceptance Criteria)"]
    Router -->|"Task Breakdown"| TB["Task Decomposer Graph\n(Analyze Story -> Subtasks -> Complexity/Points)"]
    Router -->|"Sprint Planning"| SP["Sprint Planner Graph\n(Check Velocity & Capacity -> Recommend Backlog -> Flag Dependencies)"]
    Router -->|"Risk & Analytics"| RA["Risk Analyst Graph\n(Inspect Blockers & Stale Tasks -> Score Risks -> Mitigation Draft)"]
    Router -->|"Project Q&A"| QA["RAG Q&A Graph\n(Query Rewrite -> pgvector Retrieval -> Grounded Answer + Citations)"]
    Router -->|"Sprint Retro"| SR["Retrospective Graph\n(Planned vs Completed -> Bottlenecks -> Action Items Draft)"]

    BA & TB & SP & RA & QA & SR --> Guard["Pydantic Output Guardrail\n(Ensure Strict JSON Schema & Draft Flag)"]
    Guard --> Resp["Return Typed Draft JSON to ASP.NET Core"]
```

---

## 5. Key Architectural Boundaries & Design Guarantees

| Layer | Responsibility | Strict Boundary Rule |
| :--- | :--- | :--- |
| **React Frontend** | UI, Kanban drag-and-drop, Recharts dashboards, React Hook Form + Zod validation, AI Draft Review UI | Communicates **only** with ASP.NET Core Web API via TanStack Query. |
| **ASP.NET Core Web API** | Auth (JWT), RBAC, Projects/Epics/Stories/Tasks/Sprints CRUD, Analytics aggregation, AI Draft staging & approval transactions | Owns all business rules, authorization, and PostgreSQL schema migrations via EF Core. |
| **Python FastAPI Service** | Document chunking/embeddings, LangChain RAG retrieval, LangGraph multi-step agents, LLM API calls | Stateless AI compute service; **never** issues JWTs or writes directly to core Agile tables. |
| **PostgreSQL + pgvector** | Single database engine hosting relational Agile tables (EF Core) and vector embeddings (`pgvector` scoped by `project_id`) | Ensures transactional consistency for approved AI drafts and project-isolated RAG retrieval. |

If you would like to begin **Milestone 1** (or inspect/scaffold the repository), let me know what milestone you want to work on first and I will follow the pre-implementation inspection workflow before writing any code.

---

## 🔄 Project Workflow

```text
Project Idea
     │
     ▼
Requirement Analysis
     │
     ▼
AI-Generated Epics and User Stories
     │
     ▼
Acceptance Criteria and Tasks
     │
     ▼
User Review and Approval
     │
     ▼
Product Backlog
     │
     ▼
Sprint Planning
     │
     ▼
Development and Task Tracking
     │
     ▼
Progress and Risk Analysis
     │
     ▼
Sprint Review and Retrospective
     │
     ▼
Improved Next Sprint
```

The RAG-based project knowledge assistant will be available to retrieve relevant documentation throughout this workflow.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | User interface |
| Language | TypeScript | Type-safe frontend development |
| Styling | Tailwind CSS | Responsive interface design |
| Backend | ASP.NET Core Web API | Business logic and application APIs |
| AI service | Python + FastAPI | LLM integration, RAG and agent workflows |
| Language model | Selected LLM provider | Text understanding and generation |
| Embeddings | Selected embedding model | Semantic document retrieval |
| Database | PostgreSQL | Persistent application data |
| Vector search | pgvector | Embedding storage and similarity search |
| Authentication | JWT / OAuth | Identity and access control |
| Version control | Git + GitHub | Source control and collaboration |
| Deployment | Vercel + Render or equivalent | Application hosting |

Specific libraries and model providers will be selected during implementation.

## 🧩 Core Modules

| Module | Main responsibility |
|---|---|
| Authentication | Manage login, registration, and access |
| Workspace Management | Organize teams and projects |
| Requirements Management | Store and refine requirements |
| AI Requirement Analyzer | Generate structured requirements |
| Backlog Management | Manage epics and user stories |
| Sprint Management | Organize and track sprint work |
| Task Management | Assign and update tasks |
| RAG Knowledge Assistant | Search project documents |
| AI Risk Analyzer | Explain potential delivery risks |
| Retrospective Assistant | Summarize outcomes and suggest improvements |
| Analytics Dashboard | Visualize project metrics |

---

## 🗄️ Database Design

The database schema will be refined as the application develops.

Planned entities include:

- `Users` — user accounts and profile information.
- `Workspaces` — team workspaces.
- `WorkspaceMembers` — membership and roles.
- `Projects` — project details and settings.
- `Requirements` — project requirements.
- `Epics` — major feature groups.
- `UserStories` — user needs and acceptance criteria.
- `Tasks` — actionable development work.
- `Sprints` — sprint dates and goals.
- `SprintTasks` — tasks included in each sprint.
- `ProjectDocuments` — uploaded document metadata.
- `DocumentChunks` — extracted text and associated embeddings.
- `Conversations` — AI conversation sessions.
- `Messages` — conversation messages.
- `RiskAssessments` — risk analysis results.
- `SprintRetrospectives` — retrospective summaries and actions.
- `AuditLogs` — selected security-sensitive and administrative actions.

PostgreSQL will store structured application data. pgvector will support semantic retrieval over document embeddings.

---

## 📁 Project Structure

The following is a proposed repository structure. It will be updated as the actual implementation evolves.

```text
ai-product-agile-manager/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Data/
│   ├── DTOs/
│   ├── Middleware/
│   └── Backend.csproj
│
├── ai-service/
│   ├── app/
│   │   ├── api/
│   │   ├── agents/
│   │   ├── rag/
│   │   ├── llm/
│   │   ├── services/
│   │   └── schemas/
│   ├── tests/
│   ├── requirements.txt
│   └── README.md
│
├── docs/
│   ├── architecture/
│   ├── requirements/
│   └── design/
│
├── .gitignore
├── .env.example
└── README.md
```

---

## ⚙️ Installation and Setup

> **Note:** The application is under development. The commands below are a planned setup workflow and may need adjustments to match the actual repository structure.

### Prerequisites

Install the following:

- Git
- Node.js and npm
- .NET SDK compatible with the backend project
- Python
- PostgreSQL
- A configured LLM API key or supported local model

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ai-product-agile-manager
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with your repository URL.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Start the .NET Backend

Open a terminal in the backend directory.

```bash
cd backend
dotnet restore
dotnet run
```

Configure the database connection and authentication settings before running the application.

### 4. Start the Python AI Service

```bash
cd ai-service

python -m venv .venv
```

Activate the environment.

**Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install dependencies and run the service when its FastAPI entry point has been implemented.

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The import path above assumes the application entry point is `app/main.py`; update it if the actual structure differs.

---

## 🔐 Environment Variables

Use environment variables or a secure secrets manager for sensitive configuration.

Example `.env.example`:

```dotenv
# Database
DATABASE_URL=

# LLM provider
LLM_API_KEY=
LLM_MODEL=

# Embeddings
EMBEDDING_MODEL=

# AI service
AI_SERVICE_URL=http://localhost:8000

# Backend
ASPNETCORE_ENVIRONMENT=Development
JWT_SECRET=

# Frontend
VITE_API_BASE_URL=
```

The exact variable names will depend on the implementation.

**Security rules:**

- Never commit real API keys, passwords, JWT secrets, or database credentials.
- Keep local `.env` files out of version control.
- Use separate secrets for development and production.
- Rotate credentials immediately if they are exposed.
- Validate and authorize requests on the backend.

---

## 🔌 API Overview

The following endpoints are examples of the planned API design, not a claim that these routes are already implemented.

| Method | Example endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/projects` | List accessible projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/{id}/tasks` | Retrieve project tasks |
| POST | `/api/requirements/analyze` | Analyze project requirements |
| POST | `/api/ai/user-stories` | Generate user stories |
| POST | `/api/ai/sprint-plan` | Generate sprint recommendations |
| POST | `/api/documents/upload` | Upload project documents |
| POST | `/api/ai/chat` | Ask a project knowledge question |
| POST | `/api/ai/risk-analysis` | Analyze sprint risk |
| POST | `/api/ai/retrospective` | Generate a retrospective draft |

The backend will validate inputs, enforce access permissions, and persist approved changes.

---

## 📊 AI Evaluation

The project will include evaluation beyond simply checking whether an LLM returns a response.

### Requirement Generation

Evaluate generated requirements for:

- Relevance to the original request.
- Completeness.
- Clarity.
- Acceptance criteria quality.
- Structural validity.

### RAG Evaluation

Measure:

- Retrieval relevance.
- Context precision and recall where suitable.
- Answer faithfulness to retrieved sources.
- Citation correctness.
- Answer completeness.

### Agent Evaluation

Measure:

- Task completion rate.
- Tool-selection accuracy.
- Structured output validity.
- Failure and recovery rates.
- Human approval or correction rate.

### Risk Analysis

Compare risk alerts with observed project outcomes where sufficient historical data is available.

Risk predictions will be evaluated against a defined baseline rather than assuming the AI can accurately predict every delay.

---

## 🔒 Security Considerations

Security will be considered throughout development.

- Enforce authentication and project-level authorization.
- Use role-based permissions where appropriate.
- Validate user input and uploaded files.
- Apply file-size and file-type restrictions.
- Protect secrets and API credentials.
- Rate-limit expensive AI endpoints.
- Treat retrieved documents as untrusted data.
- Protect against prompt injection and unauthorized tool execution.
- Require user confirmation for consequential project changes.
- Avoid sending unnecessary confidential project information to external model providers.

---

## 🚀 Future Enhancements

Possible extensions include:

- GitHub repository and pull request integration.
- Automatic generation of test cases from acceptance criteria.
- AI-assisted code review.
- Jira-style import/export.
- Notifications for overdue or blocked tasks.
- Team workload recommendations.
- Advanced sprint analytics.
- Multiple LLM provider support.
- Improved retrieval using hybrid search and reranking.
- Configurable AI agents and approval workflows.
- Exportable project reports.
- Multi-tenant support for multiple organizations.

These are potential extensions, not necessarily part of the initial release.

---

## 🤝 Contributing

Contributions, suggestions, bug reports, and feature requests are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run relevant tests.
5. Submit a pull request with a clear description.

Please avoid committing credentials, private documents, or other sensitive information.

---

## 📄 License

A license has not yet been selected. Choose an appropriate open-source license before publishing the project for reuse.

---

## 👨‍💻 Project Information

**Project:** AI Product & Agile Development Manager  
**Academic Title:** Agentic Generative AI-Based Intelligent Software Project Management System  
**Domain:** Generative AI, Agentic AI, Agile & Software Engineering  
**Technology Focus:** React, ASP.NET Core, Python, FastAPI, LLMs, RAG, AI Agents, PostgreSQL and pgvector

---

### ⭐ Project Vision

To build an intelligent software project management platform that helps teams turn ideas into structured requirements, plan development work, understand project knowledge, identify risks, and continuously improve their Agile workflow using Generative AI.




