// Admin Panel Logic - Smart API Base Detection
const apiBase = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port !== '5001'
    ? 'http://localhost:5001/api'
    : '/api';
let token = localStorage.getItem('adminToken');

document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        showDashboard();
    }

    // Particle Canvas System
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particles = [];
        const colors = ['#00d2ff', '#a855f7', '#3a7bd5', '#14b8a6'];

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.opacity = Math.random() * 0.5 + 0.2;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x > canvas.width) this.x = 0;
                if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0;
                if (this.y < 0) this.y = canvas.height;
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.opacity;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                // Add a small glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
            }
        }

        function init() {
            particles = [];
            for (let i = 0; i < 60; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        }

        init();
        animate();

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            init();
        });
    }

    // Reveal Animations on Scroll
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        reveals.forEach(el => {
            const windowHeight = window.innerHeight;
            const revealTop = el.getBoundingClientRect().top;
            const revealPoint = 100;
            if (revealTop < windowHeight - revealPoint) {
                el.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    const loginForm = document.getElementById('adminLoginForm');
    const addProjectForm = document.getElementById('addProjectForm');

    // Login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('adminUsername').value;
            const password = document.getElementById('adminPassword').value;

            try {
                const response = await fetch(`${apiBase}/admin/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();
                if (response.ok) {
                    token = data.token;
                    localStorage.setItem('adminToken', token);
                    showDashboard();
                } else {
                    const errorEl = document.getElementById('loginError');
                    errorEl.innerText = data.message;
                    errorEl.classList.add('shake');
                    setTimeout(() => errorEl.classList.remove('shake'), 500);
                }
            } catch (err) {
                console.error(err);
                document.getElementById('loginError').innerText = 'Server Error';
            }
        });
    }

    // Add Project
    if (addProjectForm) {
        addProjectForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const projectData = {
                title: document.getElementById('pTitle').value,
                description: document.getElementById('pDesc').value,
                technologies: document.getElementById('pTech').value,
                link: document.getElementById('pLink').value,
                image_url: document.getElementById('pImg').value
            };

            try {
                const response = await fetch(`${apiBase}/admin/projects`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(projectData)
                });

                if (response.ok) {
                    const modal = bootstrap.Modal.getInstance(document.getElementById('addProjectModal'));
                    modal.hide();
                    addProjectForm.reset();
                    loadAdminProjects();
                }
            } catch (err) { console.error(err); }
        });
    }
});

function showDashboard() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('dashboard-section').style.display = 'block';
    loadAdminProjects();
    loadMessages();
    applyTilt();
}

function showSection(section) {
    document.getElementById('projects-man-section').style.display = section === 'projects-man' ? 'block' : 'none';
    document.getElementById('messages-man-section').style.display = section === 'messages-man' ? 'block' : 'none';

    // Update active link in sidebar
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        if (link.getAttribute('onclick').includes(section)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

async function loadAdminProjects() {
    try {
        const response = await fetch(`${apiBase}/projects`);
        const projects = await response.json();
        document.getElementById('stat-projects').innerText = projects.length;

        const list = document.getElementById('admin-projects-list');
        list.innerHTML = projects.map(p => {
            const thumb = p.image_url || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=200';
            return `
            <tr class="align-middle admin-table-row border-bottom border-secondary border-opacity-10">
                <td class="py-2 ps-4">
                    <div class="admin-thumb-container">
                        <img src="../${p.image_url || 'img/project-default.png'}" alt="thumb" class="admin-table-thumb" onerror="this.src='https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=200'">
                        <div class="thumb-glow"></div>
                    </div>
                </td>
                <td class="py-2">
                    <div class="fw-bold text-white small">${p.title}</div>
                    <div class="d-flex align-items-center gap-2 mt-1">
                        <span class="status-badge live" style="font-size: 0.6rem; padding: 1px 6px;">Live</span>
                        <span class="text-muted extra-small uppercase tracking-widest" style="font-size: 0.55rem;">ID: #${p.id}</span>
                    </div>
                </td>
                <td class="text-muted">
                    <div class="d-flex flex-wrap gap-2">
                        ${p.technologies.split(',').map(t => `<span class="skill-badge">${t.trim()}</span>`).join('')}
                    </div>
                </td>
                <td class="pe-4 text-end">
                    <div class="d-flex justify-content-end gap-2">
                        <button class="btn btn-sm btn-outline-warning rounded-pill px-3 py-1 fw-bold tracking-widest text-uppercase shadow-glow" style="font-size: 0.6rem;" onclick="alert('Module optimization engaged (ID: ${p.id})')" title="Re-optimize">
                            <i class="fas fa-bolt me-1"></i> OPT
                        </button>
                        <button class="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 fw-bold tracking-widest text-uppercase shadow-glow" style="font-size: 0.6rem;" onclick="deleteProject(${p.id})" title="Decommission Artifact">
                            <i class="fas fa-trash-alt me-1"></i> DEL
                        </button>
                    </div>
                </td>
            </tr>
            `;
        }).join('');
    } catch (err) { console.error(err); }
}

async function loadMessages() {
    try {
        const response = await fetch(`${apiBase}/admin/messages`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const messages = await response.json();
        if (!Array.isArray(messages)) return;
        document.getElementById('stat-messages').innerText = messages.length;

        const list = document.getElementById('admin-messages-list');
        list.innerHTML = messages.map(m => `
            <div class="col-md-6 mb-4">
                <div class="glass-card-l7 border-primary border-opacity-25 h-100 p-4 tilt-card" data-tilt>
                    <div class="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-primary border-opacity-25">
                        <div>
                            <h5 class="text-white mb-1 fw-bold">${m.name}</h5>
                            <p class="text-primary extra-small mb-0 uppercase tracking-widest"><i class="fas fa-clock me-1"></i>${new Date(m.timestamp).toLocaleString()}</p>
                        </div>
                        <div class="btn-group">
                            <a href="mailto:${m.email}" class="btn btn-sm btn-outline-primary border-0 rounded-circle p-2" title="Reply via Email"><i class="fas fa-reply"></i></a>
                        </div>
                    </div>
                    <div class="mb-4">
                        <p class="text-muted fs-xs mb-2 uppercase tracking-tighter">Source Identity</p>
                        <p class="text-info small mb-0"><i class="fas fa-fingerprint me-2"></i>${m.email}</p>
                    </div>
                    <div>
                        <p class="text-muted fs-xs mb-2 uppercase tracking-tighter">Transmitted Message</p>
                        <p class="text-white-50 small mb-0 lh-lg">${m.message}</p>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) { console.error(err); }
}

async function deleteProject(id) {
    if (!confirm('Permanent delete? This cannot be undone.')) return;
    try {
        const response = await fetch(`${apiBase}/admin/projects/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) loadAdminProjects();
    } catch (err) { console.error(err); }
}

function logout() {
    localStorage.removeItem('adminToken');
    window.location.reload();
}

function applyTilt() {
    const cards = document.querySelectorAll('.tilt-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * 10;
            const rotateY = ((centerX - x) / centerX) * -10;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}
