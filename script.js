// State Management
let students = JSON.parse(localStorage.getItem('cu_students')) || [];
let complaints = JSON.parse(localStorage.getItem('cu_complaints')) || [];
let leaves = JSON.parse(localStorage.getItem('cu_leaves')) || [];

const totalRooms = 20; // Example: Rooms 101 to 120

// Navigation Logic
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        navBtns.forEach(b => b.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        // Add to clicked
        btn.classList.add('active');
        const target = btn.getAttribute('data-target');
        document.getElementById(target).classList.add('active');
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.remove('open');
        }
    });
});

// Mobile Sidebar Toggle
document.getElementById('open-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
});
document.getElementById('close-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
});

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    if (isDark) {
        document.body.removeAttribute('data-theme');
        themeToggle.textContent = '🌙 Dark Mode';
    } else {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.textContent = '☀️ Light Mode';
    }
});

// Init App
function init() {
    updateDashboard();
    populateRoomSelect();
    renderStudents();
    renderRooms();
    renderMessMenu();
    renderComplaints();
    renderLeaves();
    renderNotices();
}

// Save to LocalStorage
function saveData() {
    localStorage.setItem('cu_students', JSON.stringify(students));
    localStorage.setItem('cu_complaints', JSON.stringify(complaints));
    localStorage.setItem('cu_leaves', JSON.stringify(leaves));
    updateDashboard();
    renderRooms();
}

// Dashboard
function updateDashboard() {
    document.getElementById('stat-students').textContent = students.length;
    document.getElementById('stat-rooms').textContent = totalRooms - students.length;
    document.getElementById('stat-complaints').textContent = complaints.length;
    document.getElementById('stat-leaves').textContent = leaves.length;
}

// Students Logic
function populateRoomSelect() {
    const select = document.getElementById('student-room');
    select.innerHTML = '<option value="">Select Room</option>';
    
    const occupiedRooms = students.map(s => s.room);
    
    for (let i = 101; i <= 101 + totalRooms - 1; i++) {
        if (!occupiedRooms.includes(i.toString())) {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = `Room ${i}`;
            select.appendChild(opt);
        }
    }
}

document.getElementById('add-student-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('student-name').value;
    const roll = document.getElementById('student-roll').value;
    const course = document.getElementById('student-course').value;
    const room = document.getElementById('student-room').value;
    
    if (students.some(s => s.roll === roll)) {
        alert("Student with this roll number already exists!");
        return;
    }
    
    students.push({ name, roll, course, room });
    saveData();
    renderStudents();
    populateRoomSelect();
    e.target.reset();
});

function renderStudents(data = students) {
    const tbody = document.getElementById('students-tbody');
    tbody.innerHTML = '';
    
    data.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.roll}</td>
            <td>${s.name}</td>
            <td>${s.course}</td>
            <td>${s.room}</td>
            <td><button class="btn-delete" onclick="deleteStudent('${s.roll}')">Remove</button></td>
        `;
        tbody.appendChild(tr);
    });
}

window.deleteStudent = function(roll) {
    if(confirm("Remove student from hostel?")) {
        students = students.filter(s => s.roll !== roll);
        saveData();
        renderStudents();
        populateRoomSelect();
    }
}

document.getElementById('search-student').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = students.filter(s => 
        s.name.toLowerCase().includes(term) || 
        s.room.includes(term) ||
        s.roll.toLowerCase().includes(term)
    );
    renderStudents(filtered);
});

// Rooms Logic
function renderRooms() {
    const grid = document.getElementById('rooms-grid');
    grid.innerHTML = '';
    const occupiedRooms = students.map(s => s.room);
    
    for (let i = 101; i <= 101 + totalRooms - 1; i++) {
        const isOccupied = occupiedRooms.includes(i.toString());
        const studentObj = students.find(s => s.room === i.toString());
        
        const card = document.createElement('div');
        card.className = `room-card ${isOccupied ? 'occupied' : 'available'}`;
        
        card.innerHTML = `
            <h3>Room ${i}</h3>
            <span class="status-badge ${isOccupied ? 'bg-danger' : 'bg-success'}">
                ${isOccupied ? 'Occupied' : 'Available'}
            </span>
            ${isOccupied ? `<p style="margin-top:10px; font-size:0.8rem">${studentObj.name}</p>` : ''}
        `;
        grid.appendChild(card);
    }
}

// Complaints Logic
document.getElementById('complaint-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const room = document.getElementById('comp-room').value;
    const type = document.getElementById('comp-type').value;
    const desc = document.getElementById('comp-desc').value;
    const date = new Date().toLocaleDateString();
    
    complaints.push({ room, type, desc, date });
    saveData();
    renderComplaints();
    e.target.reset();
});

function renderComplaints() {
    const list = document.getElementById('complaints-list');
    list.innerHTML = '';
    
    if (complaints.length === 0) {
        list.innerHTML = '<p class="text-muted">No active complaints.</p>';
        return;
    }
    
    complaints.forEach((c, idx) => {
        const div = document.createElement('div');
        div.className = 'card-item';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                <span style="font-weight:bold; color:var(--primary)">Room ${c.room} - ${c.type}</span>
                <button onclick="resolveComplaint(${idx})" class="btn-delete" style="background:var(--success)">Resolve</button>
            </div>
            <p>${c.desc}</p>
            <small style="color:var(--text-muted)">Reported on: ${c.date}</small>
        `;
        list.appendChild(div);
    });
}

