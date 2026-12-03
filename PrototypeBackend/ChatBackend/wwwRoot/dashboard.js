
// Serve these files from ASP.NET Core's wwwroot
// to use the same origin.

const API = '/api';
const $ = id => document.getElementById(id);

let conversations = [];
let active = null;
let busy = false;
let models = [];

const cache = new Map();

// ==============================
// API
// ==============================

async function api(path, method = 'GET', body) {
    const response = await fetch(API + path, {
        method,
        ...(body === undefined ? {} : {
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })
    });

    if (!response.ok) {
        throw new Error(
            `${response.status}: ${(await response.text()).slice(0, 250)}`
        );
    }

    if (response.status === 204) return null;

    return response.json();
}

// ==============================
// UI State
// ==============================

function status(message = '', error = false) {
    $('status').textContent = message;
    $('status').classList.toggle('error', error);
}

function setBusy(value) {
    busy = value;

    $('sendButton').disabled = value;
    $('newChat').disabled = value;
    $('model').disabled = value || active !== null;
    $('renameChat').disabled = value || active === null;

    renderSidebar();
}

function resetChat() {
    active = null;

    $('chatTitle').textContent = 'New conversation';
    $('model').disabled = busy;
    $('renameChat').disabled = true;
    $('message').value = '';

    renderMessages();
    renderSidebar();
    status();
}

// ==============================
// Rendering
// ==============================

function renderSidebar() {
    $('chatList').replaceChildren();

    for (const c of conversations) {
        const row = document.createElement('div');
        row.className = 'chat-list-row';

        // Conversation selector
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'chat-select-button';
        button.textContent = c.title;
        button.title = c.title;
        button.classList.toggle('active', active?.id === c.id);
        button.disabled = busy;

        button.addEventListener('click', () => openChat(c));

        // Delete button
        const deleteButton = document.createElement('button');

        deleteButton.type = 'button';
        deleteButton.className = 'chat-delete-button';
        deleteButton.textContent = '×';
        deleteButton.title = 'Delete conversation';
        deleteButton.setAttribute('aria-label', `Delete ${c.title}`);
        deleteButton.disabled = busy;

        deleteButton.addEventListener('click', () => deleteChat(c));

        row.append(button, deleteButton);

        $('chatList').append(row);
    }
}

function renderMessages(messages = []) {
    const window = $('messageWindow');

    window.replaceChildren();

    if (!messages.length) {
        const empty = document.createElement('div');
        empty.className = 'empty';

        const title = document.createElement('strong');
        title.textContent = 'What shall we work on?';

        empty.append(
            title,
            'Start a conversation with your local model.'
        );

        window.append(empty);
    }

    for (const m of messages) {
        const role = m.chatRole ?? m.role;

        if (role === 'system') continue;

        const row = document.createElement('article');

        row.className =
            'message ' + (role === 'user' ? 'user' : 'assistant');

        const label = document.createElement('div');
        label.className = 'role';
        label.textContent = role === 'user' ? 'You' : 'Assistant';

        const content = document.createElement('div');
        content.textContent = m.content;

        row.append(label, content);
        window.append(row);
    }

    window.scrollTop = window.scrollHeight;
}

// ==============================
// Conversation Management
// ==============================

async function refreshConversations() {
    const result = await api('/conversations');

    if (!Array.isArray(result.response)) {
        throw new Error('Unexpected conversation response format.');
    }

    conversations = result.response;

    renderSidebar();
}

async function openChat(c) {
    if (busy) return;

    active = c;

    $('chatTitle').textContent = c.title;

    if (
        !models.includes(c.modelId) &&
        !Array.from($('model').options).some(
            o => o.value === c.modelId
        )
    ) {
        $('model').add(new Option(c.modelId, c.modelId));
    }

    $('model').value = c.modelId;

    setBusy(true);
    status('Loading conversation…');

    renderMessages(cache.get(c.id) ?? []);

    try {
        const result = await api(
            `/conversations/${c.id}/messages`
        );

        const messages = result.response;

        if (!Array.isArray(messages)) {
            throw new Error('Unexpected message response format.');
        }

        cache.set(c.id, messages);

        renderMessages(messages);
        status();

    } catch (error) {
        status(
            'Could not load saved history. ' + error.message,
            true
        );

    } finally {
        setBusy(false);
    }
}

function newChat() {
    if (busy) return;

    resetChat();

    $('message').focus();
}

// ==============================
// Rename Conversation
// ==============================

