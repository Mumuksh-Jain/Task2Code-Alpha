/* ============================================================
   SocialSpark – Frontend Application
   ============================================================ */

const API = '/api';

// ─── State ───────────────────────────────────────────────────
let currentUser = null;
let authToken   = null;
let activeCommentPostId = null;

// ─── Init ─────────────────────────────────────────────────────
(function init() {
  const saved = localStorage.getItem('ss_token');
  const user  = localStorage.getItem('ss_user');
  if (saved && user) {
    authToken   = saved;
    currentUser = JSON.parse(user);
    showApp();
  } else {
    showAuthScreen();
  }
})();

// ─── Screen helpers ───────────────────────────────────────────
function showAuthScreen() {
  document.getElementById('auth-screen').classList.add('active');
  document.getElementById('app-screen').classList.remove('active');
}

function showApp() {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');
  setFeedAvatar();
  showView('feed');
}

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const view = document.getElementById('view-' + name);
  if (view) view.classList.add('active');

  const navBtn = document.getElementById('nav-' + name);
  if (navBtn) navBtn.classList.add('active');

  if (name === 'feed')    loadFeed();
  if (name === 'explore') loadExplore();
  if (name === 'profile') loadOwnProfile();
}

// ─── Auth Tab Switch ──────────────────────────────────────────
function switchTab(tab) {
  ['login','register'].forEach(t => {
    document.getElementById(t + '-tab').classList.toggle('active', t === tab);
    document.getElementById(t + '-form').classList.toggle('active', t === tab);
  });
  document.getElementById('login-error').textContent    = '';
  document.getElementById('register-error').textContent = '';
}

// ─── Register ─────────────────────────────────────────────────
async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('register-btn');
  const err = document.getElementById('register-error');
  err.textContent = '';
  btn.disabled = true;

  const body = {
    username: document.getElementById('reg-username').value.trim(),
    email:    document.getElementById('reg-email').value.trim(),
    password: document.getElementById('reg-password').value,
  };

  const res = await apiPost('/auth/register', body, false);
  btn.disabled = false;

  if (res.error) { err.textContent = res.error; return; }

  saveSession(res.token, res.user);
  showToast('Welcome to SocialSpark! 🎉', 'success');
  showApp();
}

// ─── Login ────────────────────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('login-error');
  err.textContent = '';
  btn.disabled = true;

  const body = {
    email:    document.getElementById('login-email').value.trim(),
    password: document.getElementById('login-password').value,
  };

  const res = await apiPost('/auth/login', body, false);
  btn.disabled = false;

  if (res.error) { err.textContent = res.error; return; }

  saveSession(res.token, res.user);
  showToast('Welcome back, ' + res.user.username + '! 👋', 'success');
  showApp();
}

// ─── Logout ───────────────────────────────────────────────────
function handleLogout() {
  localStorage.removeItem('ss_token');
  localStorage.removeItem('ss_user');
  authToken   = null;
  currentUser = null;
  showAuthScreen();
  showToast('Logged out successfully.', 'success');
}

// ─── Session ──────────────────────────────────────────────────
function saveSession(token, user) {
  authToken   = token;
  currentUser = user;
  localStorage.setItem('ss_token', token);
  localStorage.setItem('ss_user', JSON.stringify(user));
}

// ─── Avatar helper ────────────────────────────────────────────
function setFeedAvatar() {
  const el = document.getElementById('feed-avatar');
  if (el && currentUser) el.textContent = currentUser.username[0].toUpperCase();
}

function makeAvatar(username, cls = '') {
  const colors = [
    'linear-gradient(135deg,#8b5cf6,#6d28d9)',
    'linear-gradient(135deg,#ec4899,#be185d)',
    'linear-gradient(135deg,#06b6d4,#0284c7)',
    'linear-gradient(135deg,#10b981,#059669)',
    'linear-gradient(135deg,#f59e0b,#d97706)',
  ];
  const idx = username.charCodeAt(0) % colors.length;
  return `<div class="avatar ${cls}" style="background:${colors[idx]}">${username[0].toUpperCase()}</div>`;
}

