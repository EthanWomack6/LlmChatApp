# LlmChatApp

A modular, locally hosted AI workspace designed to provide persistent conversations, personalized assistance, and agent-driven automation through a customizable interface.

## Project Overview

LlmChatApp is a personal project focused on developing an extensible AI application that can accommodate different models, tools, and workflows. The long-term goal is to create an agent sandbox and personal assistant that can be customized to meet individual user needs.

Rather than relying on a single AI model for every task, the application will eventually support multiple specialized agents managed through a central orchestration system.

## Current Features

- Interactive web-based chat interface.
- Local LLM integration through LM Studio.
- Dynamic model discovery and selection.
- Persistent conversations and message history.
- Context-aware responses using stored conversation history.
- SQLite database integration using Dapper.
- Modular backend architecture with dependency injection.
- REST API for conversation and message management.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | C#, ASP.NET Core |
| Frontend | HTML, CSS, JavaScript |
| Database | SQLite |
| Data Access | Dapper |
| AI Inference | LM Studio |
| Communication | REST API, JSON |

## Planned Features

### Multi-Agent Architecture

Develop an orchestration system that selects specialized AI agents based on the user's current workspace and task.

Initially, the system will focus on two primary agents:

- Personal Assistant
- Coding Assistant

Additional specialized agents may be introduced as the application expands.

### Long-Term Memory and Context Management

- Implement retrieval-augmented generation (RAG) using a vector database.
- Allow agents to store and retrieve relevant project information.
- Reduce unnecessary context consumption by retrieving information when needed.
- Support persistent knowledge across conversations and workspaces.

### Task Automation

- Schedule recurring and one-time tasks.
- Allow agents to perform automated research and generate reports.
- Provide configurable task frequencies and execution schedules.
- Deliver notifications and reminders for completed tasks and upcoming events.

## Application Design

### Main Dashboard

The dashboard will serve as the primary entry point into the application.

Planned functionality includes:

- A default personal assistant interface.
- Navigation between specialized agent workspaces.
- A feed containing daily reports, notifications, and scheduled task results.
- Dedicated configuration interfaces for individual AI models.
- Optional authentication and multi-user support.

## Agent Workspaces

### Personal Assistant

The personal assistant will serve as the default agent and primary interface for everyday interactions.

#### Conversation Management

- Persistent chat history.
- Search functionality across previous conversations.
- Customizable conversation topics and project categories.
- Image and file uploads, depending on model capabilities.
- Dedicated storage and browsing interfaces for generated and uploaded files.

#### Project Boards

A modular sidebar containing customizable boards for different activities, such as:

- Recipes and meal planning.
- Brainstorming and idea organization.
- Personal projects.
- Time-sensitive notifications.
- Research and reference materials.

#### Scheduling and Automation

- Calendar integration and appointment reminders.
- Recurring and one-time task scheduling.
- A dedicated task management dashboard.
- Automated web searches and research.
- Scheduled reports, such as daily trading card price updates.
- Configurable notification preferences.

#### Accessibility and Extensibility

- Support lightweight models capable of running on personal hardware.
- Support remote access from mobile devices.
- Allow integration with more powerful inference servers when necessary.
- Provide an extensible tool system that allows additional functionality to be developed and integrated over time.

### Coding Assistant

The coding assistant will provide a dedicated workspace for software development, scripting, technical research, and troubleshooting.

#### Project Management

- Project-oriented workspaces rather than exclusively conversation-based interfaces.
- Temporary sessions for small scripts and isolated programming tasks.
- Persistent project context and implementation history.
- Automatically generated documentation, README files, and implementation summaries.

#### Agent-Assisted Development

- Generate and modify code within authorized project directories.
- Request user approval before performing significant operations.
- Provide implementation summaries for user review.
- Assist with boilerplate generation and specialized programming tasks.
- Develop additional tools and functionality for the personal assistant workspace.

#### Technical Research

- Search the internet for relevant technical information.
- Retrieve and store documentation for programming languages, frameworks, libraries, and other technologies.
- Maintain project-specific technical knowledge for future reference.

#### Server Management and Troubleshooting

- Integrate tools for inspecting Minecraft server configurations and logs.
- Assist with mod compatibility issues and crash diagnosis.
- Analyze server-side problems and propose corrective actions.
- Eventually support authorized modifications to server configurations and files.

GitHub repository management and version control operations will remain primarily under manual user control.

## Development Roadmap

### Phase 1: Core Chat Application

- [x] ASP.NET Core backend
- [x] Local LLM integration
- [x] Dynamic model discovery
- [x] SQLite database integration
- [x] Conversation management
- [x] Persistent message history
- [x] Context-aware conversations
- [x] Functional web interface

### Phase 2: Backend Expansion

- [ ] Streaming LLM responses
- [ ] Modular LLM provider integration
- [ ] Improved error handling and logging
- [ ] Concurrent request management
- [ ] Conversation context management
- [ ] Conversation search

### Phase 3: Personal Assistant

- [ ] Customizable project boards
- [ ] File and image management
- [ ] Calendar integration
- [ ] Background task scheduling
- [ ] Web search integration
- [ ] Automated reports and notifications

### Phase 4: Memory and Agent Architecture

- [ ] Vector database integration
- [ ] Retrieval-augmented generation
- [ ] Persistent long-term memory
- [ ] Agent tool integration
- [ ] Multi-agent orchestration
- [ ] Specialized model configuration

### Phase 5: Coding Assistant

- [ ] Project-based workspaces
- [ ] Authorized filesystem access
- [ ] Code generation and modification tools
- [ ] User approval workflows
- [ ] Automated project documentation
- [ ] Technical documentation retrieval
- [ ] Minecraft server management tools

## Project Status

**Active development — Version 0.1**

The initial chat application is functional, including local AI inference, persistent conversations, database-backed message history, and an interactive web interface.

Future development will focus on expanding the backend architecture, introducing specialized agents, and transforming the application into a comprehensive personal AI workspace.

## Development Philosophy

The project emphasizes:

- Modularity and extensibility.
- Separation of concerns.
- Local-first AI inference.
- User control over agent behavior and permissions.
- Persistent, accessible information.
- Customizable interfaces and workflows.

LlmChatApp serves both as a practical personal application and as an ongoing exploration of backend engineering, software architecture, and agent-based AI systems.