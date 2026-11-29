CREATE TABLE IF NOT EXISTS Conversations (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Title TEXT NOT NULL,
    ModelId TEXT NOT NULL,
    CreatedAt TEXT NOT NULL,
    UpdatedAt TEXT NOT NULL,

    Description TEXT
);


CREATE TABLE IF NOT EXISTS Messages (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ConversationId INTEGER NOT NULL, 
    ChatRole TEXT NOT NULL
        CHECK (ChatRole IN ('user', 'assistant', 'system')),
    Content TEXT NOT NULL,
    CreatedAt TEXT NOT NULL,

    FOREIGN KEY (ConversationId) REFERENCES Conversations(Id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation
ON Messages (ConversationId);
