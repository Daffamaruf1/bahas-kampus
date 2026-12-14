const CURRENT_USER = "Daffa";

let topics = [
  { id: 1, name: "Pemrograman Web" },
  { id: 2, name: "Basis Data" },
  { id: 3, name: "Info Kuliah & Praktikum" }
];

let posts = [
  {
    id: 1,
    topicId: 1,
    author: "Daffa",
    title: "Cara menghubungkan Express ke PostgreSQL yang rapi?",
    content: "Teman-teman, untuk project INF207 lebih baik pakai library pg langsung dengan Pool atau pakai ORM?",
    imageUrl: "",
    comments: [
      {
        id: 101,
        author: "Irza",
        text: "Pakai pg Pool langsung sudah cukup banget dan gampang bikin parameterized query.",
        replies: [
          {
            id: 201,
            author: "Daffa",
            text: "Oke siap, nanti kita rapikan koneksi Pool-nya di folder config."
          }
        ]
      }
    ]
  },
  {
    id: 2,
    topicId: 2,
    author: "Irza",
    title: "Tips desain relasi tabel topik, postingan, dan komentar di PostgreSQL",
    content: "Menurut kalian lebih aman pakai ON DELETE CASCADE untuk komentar saat postingan dihapus atau soft delete?",
    imageUrl: "",
    comments: [
      {
        id: 102,
        author: "Daffa",
        text: "Kalau masih tahap MVP kuliah, foreign key dengan ON DELETE CASCADE cukup jelas dan rapi.",
        replies: []
      }
    ]
  }
];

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
  const filtered = posts.filter((post) => {
    const matchTopic = selectedTopic === "all" || String(post.topicId) === String(selectedTopic);
    const keyword = searchKeyword.toLowerCase();
    const matchSearch =
      post.title.toLowerCase().includes(keyword) ||
      post.content.toLowerCase().includes(keyword);
    return matchTopic && matchSearch;
  });

  if (filtered.length === 0) {
    feedContainer.innerHTML = `<div class="card"><p class="post-meta">Belum ada diskusi yang sesuai.</p></div>`;
    return;
  }

  feedContainer.innerHTML = filtered.map((post) => {
    const topicObj = topics.find((t) => t.id === Number(post.topicId));
    const isOwner = post.author === CURRENT_USER;

    const commentsHtml = post.comments.map((c) => {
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
                    ? `<button type="button" class="btn-danger-text" data-delete-reply="${post.id}:${c.id}:${r.id}">Hapus</button>`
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
              ? `<button type="button" class="btn-danger-text" data-delete-comment="${post.id}:${c.id}">Hapus</button>`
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
            <span class="topic-tag">${topicObj ? topicObj.name : "Umum"}</span>
            <span class="post-meta">oleh <strong>${post.author}</strong></span>
          </div>
          ${isOwner ? `<button type="button" class="btn-danger-text" data-delete-post="${post.id}">Hapus Post</button>` : ""}
        </header>

        <h3 class="post-title">${post.title}</h3>
        <p>${post.content}</p>
        ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Lampiran diskusi" class="post-image" />` : ""}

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

// Filter Topik
topicListEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".topic-btn");
  if (!btn) return;
  selectedTopic = btn.dataset.topic;
  renderTopics();
  renderPosts();
});

// Search
searchInput.addEventListener("input", (e) => {
  searchKeyword = e.target.value.trim();
  renderPosts();
});

// Tambah Topik + Validasi Klien
document.getElementById("topicForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("newTopicName");
  const errorEl = document.getElementById("topicError");
  const name = input.value.trim();

  if (!name) {
    errorEl.textContent = "Nama topik wajib diisi.";
    return;
  }

  errorEl.textContent = "";
  topics.push({ id: Date.now(), name });
  input.value = "";
  renderTopics();
});

// Tambah Postingan + Validasi Klien (termasuk cek tipe foto JPG/PNG)
document.getElementById("postForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const topicId = Number(postTopicSelect.value);
  const title = document.getElementById("postTitle").value.trim();
  const content = document.getElementById("postContent").value.trim();
  const fileInput = document.getElementById("postImage");
  const errorEl = document.getElementById("postError");

  if (!title || !content) {
    errorEl.textContent = "Judul dan isi diskusi tidak boleh kosong.";
    return;
  }

  let imageUrl = "";
  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const allowedTypes = ["image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      errorEl.textContent = "Format file harus gambar JPG atau PNG (video/audio tidak didukung).";
      return;
    }
    imageUrl = URL.createObjectURL(file);
  }

  errorEl.textContent = "";
  posts.unshift({
    id: Date.now(),
    topicId,
    author: CURRENT_USER,
    title,
    content,
    imageUrl,
    comments: []
  });

  e.target.reset();
  renderPosts();
});

// Tambah Komentar & Reply Komentar
feedContainer.addEventListener("submit", (e) => {
  if (e.target.classList.contains("comment-form")) {
    e.preventDefault();
    const postId = Number(e.target.dataset.postId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const post = posts.find((p) => p.id === postId);
    if (post) {
      post.comments.push({ id: Date.now(), author: CURRENT_USER, text, replies: [] });
      renderPosts();
    }
    return;
  }

  if (e.target.classList.contains("reply-form")) {
    e.preventDefault();
    const postId = Number(e.target.dataset.postId);
    const commentId = Number(e.target.dataset.commentId);
    const input = e.target.querySelector("input");
    const text = input.value.trim();
    if (!text) return;

    const post = posts.find((p) => p.id === postId);
    const comment = post?.comments.find((c) => c.id === commentId);
    if (comment) {
      if (!Array.isArray(comment.replies)) comment.replies = [];
      comment.replies.push({ id: Date.now(), author: CURRENT_USER, text });
      activeReplyKey = null;
      renderPosts();
    }
  }
});

// Toggle Form Reply & Hapus Post / Komentar / Reply
feedContainer.addEventListener("click", (e) => {
  const replyToggleKey = e.target.dataset.replyToggle;
  if (replyToggleKey) {
    activeReplyKey = activeReplyKey === replyToggleKey ? null : replyToggleKey;
    renderPosts();
    return;
  }

  const delPostId = e.target.dataset.deletePost;
  if (delPostId) {
    posts = posts.filter((p) => p.id !== Number(delPostId));
    renderPosts();
    return;
  }

  const delCommentData = e.target.dataset.deleteComment;
  if (delCommentData) {
    const [postId, commentId] = delCommentData.split(":").map(Number);
    const post = posts.find((p) => p.id === postId);
    if (post) {
      post.comments = post.comments.filter((c) => c.id !== commentId);
      renderPosts();
    }
    return;
  }

  const delReplyData = e.target.dataset.deleteReply;
  if (delReplyData) {
    const [postId, commentId, replyId] = delReplyData.split(":").map(Number);
    const post = posts.find((p) => p.id === postId);
    const comment = post?.comments.find((c) => c.id === commentId);
    if (comment && Array.isArray(comment.replies)) {
      comment.replies = comment.replies.filter((r) => r.id !== replyId);
      renderPosts();
    }
  }
});

if (currentUserBadgeEl) {
  currentUserBadgeEl.textContent = `Login sebagai: ${CURRENT_USER} (Mahasiswa)`;
}

renderTopics();
renderPosts();