// ─── FEED ─────────────────────────────────────────────────────
async function loadFeed() {
  const container = document.getElementById('posts-container');
  container.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading posts…</p></div>`;

  const res = await apiGet('/posts');
  if (res.error) { container.innerHTML = `<p class="empty-state">Failed to load posts.</p>`; return; }

  const posts = res.posts || [];
  if (!posts.length) {
    container.innerHTML = `<div class="empty-state"><span class="empty-icon">📭</span>No posts yet. Be the first!</div>`;
    return;
  }
  container.innerHTML = posts.map(renderPost).join('');

  // Char counter
  const ta = document.getElementById('post-content');
  ta.addEventListener('input', () => {
    document.getElementById('char-count').textContent = ta.value.length;
  });

  loadSuggestedUsers();
}

function renderPost(post) {
  const isOwn   = currentUser && post.userId._id === currentUser._id;
  const liked   = currentUser && post.likes.includes(currentUser._id);
  const likeCount = post.likes.length;
  const date    = formatDate(post.createdAt);

  return `
    <div class="post-card" id="post-${post._id}">
      <div class="post-header">
        <div class="post-author" onclick="openUserProfile('${post.userId._id}')">
          ${makeAvatar(post.userId.username, 'avatar-sm')}
          <div class="post-author-info">
            <span class="post-author-name">@${post.userId.username}</span>
            <span class="post-date">${date}</span>
          </div>
        </div>
        ${isOwn ? `<button class="delete-btn" onclick="deletePost('${post._id}')">🗑 Delete</button>` : ''}
      </div>
      <div class="post-content">${escHtml(post.content)}</div>
      <div class="post-actions">
        <button class="action-btn ${liked ? 'liked' : ''}" id="like-btn-${post._id}" onclick="toggleLike('${post._id}')">
          ${liked ? '❤️' : '🤍'} <span id="like-count-${post._id}">${likeCount}</span>
        </button>
        <button class="action-btn" onclick="openComments('${post._id}')">
          💬 Comments
        </button>
      </div>
    </div>`;
}

// ─── Create Post ──────────────────────────────────────────────
async function createPost() {
  const ta  = document.getElementById('post-content');
  const btn = document.getElementById('create-post-btn');
  const content = ta.value.trim();

  if (!content) { showToast('Post cannot be empty.', 'error'); return; }

  btn.disabled = true;
  const res = await apiPost('/posts', { content });
  btn.disabled = false;

  if (res.error) { showToast(res.error, 'error'); return; }

  ta.value = '';
  document.getElementById('char-count').textContent = '0';
  showToast('Post created! ✨', 'success');

  // Prepend new post
  const container = document.getElementById('posts-container');
  const emptyState = container.querySelector('.empty-state');
  if (emptyState) container.innerHTML = '';
  container.insertAdjacentHTML('afterbegin', renderPost(res.post));
}

// ─── Delete Post ──────────────────────────────────────────────
async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  const res = await apiDelete('/posts/' + postId);
  if (res.error) { showToast(res.error, 'error'); return; }
  document.getElementById('post-' + postId)?.remove();
  showToast('Post deleted.', 'success');
}

// ─── Like Toggle ──────────────────────────────────────────────
async function toggleLike(postId) {
  if (!authToken) { showToast('Please log in to like posts.', 'error'); return; }
  const res = await apiPut('/posts/' + postId + '/like');
  if (res.error) { showToast(res.error, 'error'); return; }

  const btn   = document.getElementById('like-btn-' + postId);
  const count = document.getElementById('like-count-' + postId);
  if (!btn || !count) return;

  const current = parseInt(count.textContent, 10);
  if (res.liked) {
    btn.classList.add('liked');
    btn.innerHTML = `❤️ <span id="like-count-${postId}">${current + 1}</span>`;
  } else {
    btn.classList.remove('liked');
    btn.innerHTML = `🤍 <span id="like-count-${postId}">${Math.max(0, current - 1)}</span>`;
  }
}

// ─── Suggested Users ──────────────────────────────────────────
async function loadSuggestedUsers() {
  const el = document.getElementById('suggested-users');
  const res = await apiGet('/users');
  if (res.error || !res.users) { el.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem">Could not load suggestions.</p>'; return; }

  const others = res.users.filter(u => u._id !== currentUser?._id).slice(0, 5);
  if (!others.length) { el.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem">No users yet.</p>'; return; }

  el.innerHTML = others.map(u => `
    <div class="suggested-user" onclick="openUserProfile('${u._id}')">
      ${makeAvatar(u.username, 'avatar-sm')}
      <div class="suggested-user-info">
        <div class="suggested-username">@${u.username}</div>
        <div class="suggested-meta">${u.followers?.length || 0} followers</div>
      </div>
    </div>`).join('');
}

// ─── EXPLORE ──────────────────────────────────────────────────
async function loadExplore() {
  const el = document.getElementById('explore-users');
  el.innerHTML = `<div class="loading-state" style="grid-column:1/-1"><div class="spinner"></div><p>Loading…</p></div>`;

  const res = await apiGet('/users');
  if (res.error) { el.innerHTML = '<p class="empty-state" style="grid-column:1/-1">Failed to load users.</p>'; return; }

  const users = (res.users || []).filter(u => u._id !== currentUser?._id);
  if (!users.length) {
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><span class="empty-icon">👥</span>No other users yet.</div>`;
    return;
  }

  el.innerHTML = users.map(u => `
    <div class="user-card" onclick="openUserProfile('${u._id}')">
      ${makeAvatar(u.username, 'avatar-lg')}
      <div class="user-card-name">@${u.username}</div>
      ${u.bio ? `<div class="user-card-bio">${escHtml(u.bio)}</div>` : ''}
      <div class="user-card-stats">
        <div class="stat">
          <span class="stat-num">${u.followers?.length || 0}</span>
          <span class="stat-label">Followers</span>
        </div>
        <div class="stat">
          <span class="stat-num">${u.following?.length || 0}</span>
          <span class="stat-label">Following</span>
        </div>
      </div>
    </div>`).join('');
}