async function renameChat() {
    if (busy || !active) return;

    const input = prompt(
        'Rename conversation:',
        active.title
    );

    if (input === null) return;

    const title = input.trim();

    if (!title) {
        status('Conversation title cannot be empty.', true);
        return;
    }

    if (title === active.title) return;

    const id = active.id;

    setBusy(true);
    status('Renaming conversation…');

    try {
        await api(`/conversations/${id}`, 'PATCH', {
            title
        });

        // Update the active conversation.
        active.title = title;

        // Update the corresponding sidebar entry.
        conversations = conversations.map(c =>
            c.id === id ? { ...c, title } : c
        );

        $('chatTitle').textContent = title;

        status();

    } catch (error) {
        status(
            'Could not rename conversation. ' + error.message,
            true
        );

    } finally {
        setBusy(false);
    }
}

// ==============================
// Delete Conversation
// ==============================

async function deleteChat(c) {
    if (busy) return;

    const confirmed = confirm(
        `Delete "${c.title}" permanently?\n\n` +
        'This will also delete all messages in this conversation.'
    );

    if (!confirmed) return;

    setBusy(true);
    status('Deleting conversation…');

    try {
        await api(`/conversations/${c.id}`, 'DELETE');

        // Remove cached messages.
        cache.delete(c.id);

        // Remove the conversation from the sidebar.
        conversations = conversations.filter(
            conversation => conversation.id !== c.id
        );

        // Reset the chat window if the active chat was deleted.
        if (active?.id === c.id) {
            resetChat();
        }

        status();

    } catch (error) {
        status(
            'Could not delete conversation. ' + error.message,
            true
        );

    } finally {
        setBusy(false);
    }
}

// ==============================
// Event Listeners
// ==============================

$('newChat').addEventListener('click', newChat);

$('renameChat').addEventListener('click', renameChat);

$('message').addEventListener('keydown', event => {
    if (
        event.key === 'Enter' &&
        !event.shiftKey &&
        !event.isComposing
    ) {
        event.preventDefault();

        if (!busy) {
            $('chatForm').requestSubmit();
        }
    }
});

// ==============================
// Message Submission
// ==============================

$('chatForm').addEventListener('submit', async event => {
    event.preventDefault();

    const content = $('message').value.trim();
    const model = $('model').value;

    if (busy || !content) return;

    if (!model) {
        status('Select an available model first.', true);
        return;
    }

    setBusy(true);

    let submitted = false;

    try {
        // Create a conversation if one is not selected.
        if (!active) {
            const title = content.slice(0, 48);

            const result = await api('/conversations', 'POST', {
                title,
                modelId: model,
                description: null
            });

            const id = result.response;

            if (id == null) {
                throw new Error(
                    'Conversation creation did not return an ID.'
                );
            }

            active = {
                id,
                title,
                modelId: model
            };

            conversations.unshift(active);
            cache.set(id, []);

            $('chatTitle').textContent = title;

            renderSidebar();
        }

        const history = cache.get(active.id) ?? [];

        $('message').value = '';

        renderMessages([
            ...history,
            {
                chatRole: 'user',
                content
            }
        ]);

        status('Waiting for the model…');

        submitted = true;

        const result = await api('/chat/messages', 'POST', {
            conversationId: active.id,
            model: active.modelId,
            content
        });

        const response = result.response;

        if (typeof response.content !== 'string') {
            throw new Error('Unexpected chat response format.');
        }

        const updated = [
            ...history,
            {
                chatRole: 'user',
                content
            },
            {
                chatRole: 'assistant',
                content: response.content
            }
        ];

        cache.set(active.id, updated);

        renderMessages(updated);
        status();

    } catch (error) {
        if (!submitted) {
            $('message').value = content;
        }

        status(
            error.message +
            (submitted
                ? ' The user message may already be saved. Reopen the conversation before retrying.'
                : ''),
            true
        );

    } finally {
        setBusy(false);
        $('message').focus();
    }
});

// ==============================
// Initialization
// ==============================

async function initialize() {
    setBusy(true);
    renderMessages();

    try {
        const result = await api('/models');

        const raw = Array.isArray(result)
            ? result
            : result.models ?? result.response?.data ?? result.data;

        if (!Array.isArray(raw)) {
            throw new Error('Unexpected model response format.');
        }

        models = raw
            .map(m => typeof m === 'string' ? m : m.id)
            .filter(m => m && !m.toLowerCase().includes('embedding'));

        $('model').replaceChildren(
            ...models.map(m => new Option(m, m))
        );

        $('connection').textContent = 'Backend connected';

    } catch (error) {
        $('connection').textContent = 'Model discovery failed';
        status(error.message, true);
    }

    try {
        await refreshConversations();

    } catch (error) {
        status(error.message, true);

    } finally {
        setBusy(false);
    }
}

initialize();