window.resolveComplaint = function(index) {
    complaints.splice(index, 1);
    saveData();
    renderComplaints();
}

// Leave Logic
document.getElementById('leave-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const roll = document.getElementById('leave-roll').value;
    const from = document.getElementById('leave-from').value;
    const to = document.getElementById('leave-to').value;
    const reason = document.getElementById('leave-reason').value;
    
    const student = students.find(s => s.roll === roll);
    if(!student) {
        alert("Student not found!"); return;
    }
    
    leaves.push({ name: student.name, roll, from, to, reason });
    saveData();
    renderLeaves();
    e.target.reset();
});

function renderLeaves() {
    const list = document.getElementById('leave-list');
    list.innerHTML = '';
    if(leaves.length === 0) {
        list.innerHTML = '<p class="text-muted">No pending leave requests.</p>'; return;
    }
    leaves.forEach((l, idx) => {
        list.innerHTML += `
            <div class="card-item">
                <div style="display:flex; justify-content:space-between">
                    <h4>${l.name} (${l.roll})</h4>
                    <button onclick="approveLeave(${idx})" class="btn-delete" style="background:var(--primary)">Approve</button>
                </div>
                <p><strong>From:</strong> ${l.from} <strong>To:</strong> ${l.to}</p>
                <p><strong>Reason:</strong> ${l.reason}</p>
            </div>
        `;
    });
}

window.approveLeave = function(index) {
    leaves.splice(index, 1);
    saveData();
    renderLeaves();
}

// Static Data Renderers
function renderMessMenu() {
    const menu = [
        { day: 'Monday', bf: 'Aloo Paratha', lunch: 'Rajma Rice', dinner: 'Paneer Masala' },
        { day: 'Tuesday', bf: 'Poha', lunch: 'Chole Bhature', dinner: 'Dal Makhani' },
        { day: 'Wednesday', bf: 'Idli Sambar', lunch: 'Kadi Rice', dinner: 'Chicken / Mix Veg' },
        { day: 'Thursday', bf: 'Sandwich', lunch: 'Dal Fry', dinner: 'Matar Paneer' },
        { day: 'Friday', bf: 'Upma', lunch: 'Veg Biryani', dinner: 'Egg Curry / Kofta' },
        { day: 'Saturday', bf: 'Dosa', lunch: 'Khichdi', dinner: 'Pav Bhaji' },
        { day: 'Sunday', bf: 'Puri Sabji', lunch: 'Special Thali', dinner: 'Fried Rice' }
    ];
    
    const container = document.getElementById('mess-container');
    menu.forEach(m => {
        container.innerHTML += `
            <div class="mess-day">
                <h3 style="color:var(--primary)">${m.day}</h3>
                <ul>
                    <li><strong>Breakfast:</strong> ${m.bf}</li>
                    <li><strong>Lunch:</strong> ${m.lunch}</li>
                    <li><strong>Dinner:</strong> ${m.dinner}</li>
                </ul>
            </div>
        `;
    });
}

function renderNotices() {
    const notices = [
        "Hostel fees for next semester must be paid by 30th May.",
        "Night curfew timings strictly enforced from 10:00 PM.",
        "Maintenance work in Block B tomorrow from 10 AM to 2 PM."
    ];
    
    const list = document.getElementById('notices-list');
    notices.forEach(n => {
        list.innerHTML += `<div class="card-item"><p>📢 ${n}</p></div>`;
    });
}

window.addEventListener('DOMContentLoaded', init);
