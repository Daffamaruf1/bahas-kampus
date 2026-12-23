import { API_BASE_URL } from "./api.js";

const API_BASE = API_BASE_URL.endsWith("/api")
  ? API_BASE_URL
  : `${API_BASE_URL}/api`;

const TOKEN_KEY = "bahas_kampus_token";
const USER_KEY = "bahas_kampus_user";

let currentUser = localStorage.getItem(USER_KEY) || "";
let authToken = localStorage.getItem(TOKEN_KEY) || "";

let topics = [];
let posts = [];
let selectedTopic = "all";
let searchKeyword = "";
let activeReplyKey = null;

const topicListEl = document.getElementById("topicList");
const postTopicSelect = document.getElementById("postTopic");
const feedContainer = document.getElementById("feedContainer");
const searchInput = document.getElementById("searchInput");
const currentUserBadgeEl = document.getElementById("currentUserBadge");

const loginFormEl = document.getElementById("loginForm");
const loginNameInput = document.getElementById("loginName");
const loginPasswordInput = document.getElementById("loginPassword");
const userSessionBarEl = document.getElementById("userSessionBar");
const activeUserNameEl = document.getElementById("activeUserName");
const logoutBtnEl = document.getElementById("logoutBtn");

function getAuthHeaders(includeJson = true) {
  const headers = {};
  if (includeJson) headers["Content-Type"] = "application/json";
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
  return headers;
}

function renderAuthUI() {
  const isLoggedIn = Boolean(currentUser);

  if (loginFormEl) {
    loginFormEl.style.display = isLoggedIn ? "none" : "flex";
  }
  if (userSessionBarEl) {
    userSessionBarEl.style.display = isLoggedIn ? "flex" : "none";
  }
  if (activeUserNameEl) {
    activeUserNameEl.textContent = currentUser;
  }
  if (currentUserBadgeEl) {
    currentUserBadgeEl.textContent = isLoggedIn
      ? `Login sebagai: ${currentUser}`
      : "Belum login (nama bebas)";
  }

  renderPosts();
}

function requireLoggedInUser() {
  if (currentUser) return true;
  alert("Silakan masukkan nama terlebih dahulu untuk masuk ke forum.");
  if (loginNameInput) loginNameInput.focus();
  return false;
}

if (loginFormEl) {
  loginFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = (loginNameInput?.value || "").trim();
    const password = loginPasswordInput?.value ?? "";

    if (!name) {
      alert("Nama wajib diisi.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password })
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Gagal masuk.");
        return;
      }

      currentUser = data.user?.name || name;
      authToken = data.token || "";
      localStorage.setItem(USER_KEY, currentUser);
      if (authToken) localStorage.setItem(TOKEN_KEY, authToken);

      if (loginNameInput) loginNameInput.value = "";
      if (loginPasswordInput) loginPasswordInput.value = "";
      renderAuthUI();
    } catch (err) {
      // Fallback ringan bila endpoint /api/auth/login belum aktif
      currentUser = name;
      localStorage.setItem(USER_KEY, currentUser);
      if (loginNameInput) loginNameInput.value = "";
      if (loginPasswordInput) loginPasswordInput.value = "";
      renderAuthUI();
    }
  });
}

if (logoutBtnEl) {
  logoutBtnEl.addEventListener("click", () => {
    currentUser = "";
    authToken = "";
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    renderAuthUI();
  });
}

