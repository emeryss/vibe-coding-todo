// Firebase SDK import (index.html의 <script type="module">에서 옮김)
// 이 파일은 module로 사용할 시 index.html에 type="module"을 권장합니다.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-analytics.js";
import { getDatabase, ref, push, onValue, update, remove } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

// Firebase 설정 정보
const firebaseConfig = {
  apiKey: "AIzaSyANo82Sk2_Ci4IF-BQKgQH3zVgfiwIptS0",
  authDomain: "emeryss-todo-backend.firebaseapp.com",
  projectId: "emeryss-todo-backend",
  storageBucket: "emeryss-todo-backend.firebasestorage.app",
  messagingSenderId: "997410568227",
  appId: "1:997410568227:web:30f0da108ea8be53c1d996",
  measurementId: "G-4QW6QQCR76",
  databaseURL: "https://emeryss-todo-backend-default-rtdb.firebaseio.com/",
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const database = getDatabase(app);

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

let todos = [];
let editId = null;

function getTodoText(todo) {
  return typeof todo === 'string' ? todo : (todo && todo.text) ? todo.text : '';
}

function renderTodos() {
  todoList.innerHTML = '';
  todos.forEach((todo, idx) => {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const text = getTodoText(todo);

    if (editId === idx) {
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.value = text;
      editInput.className = 'edit-input';
      li.appendChild(editInput);

      const saveBtn = document.createElement('button');
      saveBtn.textContent = '저장';
      saveBtn.onclick = async () => {
        const newText = editInput.value.trim();
        if (!newText) return;
        if (todo && todo.id) {
          await update(ref(database, `todos/${todo.id}`), { text: newText, updatedAt: Date.now() });
        }
        editId = null;
        renderTodos();
      };
      li.appendChild(saveBtn);

      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = '취소';
      cancelBtn.onclick = () => {
        editId = null;
        renderTodos();
      };
      li.appendChild(cancelBtn);
    } else {
      li.textContent = text;
      const actions = document.createElement('span');
      actions.className = 'todo-actions';

      const editBtn = document.createElement('button');
      editBtn.textContent = '수정';
      editBtn.onclick = () => {
        editId = idx;
        renderTodos();
      };
      actions.appendChild(editBtn);

      const delBtn = document.createElement('button');
      delBtn.textContent = '삭제';
      delBtn.onclick = async () => {
        if (todo && todo.id) {
          await remove(ref(database, `todos/${todo.id}`));
        }
        if (editId !== null && editId >= idx) editId = null;
      };
      actions.appendChild(delBtn);
      li.appendChild(actions);
    }
    todoList.appendChild(li);
  });
}

// 실시간 목록 동기화 (구독)
const todosRef = ref(database, 'todos');
onValue(todosRef, (snapshot) => {
  const data = snapshot.val() || {};
  todos = Object.entries(data)
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  renderTodos();
});

// 추가: Firebase에 저장
todoForm.onsubmit = async function(e) {
  e.preventDefault();
  const value = todoInput.value.trim();
  if (value && editId === null) {
    await push(todosRef, { text: value, completed: false, createdAt: Date.now() });
    todoInput.value = '';
  }
};

renderTodos();
