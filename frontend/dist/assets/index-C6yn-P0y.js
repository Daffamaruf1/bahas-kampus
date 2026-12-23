(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`http://localhost:5000`.replace(/\/+$/,``),t=e.endsWith(`/api`)?e:`${e}/api`,n=`bahas_kampus_token`,r=`bahas_kampus_user`,i=localStorage.getItem(r)||``,a=localStorage.getItem(n)||``,o=[],s=[],c=`all`,l=``,u=null,d=document.getElementById(`topicList`),f=document.getElementById(`postTopic`),p=document.getElementById(`feedContainer`),m=document.getElementById(`searchInput`),h=document.getElementById(`currentUserBadge`),g=document.getElementById(`loginForm`),_=document.getElementById(`loginName`),v=document.getElementById(`loginPassword`),y=document.getElementById(`userSessionBar`),b=document.getElementById(`activeUserName`),x=document.getElementById(`logoutBtn`);function S(e=!0){let t={};return e&&(t[`Content-Type`]=`application/json`),a&&(t.Authorization=`Bearer ${a}`),t}function C(){let e=!!i;g&&(g.style.display=e?`none`:`flex`),y&&(y.style.display=e?`flex`:`none`),b&&(b.textContent=i),h&&(h.textContent=e?`Login sebagai: ${i}`:`Belum login (nama bebas)`),D()}function w(){return i?!0:(alert(`Silakan masukkan nama terlebih dahulu untuk masuk ke forum.`),_&&_.focus(),!1)}g&&g.addEventListener(`submit`,async e=>{e.preventDefault();let o=(_?.value||``).trim(),s=v?.value??``;if(!o){alert(`Nama wajib diisi.`);return}try{let e=await fetch(`${t}/auth/login`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({name:o,password:s})}),c=await e.json();if(!e.ok){alert(c.message||`Gagal masuk.`);return}i=c.user?.name||o,a=c.token||``,localStorage.setItem(r,i),a&&localStorage.setItem(n,a),_&&(_.value=``),v&&(v.value=``),C()}catch{i=o,localStorage.setItem(r,i),_&&(_.value=``),v&&(v.value=``),C()}}),x&&x.addEventListener(`click`,()=>{i=``,a=``,localStorage.removeItem(r),localStorage.removeItem(n),C()});function T(){d.innerHTML=`
    <li>
      <button type="button" class="topic-btn ${c===`all`?`active`:``}" data-topic="all">
        Semua Topik
      </button>
    </li>
  `,f.innerHTML=``,o.forEach(e=>{let t=document.createElement(`li`);t.innerHTML=`
      <button type="button" class="topic-btn ${String(c)===String(e.id)?`active`:``}" data-topic="${e.id}">
        ${e.name}
      </button>
    `,d.appendChild(t);let n=document.createElement(`option`);n.value=e.id,n.textContent=e.name,f.appendChild(n)})}function E(e,t,n=!1){let r=`${e}:${t.id}`,a=Array.isArray(t.replies)?t.replies:[],o=a.length>0?`<div class="reply-list">${a.map(t=>E(e,t,!0)).join(``)}</div>`:``,s=u===r?`
      <form class="inline-group reply-form" data-post-id="${e}" data-comment-id="${t.id}">
        <label for="reply-${e}-${t.id}" class="sr-only">Reply komentar ${t.author}</label>
        <input
          type="text"
          id="reply-${e}-${t.id}"
          name="reply"
          placeholder="Tulis balasan untuk ${t.author}..."
          required
        />
        <button type="submit" class="btn-secondary">Reply</button>
      </form>
    `:``;return`
    <div class="${n?`reply-item`:`comment-item`}">
      <div class="comment-header">
        <span><strong>${t.author}</strong></span>
        ${i&&t.author===i?`<button type="button" class="btn-danger-text" data-delete-comment="${t.id}">Hapus</button>`:``}
      </div>
      <p>${t.text}</p>
      <div class="comment-actions">
        <button type="button" class="btn-reply-text" data-reply-toggle="${r}">Reply</button>
      </div>
      ${o}
      ${s}
    </div>
  `}function D(){if(s.length===0){p.innerHTML=`<div class="card"><p class="post-meta">Belum ada diskusi yang sesuai.</p></div>`;return}if(p.innerHTML=s.map(e=>{let t=e.topic_name||o.find(t=>t.id===Number(e.topic_id))?.name||`Umum`,n=!!i&&e.author===i,r=(Array.isArray(e.comments)?e.comments:[]).map(t=>E(e.id,t,!1)).join(``);return`
      <article class="card post-card">
        <header>
          <div>
            <span class="topic-tag">${t}</span>
            <span class="post-meta">oleh <strong>${e.author}</strong></span>
          </div>
          ${n?`<button type="button" class="btn-danger-text" data-delete-post="${e.id}">Hapus Post</button>`:``}
        </header>

        <h3 class="post-title">${e.title}</h3>
        <p>${e.content}</p>
        ${e.image_url?`<img src="${e.image_url}" alt="Lampiran diskusi" class="post-image" />`:``}

        <div class="comments-box">
          ${r}
          <form class="inline-group comment-form" data-post-id="${e.id}">
            <label for="comment-${e.id}" class="sr-only">Tulis komentar</label>
            <input type="text" id="comment-${e.id}" name="comment" placeholder="Tulis komentar..." required />
            <button type="submit" class="btn-secondary">Kirim</button>
          </form>
        </div>
      </article>
    `}).join(``),u){let[e,t]=u.split(`:`),n=document.getElementById(`reply-${e}-${t}`);n&&n.focus()}}async function O(){let e=await fetch(`${t}/topics`);if(!e.ok)throw Error(`Gagal memuat topik.`);o=await e.json(),T()}async function k(){let e=new URLSearchParams;c!==`all`&&e.set(`topicId`,c),l&&e.set(`search`,l);let n=e.toString()?`?${e.toString()}`:``,r=await fetch(`${t}/posts${n}`);if(!r.ok)throw Error(`Gagal memuat postingan.`);let i=await r.json();s=await Promise.all(i.map(async e=>{let n=await fetch(`${t}/posts/${e.id}/comments`),r=n.ok?await n.json():[];return{...e,comments:r}})),D()}function A(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=n,r.readAsDataURL(e)})}d.addEventListener(`click`,async e=>{let t=e.target.closest(`.topic-btn`);t&&(c=t.dataset.topic,T(),await k())});var j=null;m.addEventListener(`input`,e=>{l=e.target.value.trim(),clearTimeout(j),j=setTimeout(()=>{k()},250)}),document.getElementById(`topicForm`).addEventListener(`submit`,async e=>{if(e.preventDefault(),!w())return;let n=document.getElementById(`newTopicName`),r=document.getElementById(`topicError`),a=n.value.trim();if(!a){r.textContent=`Nama topik wajib diisi.`;return}try{let e=await fetch(`${t}/topics`,{method:`POST`,headers:S(!0),body:JSON.stringify({name:a,created_by:i})}),o=await e.json();if(!e.ok){r.textContent=o.message||`Gagal menambah topik.`;return}r.textContent=``,n.value=``,await O()}catch{r.textContent=`Tidak dapat terhubung ke server.`}}),document.getElementById(`postForm`).addEventListener(`submit`,async e=>{if(e.preventDefault(),!w())return;let n=Number(f.value),r=document.getElementById(`postTitle`).value.trim(),a=document.getElementById(`postContent`).value.trim(),o=document.getElementById(`postImage`),s=document.getElementById(`postError`);if(!r||!a){s.textContent=`Judul dan isi diskusi tidak boleh kosong.`;return}let c=null;if(o.files.length>0){let e=o.files[0];if(![`image/jpeg`,`image/png`].includes(e.type)){s.textContent=`Format file harus gambar JPG atau PNG (video/audio tidak didukung).`;return}c=await A(e)}try{let o=await fetch(`${t}/posts`,{method:`POST`,headers:S(!0),body:JSON.stringify({topic_id:n,author:i,title:r,content:a,image_url:c})}),l=await o.json();if(!o.ok){s.textContent=l.message||`Gagal membuat diskusi.`;return}s.textContent=``,e.target.reset(),await k()}catch{s.textContent=`Tidak dapat terhubung ke server.`}}),p.addEventListener(`submit`,async e=>{if(e.target.classList.contains(`comment-form`)){if(e.preventDefault(),!w())return;let n=Number(e.target.dataset.postId),r=e.target.querySelector(`input`).value.trim();if(!r)return;(await fetch(`${t}/posts/${n}/comments`,{method:`POST`,headers:S(!0),body:JSON.stringify({author:i,text:r})})).ok&&await k();return}if(e.target.classList.contains(`reply-form`)){if(e.preventDefault(),!w())return;let n=Number(e.target.dataset.postId),r=Number(e.target.dataset.commentId),a=e.target.querySelector(`input`).value.trim();if(!a)return;(await fetch(`${t}/posts/${n}/comments`,{method:`POST`,headers:S(!0),body:JSON.stringify({author:i,text:a,parent_comment_id:r})})).ok&&(u=null,await k())}}),p.addEventListener(`click`,async e=>{let n=e.target.dataset.replyToggle;if(n){u=u===n?null:n,D();return}let r=e.target.dataset.deletePost;if(r){if(!w())return;(await fetch(`${t}/posts/${r}`,{method:`DELETE`,headers:S(!0),body:JSON.stringify({author:i})})).ok&&await k();return}let a=e.target.dataset.deleteComment;if(a){if(!w())return;(await fetch(`${t}/comments/${a}`,{method:`DELETE`,headers:S(!0),body:JSON.stringify({author:i})})).ok&&await k()}});async function M(){C();try{await O(),await k()}catch(e){console.error(e),p.innerHTML=`<div class="card"><p class="post-meta">Gagal memuat data dari server backend. Pastikan server berjalan dan konfigurasi API sudah benar.</p></div>`}}M();