// ===== DARK MODE =====
function toggleDark() {
  document.body.classList.toggle('dark');
  localStorage.setItem('dark', document.body.classList.contains('dark'));
}
if (localStorage.getItem('dark') === 'true') document.body.classList.add('dark');

// ===== LANGUAGE =====
let isHindi = false;
function toggleLang() {
  isHindi = !isHindi;
  document.getElementById('notes-title').innerText = isHindi ? '📝 मेरे नोट्स' : '📝 My Notes';
  document.getElementById('header-sub').innerText = isHindi ? 'आपका स्मार्ट साथी' : 'Your Smart Academic Companion';
}

// ===== TABS =====
function showTab(id, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(id).classList.remove('hidden');
  btn.classList.add('active');
  updateDashboard();
}

function showTabById(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(id).classList.remove('hidden');
}

// ===== DASHBOARD =====
const quotes = [
  "💡 Success is the sum of small efforts repeated daily.",
  "🔥 Push yourself, no one else will do it for you.",
  "📚 Study hard today, shine bright tomorrow.",
  "⭐ Believe you can and you're halfway there.",
  "🎯 Stay focused. Your future is worth it.",
  "💪 Every expert was once a beginner.",
];

function updateDashboard() {
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  const todos = JSON.parse(localStorage.getItem('todos') || '[]');
  const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
  const attendance = JSON.parse(localStorage.getItem('attendance') || '[]');

  document.getElementById('stat-notes').innerText = notes.length;
  document.getElementById('stat-todos').innerText = todos.filter(t => !t.done).length;
  document.getElementById('stat-reminders').innerText = reminders.length;
  document.getElementById('stat-attend').innerText = attendance.length;

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good Morning! ☀️' : hour < 17 ? 'Good Afternoon! 🌤' : 'Good Evening! 🌙';
  document.getElementById('greeting-text').innerText = greet;

  const now = new Date();
  document.getElementById('current-date').innerText =
    now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  document.getElementById('motivational-quote').innerText =
    quotes[Math.floor(Math.random() * quotes.length)];
}

// ===== NOTES =====
function saveNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const text = document.getElementById('noteText').value.trim();
  const category = document.getElementById('noteCategory').value;
  if (!title || !text) return alert('Fill both fields!');
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  notes.unshift({ title, text, category, date: new Date().toLocaleDateString() });
  localStorage.setItem('notes', JSON.stringify(notes));
  document.getElementById('noteTitle').value = '';
  document.getElementById('noteText').value = '';
  loadNotes();
}

function searchNotes() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  renderNotes(notes.filter(n => n.title.toLowerCase().includes(q) || n.text.toLowerCase().includes(q)));
}

function loadNotes() {
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  document.getElementById('noteCount').innerText = notes.length + ' notes';
  renderNotes(notes);
}

function renderNotes(notes) {
  const list = document.getElementById('notesList');
  if (!notes.length) {
    list.innerHTML = '<p style="color:var(--subtext);text-align:center;margin-top:16px">No notes yet! ✏️</p>';
    return;
  }
  list.innerHTML = notes.map((n, i) => `
    <div class="note-card">
      <div class="note-card-header">
        <strong style="font-size:14px">${n.title}</strong>
        <span class="note-badge">${n.category}</span>
      </div>
      <p style="font-size:12px;color:var(--subtext);margin:4px 0 8px">${n.text}</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <small style="color:var(--subtext);font-size:10px">${n.date}</small>
        <button class="btn-danger" onclick="deleteNote(${i})">🗑 Delete</button>
      </div>
    </div>`).join('');
}

function deleteNote(i) {
  const notes = JSON.parse(localStorage.getItem('notes') || '[]');
  notes.splice(i, 1);
  localStorage.setItem('notes', JSON.stringify(notes));
  loadNotes();
}

// ===== CGPA =====
function addSubject() {
  const div = document.createElement('div');
  div.className = 'subject-row';
  div.innerHTML = `
    <input placeholder="Subject" class="subName input-field">
    <input type="number" placeholder="Grade (0-10)" class="subGrade input-field">
    <input type="number" placeholder="Credits" class="subCredit input-field">`;
  document.getElementById('subjectList').appendChild(div);
}

