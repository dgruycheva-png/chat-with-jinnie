// @ts-nocheck
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, onSnapshot, query,
  orderBy, serverTimestamp, getDocs, deleteDoc
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAv6YhQdTrUceFaFJIJNY22MHAwgbryrsY",
    authDomain: "chat-with-jinnie.firebaseapp.com",
    projectId: "chat-with-jinnie",
    storageBucket: "chat-with-jinnie.firebasestorage.app",
    messagingSenderId: "368720071881",
    appId: "1:368720071881:web:4bfe2f1965c53b920b1118",
    measurementId: "G-JFHQYWCJRQ"
  };

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const messagesRef = collection(db, 'messages');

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
let replyTo = null;

// Prevents messages from being treated as HTML
const escapeHtml = (str) =>
  String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const createChatMessageElement = (message) => `
<div class="message ${message.sender === 'Rara' ? 'blue-bg' : 'gray-bg'}">
    <div class="message-sender">${escapeHtml(message.sender)}</div>
    <div class="message-text">${escapeHtml(message.text)}</div>
    <div class="message-timestamp">${message.timestamp}</div>
  </div>
`

// --- Add "Reply" button to each message ---
const addReplyButtons = () => {
  document.querySelectorAll('.message').forEach((messageEl) => {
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

// --- Live messages from Firestore (updates for everyone automatically) ---
const q = query(messagesRef, orderBy('createdAt'));
onSnapshot(q, (snapshot) => {
  chatMessages.innerHTML = snapshot.docs.map((d) => {
    const data = d.data();
    const date = data.createdAt ? data.createdAt.toDate() : new Date();
    const timestamp = date.toLocaleString('bg-BG', { hour: 'numeric', minute: 'numeric', hour12: true });
    return createChatMessageElement({ ...data, timestamp });
  }).join('');
  addReplyButtons();
  chatMessages.scrollTop = chatMessages.scrollHeight;
});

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

  chatInput.focus()
}

raraSelectorBtn.onclick = () => updateMessageSender('Rara')
jinnieSelectorBtn.onclick = () => updateMessageSender('Jinnie')

const sendMessage = async (e) => {
  e.preventDefault()

  const text = chatInput.value.trim()
  if (!text) return

  chatInputForm.reset()

  try {
    await addDoc(messagesRef, {
      sender: messageSender,
      text,
      createdAt: serverTimestamp(),
    })
  } catch (err) {
    console.error(err)
    alert("Couldn't send the message. Check the console for details.")
  }
}

chatInputForm.addEventListener('submit', sendMessage)

// Clears the chat for BOTH people
clearChatBtn.addEventListener('click', async () => {
  if (!confirm('Delete the whole chat for both of you?')) return
  const snapshot = await getDocs(messagesRef)
  await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)))
})