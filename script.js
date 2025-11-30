// ---- Helper to show teacher-only sections ----
function showTeacherUploads() {
    if (!currentUser) return;
    const isTeacher = currentUser.role === 'teacher' || currentUser.role === 'admin';
    document.getElementById('syllabusUpload').style.display = isTeacher ? 'block' : 'none';
    document.getElementById('pastPaperUpload').style.display = isTeacher ? 'block' : 'none';
}

// ---- Fetch & render lists ----
async function fetchSyllabi(dept = '') {
    let url = 'http://localhost:3000/syllabi';
    if (dept) url += `?department=${encodeURIComponent(dept)}`;
    const res = await fetch(url); const list = await res.json();
    const container = document.getElementById('syllabusList');
    container.innerHTML = '';
    // show latest first
    list.slice().reverse().forEach(s => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
      <a href="${s.fileUrl}" target="_blank" rel="noopener">${s.title}</a>
      <div class="file-meta">Dept: ${s.department} • Version: ${s.version} • Uploaded: ${new Date(s.timestamp).toLocaleString()} • By: ${s.uploadedBy}</div>
    `;
        container.appendChild(div);
    });
}

async function fetchPastPapers(dept = '') {
    let url = 'http://localhost:3000/pastPapers';
    if (dept) url += `?department=${encodeURIComponent(dept)}`;
    const res = await fetch(url); const list = await res.json();
    const container = document.getElementById('pastPaperList');
    container.innerHTML = '';
    list.slice().reverse().forEach(p => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
      <a href="${p.fileUrl}" target="_blank" rel="noopener">${p.title}</a>
      <div class="file-meta">Dept: ${p.department} • Subject: ${p.subject} • Year: ${p.year} • Uploaded: ${new Date(p.timestamp).toLocaleString()} • By: ${p.uploadedBy}</div>
    `;
        container.appendChild(div);
    });
}

// ---- notifications ----
let unreadCount = 0;
async function fetchNotifications() {
    const res = await fetch('http://localhost:3000/notifications');
    const list = await res.json();
    renderNotifications(list);
    // set count
    unreadCount = list.length;
    updateNotifBadge();
}
function renderNotifications(list) {
    const ul = document.getElementById('notifList');
    ul.innerHTML = '';
    list.forEach(n => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${n.message}</strong><small>${new Date(n.timestamp).toLocaleString()}</small>`;
        ul.appendChild(li);
    });
}
function updateNotifBadge() {
    const badge = document.getElementById('notifCount');
    badge.textContent = unreadCount > 0 ? unreadCount : 0;
}

// Toggle dropdown
document.getElementById('notifBtn').addEventListener('click', () => {
    const dd = document.getElementById('notifDropdown');
    dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
    // when opened mark notifications as read (simple behavior)
    if (dd.style.display === 'block') {
        unreadCount = 0;
        updateNotifBadge();
    }
});

// ---- upload handlers for teacher ----
document.getElementById('uploadSyllabusBtn').addEventListener('click', async () => {
    const title = document.getElementById('syllabusTitle').value.trim();
    const version = document.getElementById('syllabusVersion').value.trim() || '1.0';
    const department = document.getElementById('syllabusDept').value;
    const file = document.getElementById('syllabusFile').files[0];
    if (!title || !file) return alert('Enter title and choose file');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('department', department);
    fd.append('version', version);
    fd.append('uploadedBy', currentUser.username);

    const res = await fetch('http://localhost:3000/uploadSyllabus', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok) {
        alert('Syllabus uploaded');
        document.getElementById('syllabusTitle').value = '';
        document.getElementById('syllabusFile').value = '';
        fetchSyllabi(currentUser.department);
    } else alert(data.message || 'Upload failed');
});

document.getElementById('uploadPaperBtn').addEventListener('click', async () => {
    const title = document.getElementById('paperTitle').value.trim();
    const year = document.getElementById('paperYear').value.trim();
    const subject = document.getElementById('paperSubject').value.trim();
    const department = document.getElementById('paperDept').value;
    const file = document.getElementById('paperFile').files[0];
    if (!title || !file || !year) return alert('Enter title, year and choose file');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('year', year);
    fd.append('subject', subject);
    fd.append('department', department);
    fd.append('uploadedBy', currentUser.username);

    const res = await fetch('http://localhost:3000/uploadPastPaper', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok) {
        alert('Past paper uploaded');
        document.getElementById('paperTitle').value = '';
        document.getElementById('paperFile').value = '';
        fetchPastPapers(currentUser.department);
    } else alert(data.message || 'Upload failed');
});

// ---- Socket real-time events ----
socket.on('syllabusUploaded', s => {
    // optional: toast
    alert(`New syllabus: ${s.title}`);
    // refresh list if same department or show all
    fetchSyllabi(currentUser && currentUser.department ? currentUser.department : '');
});
socket.on('pastPaperUploaded', p => {
    alert(`New past paper: ${p.title}`);
    fetchPastPapers(currentUser && currentUser.department ? currentUser.department : '');
});
socket.on('materialUploaded', m => {
    // refresh materials list if relevant (e.g., group selected)
    fetchMaterials(groupSelect.value);
});
socket.on('notification', n => {
    // prepend to notification list and increment badge
    const ul = document.getElementById('notifList');
    const li = document.createElement('li');
    li.innerHTML = `<strong>${n.message}</strong><small>${new Date(n.timestamp).toLocaleString()}</small>`;
    ul.prepend(li);
    unreadCount++;
    updateNotifBadge();
});
