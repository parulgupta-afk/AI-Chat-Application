const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const messagesEl = document.querySelector("#messages");
const sendButton = document.querySelector("#sendButton");
const statusText = document.querySelector("#statusText");
const newChatButton = document.querySelector("#newChatButton");

let conversation = [];
let isSending = false;

function setStatus(text) {
  statusText.textContent = text;
}

function resizeInput() {
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 180)}px`;
}

function scrollToLatest() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function createMessage(role, content) {
  const article = document.createElement("article");
  article.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "You" : "AI";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;

  article.append(avatar, bubble);
  messagesEl.append(article);
  scrollToLatest();

  return bubble;
}

function resetChat() {
  conversation = [];
  messagesEl.innerHTML = "";
  createMessage("assistant", "Hi. I am connected and ready when you are.");
  messageInput.value = "";
  resizeInput();
  setStatus("Ready");
  messageInput.focus();
}

async function sendMessage(content) {
  isSending = true;
  sendButton.disabled = true;
  messageInput.disabled = true;
  setStatus("Thinking");

  createMessage("user", content);
  conversation.push({ role: "user", content });
  const thinkingBubble = createMessage("assistant", "Thinking...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ messages: conversation })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "The chat request failed.");
    }

    const reply = data.reply || "I could not generate a response.";
    thinkingBubble.textContent = reply;
    conversation.push({ role: "assistant", content: reply });
    setStatus("Ready");
  } catch (error) {
    thinkingBubble.textContent = error.message;
    setStatus("Needs attention");
  } finally {
    isSending = false;
    sendButton.disabled = false;
    messageInput.disabled = false;
    messageInput.focus();
    scrollToLatest();
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = messageInput.value.trim();
  if (!content || isSending) {
    return;
  }

  messageInput.value = "";
  resizeInput();
  sendMessage(content);
});

messageInput.addEventListener("input", resizeInput);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

newChatButton.addEventListener("click", resetChat);

resizeInput();
