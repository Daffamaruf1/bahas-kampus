const API_BASE = "http://localhost:5000/api";
const CURRENT_USER = "Daffa";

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

function renderPosts() {
  if (posts.length === 0) {
    feedContainer.innerHTML = `<div class="card"><p class="post-meta">Belum ada diskusi yang sesuai.</p></div>`;
    return;
  }

  feedContainer.innerHTML = posts.map((post) => {
    const topicName = post.topic_name || topics.find((t) => t.id === Number(post.topic_id))?.name || "Umum";
    const isOwner = post.author === CURRENT_USER;
    const comments = Array.isArray(post.comments) ? post.comments : [];

    const commentsHtml = comments.map((c) => {
      const replyKey = `${post.id}:${c.id}`;
      const replies = Array.isArray(c.replies) ? c.replies : [];

      const repliesHtml = replies.length > 0
        ? `
          <div class="reply-list">
            ${replies.map((r) => `
              <div class="reply-item">
                <div class="comment-header">
                  <span><strong>${r.author}</strong></span>
                  ${r.author === CURRENT_USER
                    ? `<button type="button" class="btn-danger-text" data-delete-comment="${r.id}">Hapus</button>`
                    : ""}
                </div>
                <p>${r.text}</p>
              </div>
            `).join("")}
          </div>
        `
        : "";

      const replyFormHtml = activeReplyKey === replyKey
        ? `
          <form class="inline-group reply-form" data-post-id="${post.id}" data-comment-id="${c.id}">
            <label for="reply-${post.id}-${c.id}" class="sr-only">Reply komentar ${c.author}</label>
            <input
              type="text"
              id="reply-${post.id}-${c.id}"
              name="reply"
              placeholder="Tulis balasan untuk ${c.author}..."
              required
            />
            <button type="submit" class="btn-secondary">Reply</button>
          </form>
        `
        : "";

      return `
        <div class="comment-item">
          <div class="comment-header">
            <span><strong>${c.author}</strong></span>
            ${c.author === CURRENT_USER
              ? `<button type="button" class="btn-danger-text" data-delete-comment="${c.id}">Hapus</button>`
              : ""}
          </div>
          <p>${c.text}</p>
          <div class="comment-actions">
            <button type="button" class="btn-reply-text" data-reply-toggle="${replyKey}">Reply</button>
          </div>
          ${repliesHtml}
          ${replyFormHtml}
        </div>
      `;
    }).join("");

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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, created_by: CURRENT_USER })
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic_id,
        author: CURRENT_USER,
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
    const postId = Number(e.target.dataset.postId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: CURRENT_USER, text })
    });
    if (res.ok) {
      await loadPosts();
    }
    return;
  }

  if (e.target.classList.contains("reply-form")) {
    e.preventDefault();
    const postId = Number(e.target.dataset.postId);
    const parentCommentId = Number(e.target.dataset.commentId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: CURRENT_USER,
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
    const res = await fetch(`${API_BASE}/posts/${delPostId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: CURRENT_USER })
    });
    if (res.ok) {
      await loadPosts();
    }
    return;
  }

  const delCommentId = e.target.dataset.deleteComment;
  if (delCommentId) {
    const res = await fetch(`${API_BASE}/comments/${delCommentId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: CURRENT_USER })
    });
    if (res.ok) {
      await loadPosts();
    }
  }
});

if (currentUserBadgeEl) {
  currentUserBadgeEl.textContent = `Login sebagai: ${CURRENT_USER} (Mahasiswa)`;
}

async function init() {
  try {
    await loadTopics();
    await loadPosts();
  } catch (err) {
    console.error(err);
    feedContainer.innerHTML = `<div class="card"><p class="post-meta">Gagal memuat data dari server backend. Pastikan server berjalan di port 5000.</p></div>`;
  }
}

init();