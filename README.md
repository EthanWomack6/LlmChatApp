# LlmChatApp

A local-first AI chat application built with C#, ASP.NET Core, and SQLite, featuring persistent conversations, local LLM inference, and an extensible backend architecture.

## Project Overview

LlmChatApp is an independently developed personal project focused on backend engineering, database integration, and AI application architecture.

The application provides a web-based interface for interacting with locally hosted language models while maintaining persistent conversation history. Its architecture separates HTTP endpoints, application logic, database operations, and external inference services to support maintainability and future expansion.

The long-term objective is to develop a customizable AI workspace supporting specialized agents, persistent knowledge, and automated workflows.

## Current Features

- Local LLM inference through LM Studio.
- Dynamic model discovery and selection.
- Persistent conversation and message storage.
- Context-aware responses using conversation history.
- REST API for conversation and message management.
- Asynchronous HTTP and database operations.
- Parameterized SQL queries using Dapper.
- Dependency injection and service-based backend architecture.
- Interactive web dashboard with conversation navigation and model selection.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | C#, ASP.NET Core (.NET 10) |
| API Architecture | ASP.NET Core Minimal APIs |
| Frontend | HTML, CSS, JavaScript |
| Database | SQLite |
| Data Access | Dapper |
| AI Inference | LM Studio |
| External API Integration | HttpClient, OpenAI-compatible API |
| Communication | HTTP, REST, JSON |
| Version Control | Git, GitHub |

## System Architecture

The application follows a layered architecture that separates presentation, application logic, data access, and external service integration.

```text
                  Web Dashboard
                        |
                    REST API
                        |
                   ChatService
                   /         \
                  /           \
          Repositories      ApiService
               |                |
         DatabaseService    HttpClient
               |                |
            SQLite          LM Studio
```

### API Layer

ASP.NET Core Minimal APIs expose endpoints for conversation management, message retrieval, model discovery, and chat completion.

Request and response DTOs define the data exchanged between the frontend, backend services, and external inference API.

### Service Layer

The service layer handles application logic and external API communication.

- **ChatService:** Coordinates message persistence, conversation history retrieval, LLM inference, and response storage.
- **ApiService:** Handles communication with LM Studio through an injected HttpClient, including model discovery and chat completion requests.
- **DatabaseService:** Manages database configuration and provides SQLite connections to the repository layer.

Services and repositories are registered through ASP.NET Core's dependency injection container.

### Repository Layer

Database operations are separated from application logic through dedicated repositories.

- **ConversationRepository:** Handles conversation creation, retrieval, updates, and deletion.
- **MessageRepository:** Handles message persistence and ordered conversation history retrieval.

Dapper provides lightweight object mapping and parameterized SQL execution without requiring a full object-relational mapping framework.

## Database Design

SQLite provides persistent local storage through two primary relational tables.

### Conversations

Stores conversation metadata, including:

- Unique conversation identifier.
- Conversation title and description.
- Associated model identifier.
- Creation and modification timestamps.

### Messages

Stores individual messages, including:

- Unique message identifier.
- Associated conversation identifier.
- Message role (`user`, `assistant`, or `system`).
- Message content.
- Creation timestamp.

Messages are associated with conversations through a foreign key relationship. Cascading deletion removes associated messages when a conversation is deleted.

Conversation history remains available across application restarts.

## Message Processing Pipeline

When a user submits a message:

1. The frontend sends a request containing the conversation identifier, selected model, and message content.
2. The API forwards the request to ChatService.
3. The user message is persisted in SQLite.
4. Existing conversation history is retrieved in chronological order.
5. Stored messages are converted into the format expected by the inference API.
6. ApiService submits the completion request to LM Studio.
7. The generated response is extracted and persisted in the database.
8. The response is returned to the frontend.

This approach allows conversation context to be reconstructed from persistent storage rather than relying on temporary application state.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/models` | Retrieve available LLM models |
| GET | `/api/conversations` | Retrieve all conversations |
| GET | `/api/conversations/{id}` | Retrieve a specific conversation |
| POST | `/api/conversations` | Create a conversation |
| PUT | `/api/conversations/{id}` | Update conversation metadata |
| DELETE | `/api/conversations/{id}` | Delete a conversation |
| GET | `/api/conversations/{id}/messages` | Retrieve conversation history |
| POST | `/api/chat/messages` | Process a message and persist the response |
| POST | `/api/chat/completions` | Submit a direct LLM completion request |

## Engineering Practices

The project emphasizes:

- **Separation of concerns:** HTTP routing, application logic, data access, and inference communication are maintained independently.
- **Dependency injection:** Services and repositories receive their dependencies through constructor injection.
- **Asynchronous programming:** Network and database operations use asynchronous methods.
- **Parameterized queries:** SQL parameters are used instead of concatenating user input into queries.
- **Resource management:** Database connections are created and disposed of within repository operations.
- **Configuration management:** Database connection strings and inference endpoints are managed through application configuration.
- **Version control hygiene:** Local databases, development-specific configuration, and generated build artifacts are excluded from source control.

## Planned Features

Future development will focus on expanding the application into a modular personal AI workspace.

- Streaming LLM responses.
- Support for multiple local and remote LLM providers.
- Improved error handling, logging, and concurrent request management.
- Conversation search and context management.
- Retrieval-augmented generation (RAG) and persistent long-term memory.
- Background task scheduling and automated research.
- Specialized personal assistant and coding assistant agents.
- Multi-agent orchestration and extensible tool integration.
- Project-based workspaces with user-controlled filesystem access and approval workflows.

## Development Contributions and AI Disclosure

The backend architecture, REST API, service layer, database schema, repositories, and LLM integration were designed and implemented by me as part of an independent effort to develop practical experience with C# and ASP.NET Core.

AI assistance was used throughout development as a learning resource for technical explanations, implementation guidance, code review, and debugging.

The frontend was developed using a combination of manual design and AI-assisted implementation. I established the initial HTML layout, interface structure, and design requirements before using ChatGPT to expand and implement the intended interface. Backend integration, functional testing, and subsequent adjustments were directed by me.

The primary technical focus of this project is backend engineering, software architecture, and AI service integration rather than frontend development.

## Project Status

**Active Development | Version 0.1**

The core chat application is functional, supporting local AI inference, model selection, persistent conversations, database-backed message history, and an interactive web interface.

Development is ongoing, with the next phase focused on streaming responses, backend reliability, and modular inference provider integration.
