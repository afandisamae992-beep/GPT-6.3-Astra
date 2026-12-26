const $ = (id) => document.getElementById(id);
const form = $("chatForm"), input = $("messageInput"), messages = $("messages");
const welcome = $("welcome"), sendBtn = $("sendBtn");
let conversationCount = 0;

function toast(text) {
  const el = $("toast"); el.textContent = text; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2400);
}
function addMessage(role, text) {
  welcome.style.display = "none";
  const row = document.createElement("div");
  row.className = `message ${role}`;
  if (role === "assistant") {
    const avatar = document.createElement("div"); avatar.className = "message-avatar"; avatar.textContent = "A";
    row.appendChild(avatar);
  }
  const bubble = document.createElement("div"); bubble.className = "bubble"; bubble.textContent = text;
  row.appendChild(bubble); messages.appendChild(row);
  $("chatArea").scrollTop = $("chatArea").scrollHeight;
}
async function sendMessage(text) {
  text = text.trim(); if (!text) return;
  addMessage("user", text); input.value = ""; input.style.height = "auto";
  sendBtn.disabled = true;
  const pending = document.createElement("div"); pending.className = "message assistant";
  const av = document.createElement("div"); av.className = "message-avatar"; av.textContent = "A";
  const b = document.createElement("div"); b.className = "bubble"; b.textContent = "ASTRA Core is processing…";
  pending.append(av,b); messages.appendChild(pending);
  try {
    const res = await fetch("/api/chat", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text})});
    if (!res.ok) throw new Error("Backend returned " + res.status);
    const data = await res.json(); b.textContent = data.reply;
  } catch (e) {
    b.textContent = "เชื่อมต่อ ASTRA Backend ไม่สำเร็จ ตรวจสอบว่าเซิร์ฟเวอร์กำลังทำงานอยู่";
  } finally {
    sendBtn.disabled = false; input.focus(); $("chatArea").scrollTop = $("chatArea").scrollHeight;
  }
}
form.addEventListener("submit", e => {e.preventDefault(); sendMessage(input.value);});
input.addEventListener("input", () => {input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px";});
document.querySelectorAll(".starter").forEach(btn => btn.addEventListener("click", () => sendMessage(btn.dataset.prompt)));
$("newChat").addEventListener("click", () => {messages.innerHTML="";welcome.style.display="";toast("New conversation started");});
$("openSidebar").addEventListener("click", () => $("sidebar").classList.add("open"));
$("closeSidebar").addEventListener("click", () => $("sidebar").classList.remove("open"));
$("attachBtn").addEventListener("click", () => toast("File upload is planned for the next build."));
$("settingsBtn").addEventListener("click", () => toast("Settings panel is planned for the next build."));
$("brainInfo").addEventListener("click", () => toast("Neural Core: research scaffold · not trained"));
$("memoryInfo").addEventListener("click", () => toast("Memory storage is not connected yet."));
fetch("/api/status").then(r=>r.json()).then(s=>{
  $("statusText").textContent = s.model_ready ? "Neural core online" : "Research core · model untrained";
}).catch(()=>{$("statusText").textContent="Backend offline";});