function calcCGPA() {
  const grades = document.querySelectorAll('.subGrade');
  const credits = document.querySelectorAll('.subCredit');
  let pts = 0, creds = 0;
  grades.forEach((g, i) => {
    pts += (parseFloat(g.value)||0) * (parseFloat(credits[i].value)||0);
    creds += parseFloat(credits[i].value)||0;
  });
  if (!creds) return alert('Enter subject details!');
  const cgpa = (pts/creds).toFixed(2);
  const pct = (cgpa*9.5).toFixed(1);
  const grade = cgpa>=9?'🏆 Outstanding':cgpa>=8?'⭐ Excellent':cgpa>=7?'👍 Very Good':cgpa>=6?'✅ Good':cgpa>=5?'⚠️ Average':'📚 Need Improvement';
  const r = document.getElementById('cgpaResult');
  r.classList.remove('hidden');
  r.innerHTML = `<div style="font-size:42px;font-weight:800">${cgpa}</div>
    <div style="font-size:13px;opacity:.8;margin:4px 0">CGPA out of 10</div>
    <div style="font-size:16px;margin:6px 0">≈ ${pct}%</div>
    <div style="font-size:13px;margin-top:4px">${grade}</div>`;
}

// ===== ATTENDANCE =====
function calcAttendance() {
  const sub = document.getElementById('subjectName').value.trim();
  const tot = parseInt(document.getElementById('totalClass').value);
  const att = parseInt(document.getElementById('attended').value);
  if (!sub||!tot||isNaN(att)) return alert('Fill all fields!');
  const pct = ((att/tot)*100).toFixed(1);
  const needed = Math.ceil((0.75*tot-att)/0.25);
  const safe = Math.floor((att-0.75*tot)/0.75);
  const color = pct>=75?'#00c853':pct>=60?'#ff9100':'#ff1744';
  const r = document.getElementById('attendResult');
  r.classList.remove('hidden');
  r.style.background = pct>=75?'linear-gradient(135deg,#e8f5e9,#c8e6c9)':'linear-gradient(135deg,#fff3e0,#ffe0b2)';
  r.style.color='#333';
  r.innerHTML = `<div style="font-size:36px;font-weight:800;color:${color}">${pct}%</div>
    <div style="font-size:14px;margin:4px 0"><b>${sub}</b> — ${att}/${tot} classes</div>
    <div style="font-size:13px;margin-top:8px">${pct>=75?`✅ Safe! Can skip <b>${safe>0?safe:0}</b> more`:`❌ Attend <b>${needed>0?needed:0}</b> more to reach 75%`}</div>`;
}

function saveAttendance() {
  const sub = document.getElementById('subjectName').value.trim();
  const tot = parseInt(document.getElementById('totalClass').value);
  const att = parseInt(document.getElementById('attended').value);
  if (!sub||!tot||isNaN(att)) return alert('Fill all fields!');
  const list = JSON.parse(localStorage.getItem('attendance')||'[]');
  const idx = list.findIndex(a=>a.subject===sub);
  if (idx>=0) list[idx]={subject:sub,total:tot,attended:att};
  else list.push({subject:sub,total:tot,attended:att});
  localStorage.setItem('attendance',JSON.stringify(list));
  loadAttendance();
}

function loadAttendance() {
  const list = JSON.parse(localStorage.getItem('attendance')||'[]');
  const div = document.getElementById('savedAttendance');
  if (!list.length){div.innerHTML='';return;}
  div.innerHTML='<h3 style="margin:16px 0 8px;font-size:14px">📊 Saved Subjects</h3>'+
    list.map((a,i)=>{
      const p=((a.attended/a.total)*100).toFixed(1);
      const c=p>=75?'#00c853':p>=60?'#ff9100':'#ff1744';
      return `<div class="attend-card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="font-size:14px">${a.subject}</b>
          <div style="display:flex;gap:8px;align-items:center">
            <span style="color:${c};font-weight:700;font-size:15px">${p}%</span>
            <button class="btn-danger" onclick="deleteAttendance(${i})">🗑</button>
          </div>
        </div>
        <div style="font-size:11px;color:var(--subtext);margin:3px 0">${a.attended}/${a.total} classes</div>
        <div class="attend-bar"><div class="attend-bar-fill" style="width:${Math.min(p,100)}%;background:${c}"></div></div>
      </div>`;
    }).join('');
}