// ─── OWN PROFILE ──────────────────────────────────────────────
async function loadOwnProfile() {
  const el = document.getElementById('profile-content');
  el.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading profile…</p></div>`;

  const res = await apiGet('/users/' + currentUser._id);
  if (res.error) { el.innerHTML = '<p class="empty-state">Failed to load profile.</p>'; return; }

  const { user, posts } = res;
  el.innerHTML = renderProfilePage(user, posts, true);
}

// ─── OTHER USER PROFILE ───────────────────────────────────────
async function openUserProfile(userId) {
  if (userId === currentUser?._id) { showView('profile'); return; }

  // Activate view
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-user-profile').classList.add('active');

  const el = document.getElementById('user-profile-content');
  el.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading…</p></div>`;

  const res = await apiGet('/users/' + userId);
  if (res.error) { el.innerHTML = '<p class="empty-state">User not found.</p>'; return; }

  const { user, posts } = res;
  const isFollowing = user.followers.some(f => (f._id || f) === currentUser?._id);
  el.innerHTML = renderProfilePage(user, posts, false, isFollowing);
}

function renderProfilePage(user, posts, isOwn, isFollowing = false) {
  const followersCount = user.followers?.length || 0;
  const followingCount = user.following?.length || 0;
  const postsHtml = posts && posts.length
    ? posts.map(renderPost).join('')
    : `<div class="empty-state"><span class="empty-icon">📝</span>No posts yet.</div>`;

  const actionBtns = isOwn
    ? `<button class="btn btn-ghost btn-sm" onclick="openEditBio()">Edit Bio</button>`
    : `<button class="btn ${isFollowing ? 'btn-ghost' : 'btn-primary'} btn-sm"
          id="follow-btn-${user._id}"
          onclick="handleFollow('${user._id}', ${isFollowing})">
          ${isFollowing ? 'Unfollow' : 'Follow'}
       </button>`;

  return `
    <div class="profile-header">
      <div class="profile-info">
        ${makeAvatar(user.username, 'avatar-xl')}
        <div class="profile-details">
          <div class="profile-username">@${escHtml(user.username)}</div>
          <div class="profile-bio">${user.bio ? escHtml(user.bio) : 'No bio yet.'}</div>
          <div class="profile-stats">
            <div class="profile-stat">
              <span class="profile-stat-num">${posts?.length || 0}</span>
              <span class="profile-stat-label">Posts</span>
            </div>
            <div class="profile-stat">
              <span class="profile-stat-num" id="followers-count-${user._id}">${followersCount}</span>
              <span class="profile-stat-label">Followers</span>
            </div>
            <div class="profile-stat">
              <span class="profile-stat-num">${followingCount}</span>
              <span class="profile-stat-label">Following</span>
            </div>
          </div>
          <div class="profile-actions">${actionBtns}</div>
        </div>
      </div>
    </div>
    <div class="profile-section-title">Posts</div>
    <div class="profile-posts-grid">${postsHtml}</div>`;
}

// ─── Edit Bio ─────────────────────────────────────────────────
function openEditBio() {
  const bio = prompt('Enter your bio (max 200 characters):', currentUser.bio || '');
  if (bio === null) return;
  updateBio(bio.trim());
}

async function updateBio(bio) {
  const res = await apiPut('/users/profile', { bio });
  if (res.error) { showToast(res.error, 'error'); return; }
  currentUser.bio = bio;
  localStorage.setItem('ss_user', JSON.stringify(currentUser));
  showToast('Bio updated!', 'success');
  loadOwnProfile();
}