function renderTopics() {
  topicListEl.innerHTML = `
    <li>
      <button type="button" class="topic-btn ${selectedTopic === "all" ? "active" : ""}" data-topic="all">
        Semua Topik
      </button>
    </li>
  `;

  postTopicSelect.innerHTML = "";

  topics.forEach((topic) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <button type="button" class="topic-btn ${String(selectedTopic) === String(topic.id) ? "active" : ""}" data-topic="${topic.id}">
        ${topic.name}
      </button>
    `;
    topicListEl.appendChild(li);

    const opt = document.createElement("option");
    opt.value = topic.id;
    opt.textContent = topic.name;
    postTopicSelect.appendChild(opt);
  });
}

function renderCommentItem(postId, comment, isReply = false) {
  const replyKey = `${postId}:${comment.id}`;
  const replies = Array.isArray(comment.replies) ? comment.replies : [];

  const repliesHtml = replies.length > 0
    ? `<div class="reply-list">${replies.map((r) => renderCommentItem(postId, r, true)).join("")}</div>`
    : "";

  const replyFormHtml = activeReplyKey === replyKey
    ? `
      <form class="inline-group reply-form" data-post-id="${postId}" data-comment-id="${comment.id}">
        <label for="reply-${postId}-${comment.id}" class="sr-only">Reply komentar ${comment.author}</label>
        <input
          type="text"
          id="reply-${postId}-${comment.id}"
          name="reply"
          placeholder="Tulis balasan untuk ${comment.author}..."
          required
        />
        <button type="submit" class="btn-secondary">Reply</button>
      </form>
    `
    : "";

  return `
    <div class="${isReply ? "reply-item" : "comment-item"}">
      <div class="comment-header">
        <span><strong>${comment.author}</strong></span>
        ${Boolean(currentUser) && comment.author === currentUser
          ? `<button type="button" class="btn-danger-text" data-delete-comment="${comment.id}">Hapus</button>`
          : ""}
      </div>
      <p>${comment.text}</p>
      <div class="comment-actions">
        <button type="button" class="btn-reply-text" data-reply-toggle="${replyKey}">Reply</button>
      </div>
      ${repliesHtml}
      ${replyFormHtml}
    </div>
  `;
}

function renderPosts() {
  if (posts.length === 0) {
    feedContainer.innerHTML = `<div class="card"><p class="post-meta">Belum ada diskusi yang sesuai.</p></div>`;
    return;
  }

  feedContainer.innerHTML = posts.map((post) => {
    const topicName = post.topic_name || topics.find((t) => t.id === Number(post.topic_id))?.name || "Umum";
    const isOwner = Boolean(currentUser) && post.author === currentUser;
    const comments = Array.isArray(post.comments) ? post.comments : [];
    const commentsHtml = comments.map((c) => renderCommentItem(post.id, c, false)).join("");

    return `
      <article class="card post-card">
        <header>
          <div>
            <span class="topic-tag">${topicName}</span>
            <span class="post-meta">oleh <strong>${post.author}</strong></span>
          </div>
          ${isOwner ? `<button type="button" class="btn-danger-text" data-delete-post="${post.id}">Hapus Post</button>` : ""}
        </header>

        <h3 class="post-title">${post.title}</h3>
        <p>${post.content}</p>
        ${post.image_url ? `<img src="${post.image_url}" alt="Lampiran diskusi" class="post-image" />` : ""}

        <div class="comments-box">
          ${commentsHtml}
          <form class="inline-group comment-form" data-post-id="${post.id}">
            <label for="comment-${post.id}" class="sr-only">Tulis komentar</label>
            <input type="text" id="comment-${post.id}" name="comment" placeholder="Tulis komentar..." required />
            <button type="submit" class="btn-secondary">Kirim</button>
          </form>
        </div>
      </article>
    `;
  }).join("");

  if (activeReplyKey) {
    const [pId, cId] = activeReplyKey.split(":");
    const activeInput = document.getElementById(`reply-${pId}-${cId}`);
    if (activeInput) activeInput.focus();
  }
}

async function loadTopics() {
  const res = await fetch(`${API_BASE}/topics`);
  if (!res.ok) throw new Error("Gagal memuat topik.");
  topics = await res.json();
  renderTopics();
}

async function loadPosts() {
  const params = new URLSearchParams();
  if (selectedTopic !== "all") params.set("topicId", selectedTopic);
  if (searchKeyword) params.set("search", searchKeyword);

  const query = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE}/posts${query}`);
  if (!res.ok) throw new Error("Gagal memuat postingan.");
  const rawPosts = await res.json();

  posts = await Promise.all(
    rawPosts.map(async (post) => {
      const commRes = await fetch(`${API_BASE}/posts/${post.id}/comments`);
      const comments = commRes.ok ? await commRes.json() : [];
      return { ...post, comments };
    })
  );

  renderPosts();
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Filter Topik
topicListEl.addEventListener("click", async (e) => {
  const btn = e.target.closest(".topic-btn");
  if (!btn) return;
  selectedTopic = btn.dataset.topic;
  renderTopics();
  await loadPosts();
});

// Search
let searchTimer = null;
searchInput.addEventListener("input", (e) => {
  searchKeyword = e.target.value.trim();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadPosts();
  }, 250);
});

