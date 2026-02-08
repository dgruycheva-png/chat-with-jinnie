// @ts-nocheck

const raraSelectorBtn = document.querySelector('#rara-selector')
const jinnieSelectorBtn = document.querySelector('#jinnie-selector')
const chatHeader = document.querySelector('.chat-header')
const chatMessages = document.querySelector('.chat-messages')
const chatInputForm = document.querySelector('.chat-input-form')
const chatInput = document.querySelector('.chat-input')
const clearChatBtn = document.querySelector('.clear-chat-button')

// --- Reply feature elements ---
const replyPreview = document.querySelector('.reply-preview');
const replyText = document.querySelector('.reply-text');
const cancelReplyButton = document.querySelector('.cancel-reply');
let replyTo = null; // stores message being replied to

const messages = JSON.parse(localStorage.getItem('messages')) || []

const createChatMessageElement = (message) => `
<div class="message ${message.sender === 'Rara' ? 'blue-bg' : 'gray-bg'}">
    <div class="message-sender">${message.sender}</div>
    <div class="message-text">${message.text}</div>
    <div class="message-timestamp">${message.timestamp}</div>
  </div>
`

// --- Add "Reply" button to each message ---
const addReplyButtons = () => {
  const messageElements = document.querySelectorAll('.message');
  messageElements.forEach((messageEl, index) => {
    // Skip if reply button already exists
    if (messageEl.querySelector('.reply-button')) return;

    const replyButton = document.createElement('div');
    replyButton.classList.add('reply-button');
    replyButton.textContent = 'Reply';
    replyButton.onclick = () => {
      const sender = messageEl.querySelector('.message-sender').textContent;
      const text = messageEl.querySelector('.message-text').textContent;
      replyTo = { sender, text };
      replyText.textContent = `"${text}" - ${sender}`;
      replyPreview.style.display = 'flex';
    };
    messageEl.appendChild(replyButton);
  });
};

window.onload = () => {
  messages.forEach((message) => {
    chatMessages.innerHTML += createChatMessageElement(message)
  })
  addReplyButtons();
}

let messageSender = 'Rara'

const updateMessageSender = (name) => {
  messageSender = name
  chatHeader.innerText = `${messageSender} yapping...`
  chatInput.placeholder = `Yap here, ${messageSender}...`

  if (name === 'Rara') {
    raraSelectorBtn.classList.add('active-person')
    jinnieSelectorBtn.classList.remove('active-person')
  }
  if (name === 'Jinnie') {
    jinnieSelectorBtn.classList.add('active-person')
    raraSelectorBtn.classList.remove('active-person')
  }

  /* auto-focus the input field */
  chatInput.focus()
}

raraSelectorBtn.onclick = () => updateMessageSender('Rara')
jinnieSelectorBtn.onclick = () => updateMessageSender('Jinnie')

const sendMessage = (e) => {
  e.preventDefault()

  const timestamp = new Date().toLocaleString('bg-BG', { hour: 'numeric', minute: 'numeric', hour12: true })
  const message = {
    sender: messageSender,
    text: chatInput.value,
    timestamp,
  }

  /* Save message to local storage */
  messages.push(message)
  localStorage.setItem('messages', JSON.stringify(messages))

  /* Add message to DOM */
  chatMessages.innerHTML += createChatMessageElement(message)

  /* Clear input field */
  chatInputForm.reset()

  /*  Scroll to bottom of chat messages */
  chatMessages.scrollTop = chatMessages.scrollHeight
}

chatInputForm.addEventListener('submit', sendMessage)

clearChatBtn.addEventListener('click', () => {
  localStorage.clear()
  chatMessages.innerHTML = ''
})