// ─── Follow / Unfollow ────────────────────────────────────────
async function handleFollow(userId, currentlyFollowing) {
  if (!authToken) { showToast('Please log in first.', 'error'); return; }
  const btn = document.getElementById('follow-btn-' + userId);
  if (btn) btn.disabled = true;

  const res = await apiPut('/users/' + userId + '/follow');
  if (btn) btn.disabled = false;
  if (res.error) { showToast(res.error, 'error'); return; }

  const nowFollowing = res.following;
  if (btn) {
    btn.textContent = nowFollowing ? 'Unfollow' : 'Follow';
    btn.className   = `btn ${nowFollowing ? 'btn-ghost' : 'btn-primary'} btn-sm`;
    btn.onclick     = () => handleFollow(userId, nowFollowing);
  }

  // Update follower count display
  const countEl = document.getElementById('followers-count-' + userId);
  if (countEl) {
    const cur = parseInt(countEl.textContent, 10);
    countEl.textContent = nowFollowing ? cur + 1 : Math.max(0, cur - 1);
  }

  // Update local currentUser following list
  if (nowFollowing) {
    if (!currentUser.following.includes(userId)) currentUser.following.push(userId);
  } else {
    currentUser.following = currentUser.following.filter(id => id !== userId);
  }
  localStorage.setItem('ss_user', JSON.stringify(currentUser));

  showToast(nowFollowing ? 'Followed! 🎉' : 'Unfollowed.', 'success');
}

// ─── COMMENTS MODAL ───────────────────────────────────────────
async function openComments(postId) {
  activeCommentPostId = postId;
  const modal   = document.getElementById('comment-modal');
  const listEl  = document.getElementById('comments-list');
  const inputEl = document.getElementById('comment-input-area');

  modal.classList.add('open');
  listEl.innerHTML = `<div class="loading-state-sm"><div class="spinner spinner-sm"></div></div>`;
  if (authToken) inputEl.style.display = 'flex'; else inputEl.style.display = 'none';

  const res = await apiGet('/comments/' + postId);
  if (res.error) { listEl.innerHTML = '<p style="color:var(--text-muted)">Failed to load comments.</p>'; return; }

  const comments = res.comments || [];
  if (!comments.length) {
    listEl.innerHTML = '<div class="empty-state" style="padding:24px"><span class="empty-icon">💬</span>No comments yet.</div>';
    return;
  }
  listEl.innerHTML = comments.map(renderComment).join('');
}

function renderComment(c) {
  const isOwn = currentUser && c.userId._id === currentUser._id;
  return `
    <div class="comment-item" id="comment-${c._id}">
      ${makeAvatar(c.userId.username, 'avatar-sm')}
      <div class="comment-body">
        <span class="comment-author">@${escHtml(c.userId.username)}</span>
        <div class="comment-text">${escHtml(c.content)}</div>
        <div class="comment-meta">
          <span class="comment-date">${formatDate(c.createdAt)}</span>
          ${isOwn ? `<button class="comment-delete" onclick="deleteComment('${c._id}')">🗑 Delete</button>` : ''}
        </div>
      </div>
    </div>`;
}

async function submitComment() {
  const input = document.getElementById('comment-input');
  const content = input.value.trim();
  if (!content) return;

  const res = await apiPost('/comments/' + activeCommentPostId, { content });
  if (res.error) { showToast(res.error, 'error'); return; }

  input.value = '';
  const listEl = document.getElementById('comments-list');
  const emptyState = listEl.querySelector('.empty-state');
  if (emptyState) listEl.innerHTML = '';
  listEl.insertAdjacentHTML('afterbegin', renderComment(res.comment));
  showToast('Comment added!', 'success');
}

async function deleteComment(commentId) {
  const res = await apiDelete('/comments/' + commentId);
  if (res.error) { showToast(res.error, 'error'); return; }
  document.getElementById('comment-' + commentId)?.remove();
  showToast('Comment deleted.', 'success');
}

function closeCommentModal(e) {
  if (e && e.target !== document.getElementById('comment-modal')) return;
  document.getElementById('comment-modal').classList.remove('open');
  activeCommentPostId = null;
  document.getElementById('comment-input').value = '';
}

// ─── API Helpers ──────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = 'Bearer ' + authToken;
    const res  = await fetch(API + path, { ...options, headers });
    const data = await res.json();
    if (!res.ok) return { error: data.message || 'Request failed.' };
    return data;
  } catch (err) {
    return { error: 'Network error. Is the server running?' };
  }
}

const apiGet    = (path)           => apiFetch(path);
const apiPost   = (path, body, auth = true) => apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
const apiPut    = (path, body = {}) => apiFetch(path, { method: 'PUT', body: JSON.stringify(body) });
const apiDelete = (path)           => apiFetch(path, { method: 'DELETE' });

// ─── Utilities ────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function formatDate(iso) {
  const d    = new Date(iso);
  const now  = new Date();
  const diff = now - d;
  if (diff < 60000)   return 'just now';
  if (diff < 3600000) return Math.floor(diff/60000) + 'm ago';
  if (diff < 86400000)return Math.floor(diff/3600000) + 'h ago';
  if (diff < 604800000)return Math.floor(diff/86400000) + 'd ago';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer;
function showToast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = 'toast ' + type + ' show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ─── Comment modal keyboard shortcut ─────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('comment-modal').classList.remove('open');
    activeCommentPostId = null;
  }
  if (e.key === 'Enter' && document.activeElement.id === 'comment-input') {
    submitComment();
  }
});
