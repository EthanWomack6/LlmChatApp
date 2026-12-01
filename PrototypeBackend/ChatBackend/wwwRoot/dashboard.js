// Serve these files from ASP.NET Core's wwwroot to use the same origin.
const API = '/api';
const $ = id => document.getElementById(id);
let conversations = [], active = null, busy = false;
const cache = new Map();
let models = [];
async function api(path, method = 'GET', body) {
    const response = await fetch(API + path, {
        method, ...(body === undefined ? {} : {
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        })
    });
    if (!response.ok) throw new Error(`${response.status}: ${(await response.text()).slice(0, 250)}`);
    if (response.status === 204) return null;
    return response.json();
}
function status(message = '', error = false) {
    $('status').textContent = message;
    $('status').classList.toggle('error', error);
}
function setBusy(value) {
    busy = value;
    $('sendButton').disabled = value;
    $('newChat').disabled = value;
    $('model').disabled = value || active !== null;
    renderSidebar();
}
function renderSidebar() {
    $('chatList').replaceChildren();
    for (const c of conversations) {
        const button = document.createElement('button');
        button.textContent = c.title;
        button.classList.toggle('active', active?.id === c.id);
        button.disabled = busy;
        button.addEventListener('click', () => openChat(c));
        $('chatList').append(button);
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
        empty.append(title, 'Start a conversation with your local model.');
        window.append(empty);
    }
    for (const m of messages) {
        const role = m.chatRole ?? m.role;
        if (role === 'system') continue;
        const row = document.createElement('article');
        row.className = 'message ' + (role === 'user' ? 'user' : 'assistant');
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
async function refreshConversations() {
    const result = await api('/conversations');
    conversations = result.response;
    if (!Array.isArray(conversations)) throw new Error('Unexpected conversation response format.');
    renderSidebar();
}
async function openChat(c) {
    if (busy) return;
    active = c;
    $('chatTitle').textContent = c.title;
    if (!models.includes(c.modelId) && !Array.from($('model').options).some(o => o.value === c.modelId)) {
        $('model').add(new Option(c.modelId, c.modelId));
    }
    $('model').value = c.modelId;
    setBusy(true);
    status('Loading conversation…');
    renderMessages(cache.get(c.id) ?? []);
    try {
        const result = await api(`/conversations/${c.id}/messages`);
        const messages = result.response;
        if (!Array.isArray(messages)) throw new Error('Unexpected message response format.');
        cache.set(c.id, messages);
        renderMessages(messages);
        status();
    } catch (error) {
        status('Could not load saved history. ' + error.message, true);
    } finally { setBusy(false); }
}
function newChat() {
    if (busy) return;
    active = null;
    $('chatTitle').textContent = 'New conversation';
    $('model').disabled = false;
    $('message').value = '';
    renderMessages(); renderSidebar(); status();
    $('message').focus();
}
$('newChat').addEventListener('click', newChat);
$('message').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        if (!busy) $('chatForm').requestSubmit();
    }
});
$('chatForm').addEventListener('submit', async event => {
    event.preventDefault();
    const content = $('message').value.trim();
    const model = $('model').value;
    if (busy || !content) return;
    if (!model) { status('Select an available model first.', true); return; }
    setBusy(true);
    let submitted = false;
    try {
        if (!active) {
            const title = content.slice(0, 48);
            const result = await api('/conversations', 'POST', { title, modelId: model, description: null });
            const id = result.response;
            if (id == null) throw new Error('Conversation creation did not return an ID.');
            active = { id, title, modelId: model };
            conversations.unshift(active);
            cache.set(id, []);
            $('chatTitle').textContent = title;
            renderSidebar();
        }
        const history = cache.get(active.id) ?? [];
        $('message').value = '';
        renderMessages([...history, { chatRole: 'user', content }]);
        status('Waiting for the model…');
        submitted = true;
        const result = await api('/chat/messages', 'POST', {
    conversationId: active.id,
    model: active.modelId,
    content
});

const response = result.response;
        if (typeof response.content !== 'string') throw new Error('Unexpected chat response format.');
        const updated = [...history, { chatRole: 'user', content }, { chatRole: 'assistant', content: response.content }];
        cache.set(active.id, updated);
        renderMessages(updated);
        status();
    } catch (error) {
        if (!submitted) $('message').value = content;
        status(error.message + (submitted ? ' The user message may already be saved. Reopen the conversation before retrying.' : ''), true);
    } finally { setBusy(false); $('message').focus(); }
});
async function initialize() {
    setBusy(true);
    renderMessages();
    try {
        const result = await api('/models');
        const raw = Array.isArray(result) ? result : result.models ?? result.response?.data ?? result.data;
        if (!Array.isArray(raw)) throw new Error('Unexpected model response format.');
        models = raw.map(m => typeof m === 'string' ? m : m.id).filter(m => m && !m.toLowerCase().includes('embedding'));
        $('model').replaceChildren(...models.map(m => new Option(m, m)));
        $('connection').textContent = 'Backend connected';
    } catch (error) { $('connection').textContent = 'Model discovery failed'; status(error.message, true); }
    try { await refreshConversations(); }
    catch (error) { status(error.message, true); }
    finally { setBusy(false); }
}
initialize();