function deleteAttendance(i) {
  const list = JSON.parse(localStorage.getItem('attendance')||'[]');
  list.splice(i,1);
  localStorage.setItem('attendance',JSON.stringify(list));
  loadAttendance();
}

// ===== POMODORO =====
let timer, timeLeft=25*60, totalTime=25*60, running=false, sessions=0;

function setMode(min, btn) {
  clearInterval(timer); running=false;
  timeLeft=min*60; totalTime=min*60;
  updateDisplay(); updateRing();
  document.querySelectorAll('.mode-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('timerStatus').innerText = min===25?'Focus Time! 🎯':min===10?'Short Break! ☕':'Rest Time! 😴';
}

function updateDisplay() {
  const m=String(Math.floor(timeLeft/60)).padStart(2,'0');
  const s=String(timeLeft%60).padStart(2,'0');
  document.getElementById('timerDisplay').innerText=`${m}:${s}`;
}

function updateRing() {
  const circumference=565;
  const offset=circumference-(timeLeft/totalTime)*circumference;
  document.getElementById('timerRing').style.strokeDashoffset=offset;
}

function startTimer() {
  if(running)return; running=true;
  timer=setInterval(()=>{
    if(timeLeft<=0){
      clearInterval(timer); running=false;
      sessions++; document.getElementById('sessionCount').innerText=sessions;
      document.getElementById('timerStatus').innerText='✅ Done! Take a break.';
      return;
    }
    timeLeft--; updateDisplay(); updateRing();
  },1000);
}

function pauseTimer(){clearInterval(timer);running=false;}

function resetTimer(){
  clearInterval(timer); running=false;
  timeLeft=totalTime; updateDisplay(); updateRing();
  document.getElementById('timerStatus').innerText='Focus Time! 🎯';
}

// ===== REMINDERS =====
function addReminder() {
  const text=document.getElementById('reminderText').value.trim();
  const sub=document.getElementById('reminderSubject').value;
  const date=document.getElementById('reminderDate').value;
  if(!text||!date)return alert('Fill all fields!');
  const r=JSON.parse(localStorage.getItem('reminders')||'[]');
  r.push({text,subject:sub,date});
  r.sort((a,b)=>new Date(a.date)-new Date(b.date));
  localStorage.setItem('reminders',JSON.stringify(r));
  document.getElementById('reminderText').value='';
  document.getElementById('reminderDate').value='';
  loadReminders();
}

function loadReminders() {
  const r=JSON.parse(localStorage.getItem('reminders')||'[]');
  const today=new Date().toISOString().split('T')[0];
  const pending=r.filter(x=>x.date>=today).length;
  document.getElementById('reminderCount').innerText=pending+' pending';
  const list=document.getElementById('reminderList');
  if(!r.length){list.innerHTML='<p style="color:var(--subtext);text-align:center;margin-top:16px">No reminders! 🎉</p>';return;}
  list.innerHTML=r.map((x,i)=>{
    const over=x.date<today;
    const days=Math.ceil((new Date(x.date)-new Date())/(1000*60*60*24));
    return `<div class="reminder-card ${over?'overdue':''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <div style="font-weight:600;font-size:14px">${x.text}</div>
          <div style="font-size:11px;color:var(--subtext);margin:3px 0">${x.subject}</div>
          <div style="font-size:12px;margin-top:4px">${over?'⚠️ <span style="color:#ff1744">Overdue!</span>':days===0?'🔥 <b>Due Today!</b>':days===1?'⚡ Due Tomorrow!':'📅 '+days+' days left'}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:11px;color:var(--subtext)">${x.date}</div>
          <button class="btn-danger" style="margin-top:6px" onclick="deleteReminder(${i})">🗑</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function deleteReminder(i){
  const r=JSON.parse(localStorage.getItem('reminders')||'[]');
  r.splice(i,1);
  localStorage.setItem('reminders',JSON.stringify(r));
  loadReminders();
}

// ===== TODO =====
function addTodo(){
  const text=document.getElementById('todoText').value.trim();
  const pri=document.getElementById('todoPriority').value;
  if(!text)return alert('Enter a task!');
  const t=JSON.parse(localStorage.getItem('todos')||'[]');
  t.unshift({text,priority:pri,done:false,date:new Date().toLocaleDateString()});
  localStorage.setItem('todos',JSON.stringify(t));
  document.getElementById('todoText').value='';
  loadTodos();
}

function toggleTodo(i){
  const t=JSON.parse(localStorage.getItem('todos')||'[]');
  t[i].done=!t[i].done;
  localStorage.setItem('todos',JSON.stringify(t));
  loadTodos();
}

function deleteTodo(i){
  const t=JSON.parse(localStorage.getItem('todos')||'[]');
  t.splice(i,1);
  localStorage.setItem('todos',JSON.stringify(t));
  loadTodos();
}

function loadTodos(){
  const t=JSON.parse(localStorage.getItem('todos')||'[]');
  document.getElementById('todoCount').innerText=t.filter(x=>!x.done).length+' tasks';
  const list=document.getElementById('todoList');
  if(!t.length){list.innerHTML='<p style="color:var(--subtext);text-align:center;margin-top:16px">No tasks! ✅</p>';return;}
  list.innerHTML=t.map((x,i)=>`
    <div class="todo-card ${x.done?'done':''}">
      <div class="todo-priority priority-${x.priority}"></div>
      <input type="checkbox" ${x.done?'checked':''} onchange="toggleTodo(${i})" style="accent-color:var(--primary);width:17px;height:17px;cursor:pointer">
      <div style="flex:1">
        <span style="font-size:13px;font-weight:500">${x.text}</span>
        <div style="font-size:10px;color:var(--subtext)">${x.date}</div>
      </div>
      <button class="btn-danger" onclick="deleteTodo(${i})">🗑</button>
    </div>`).join('');
}

// ===== QUIZ / FLASHCARDS =====
let currentCard=0, score=0, showingAnswer=false;

function addCard(){
  const q=document.getElementById('quizQ').value.trim();
  const a=document.getElementById('quizA').value.trim();
  if(!q||!a)return alert('Enter both question and answer!');
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  cards.push({q,a});
  localStorage.setItem('cards',JSON.stringify(cards));
  document.getElementById('quizQ').value='';
  document.getElementById('quizA').value='';
  loadQuiz();
}

function loadQuiz(){
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  const area=document.getElementById('flashcard-area');
  const list=document.getElementById('quizList');

  if(!cards.length){
    area.innerHTML='<p style="color:var(--subtext);text-align:center;padding:20px">Add flashcards above to start! 🧠</p>';
    list.innerHTML=''; return;
  }

  currentCard=Math.min(currentCard,cards.length-1);
  const card=cards[currentCard];
  showingAnswer=false;

  area.innerHTML=`
    <div class="flashcard" onclick="flipCard()">
      <div class="card-label">QUESTION ${currentCard+1}/${cards.length}</div>
      <div class="card-text" id="cardText">${card.q}</div>
      <div class="card-hint">👆 Tap to reveal answer</div>
    </div>
    <div class="quiz-controls">
      <button class="btn-secondary" onclick="prevCard()">← Prev</button>
      <button class="btn-secondary" onclick="nextCard()">Next →</button>
      <button class="btn-primary" onclick="markCorrect()">✅ Got it!</button>
      <button class="btn-danger" style="padding:10px 14px;border-radius:12px" onclick="deleteCard(${currentCard})">🗑</button>
    </div>
    <div style="text-align:center;font-size:12px;color:var(--subtext);margin-top:8px">
      ${cards.length} flashcard${cards.length>1?'s':''} total
    </div>`;
}

function flipCard(){
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  const txt=document.getElementById('cardText');
  if(!txt)return;
  showingAnswer=!showingAnswer;
  txt.innerText=showingAnswer?cards[currentCard].a:cards[currentCard].q;
  txt.style.color=showingAnswer?'#ffe082':'white';
}

function nextCard(){
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  currentCard=(currentCard+1)%cards.length;
  loadQuiz();
}

function prevCard(){
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  currentCard=(currentCard-1+cards.length)%cards.length;
  loadQuiz();
}

function markCorrect(){
  score++;
  document.getElementById('quizScore').innerText='Score: '+score;
  nextCard();
}

function deleteCard(i){
  const cards=JSON.parse(localStorage.getItem('cards')||'[]');
  cards.splice(i,1);
  localStorage.setItem('cards',JSON.stringify(cards));
  currentCard=0; loadQuiz();
}

// ===== INIT =====
window.onload=function(){
  updateDashboard();
  loadNotes();
  loadReminders();
  loadAttendance();
  loadTodos();
  loadQuiz();
};