// Tambah Topik
document.getElementById("topicForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!requireLoggedInUser()) return;

  const input = document.getElementById("newTopicName");
  const errorEl = document.getElementById("topicError");
  const name = input.value.trim();

  if (!name) {
    errorEl.textContent = "Nama topik wajib diisi.";
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/topics`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ name, created_by: currentUser })
    });
    const data = await res.json();
    if (!res.ok) {
      errorEl.textContent = data.message || "Gagal menambah topik.";
      return;
    }

    errorEl.textContent = "";
    input.value = "";
    await loadTopics();
  } catch (err) {
    errorEl.textContent = "Tidak dapat terhubung ke server.";
  }
});

// Tambah Postingan (termasuk validasi & upload gambar base64 JPG/PNG)
document.getElementById("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!requireLoggedInUser()) return;

  const topic_id = Number(postTopicSelect.value);
  const title = document.getElementById("postTitle").value.trim();
  const content = document.getElementById("postContent").value.trim();
  const fileInput = document.getElementById("postImage");
  const errorEl = document.getElementById("postError");

  if (!title || !content) {
    errorEl.textContent = "Judul dan isi diskusi tidak boleh kosong.";
    return;
  }

  let image_url = null;
  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const allowedTypes = ["image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      errorEl.textContent = "Format file harus gambar JPG atau PNG (video/audio tidak didukung).";
      return;
    }
    image_url = await fileToBase64(file);
  }

  try {
    const res = await fetch(`${API_BASE}/posts`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        topic_id,
        author: currentUser,
        title,
        content,
        image_url
      })
    });
    const data = await res.json();
    if (!res.ok) {
      errorEl.textContent = data.message || "Gagal membuat diskusi.";
      return;
    }

    errorEl.textContent = "";
    e.target.reset();
    await loadPosts();
  } catch (err) {
    errorEl.textContent = "Tidak dapat terhubung ke server.";
  }
});

// Tambah Komentar & Reply Komentar
feedContainer.addEventListener("submit", async (e) => {
  if (e.target.classList.contains("comment-form")) {
    e.preventDefault();
    if (!requireLoggedInUser()) return;

    const postId = Number(e.target.dataset.postId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ author: currentUser, text })
    });
    if (res.ok) {
      await loadPosts();
    }
    return;
  }

  if (e.target.classList.contains("reply-form")) {
    e.preventDefault();
    if (!requireLoggedInUser()) return;

    const postId = Number(e.target.dataset.postId);
    const parentCommentId = Number(e.target.dataset.commentId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        author: currentUser,
        text,
        parent_comment_id: parentCommentId
      })
    });
    if (res.ok) {
      activeReplyKey = null;
      await loadPosts();
    }
  }
});

// Toggle Form Reply & Hapus Post / Komentar / Reply
feedContainer.addEventListener("click", async (e) => {
  const replyToggleKey = e.target.dataset.replyToggle;
  if (replyToggleKey) {
    activeReplyKey = activeReplyKey === replyToggleKey ? null : replyToggleKey;
    renderPosts();
    return;
  }

  const delPostId = e.target.dataset.deletePost;
  if (delPostId) {
    if (!requireLoggedInUser()) return;

    const res = await fetch(`${API_BASE}/posts/${delPostId}`, {
      method: "DELETE",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ author: currentUser })
    });
    if (res.ok) {
      await loadPosts();
    }
    return;
  }

  const delCommentId = e.target.dataset.deleteComment;
  if (delCommentId) {
    if (!requireLoggedInUser()) return;

    const res = await fetch(`${API_BASE}/comments/${delCommentId}`, {
      method: "DELETE",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ author: currentUser })
    });
    if (res.ok) {
      await loadPosts();
    }
  }
});

async function init() {
  renderAuthUI();
  try {
    await loadTopics();
    await loadPosts();
  } catch (err) {
    console.error(err);
    feedContainer.innerHTML = `<div class="card"><p class="post-meta">Gagal memuat data dari server backend. Pastikan server berjalan dan konfigurasi API sudah benar.</p></div>`;
  }
}

init();
