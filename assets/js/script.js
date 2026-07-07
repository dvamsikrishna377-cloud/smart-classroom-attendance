/**
 * Hybrid AI-Based Smart Classroom Attendance System
 * Core Javascript Business Logic & Database Connection (Local Storage)
 */

// Initialize Database & Mock Data on Page Load
document.addEventListener("DOMContentLoaded", () => {
    initDatabase();
    setupTheme();
    renderCommonComponents();
    applyRouteGuards();
});

// ==========================================
// 1. DATABASE & STATE MANAGEMENT (Local Storage)
// ==========================================

function initDatabase() {
    // Check if DB is already initialized
    if (localStorage.getItem("attendance_db_initialized")) {
        return;
    }

    // Default User Accounts
    const defaultUsers = [
        {
            id: "ADM001",
            name: "Dr. Robert Smith",
            email: "admin@example.com",
            password: "admin123",
            role: "admin",
            photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
            class: "None"
        },
        {
            id: "STU101",
            name: "John Doe",
            email: "student@example.com",
            password: "student123",
            role: "student",
            photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
            class: "B.Tech CSE - Sec A"
        },
        {
            id: "STU102",
            name: "Alice Cooper",
            email: "alice@example.com",
            password: "student123",
            role: "student",
            photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
            class: "B.Tech CSE - Sec A"
        },
        {
            id: "STU103",
            name: "Bob Marley",
            email: "bob@example.com",
            password: "student123",
            role: "student",
            photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
            class: "B.Tech CSE - Sec B"
        },
        {
            id: "STU104",
            name: "Emily Watson",
            email: "emily@example.com",
            password: "student123",
            role: "student",
            photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
            class: "B.Tech CSE - Sec B"
        }
    ];

    // Default Attendance Data for the past few days to make analytics charts look great
    const defaultAttendance = [
        // STU101 - John Doe
        { id: "ATT001", studentId: "STU101", studentName: "John Doe", class: "B.Tech CSE - Sec A", date: getOffsetDate(-3), time: "09:05:12", status: "Present", method: "QR Code Scan" },
        { id: "ATT002", studentId: "STU101", studentName: "John Doe", class: "B.Tech CSE - Sec A", date: getOffsetDate(-2), time: "09:12:45", status: "Late", method: "Manual by Admin" },
        { id: "ATT003", studentId: "STU101", studentName: "John Doe", class: "B.Tech CSE - Sec A", date: getOffsetDate(-1), time: "09:02:18", status: "Present", method: "QR Code Scan" },
        // STU102 - Alice Cooper
        { id: "ATT004", studentId: "STU102", studentName: "Alice Cooper", class: "B.Tech CSE - Sec A", date: getOffsetDate(-3), time: "09:01:50", status: "Present", method: "QR Code Scan" },
        { id: "ATT005", studentId: "STU102", studentName: "Alice Cooper", class: "B.Tech CSE - Sec A", date: getOffsetDate(-2), time: "09:04:10", status: "Present", method: "QR Code Scan" },
        { id: "ATT006", studentId: "STU102", studentName: "Alice Cooper", class: "B.Tech CSE - Sec A", date: getOffsetDate(-1), time: "", status: "Absent", method: "System Generated" },
        // STU103 - Bob Marley
        { id: "ATT007", studentId: "STU103", studentName: "Bob Marley", class: "B.Tech CSE - Sec B", date: getOffsetDate(-3), time: "10:05:00", status: "Present", method: "QR Code Scan" },
        { id: "ATT008", studentId: "STU103", studentName: "Bob Marley", class: "B.Tech CSE - Sec B", date: getOffsetDate(-2), time: "", status: "Absent", method: "System Generated" },
        { id: "ATT009", studentId: "STU103", studentName: "Bob Marley", class: "B.Tech CSE - Sec B", date: getOffsetDate(-1), time: "10:14:22", status: "Late", method: "QR Code Scan" },
        // STU104 - Emily Watson
        { id: "ATT010", studentId: "STU104", studentName: "Emily Watson", class: "B.Tech CSE - Sec B", date: getOffsetDate(-3), time: "10:02:15", status: "Present", method: "QR Code Scan" },
        { id: "ATT011", studentId: "STU104", studentName: "Emily Watson", class: "B.Tech CSE - Sec B", date: getOffsetDate(-2), time: "10:04:30", status: "Present", method: "QR Code Scan" },
        { id: "ATT012", studentId: "STU104", studentName: "Emily Watson", class: "B.Tech CSE - Sec B", date: getOffsetDate(-1), time: "10:01:05", status: "Present", method: "QR Code Scan" }
    ];

    localStorage.setItem("users", JSON.stringify(defaultUsers));
    localStorage.setItem("attendance", JSON.stringify(defaultAttendance));
    localStorage.setItem("activeQr", JSON.stringify(null));
    localStorage.setItem("attendance_db_initialized", "true");
    console.log("Database initialized and pre-seeded with sample data.");
}

// Utility to generate dynamic ISO dates offset from today
function getOffsetDate(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split("T")[0];
}

// Global functions for getting/setting data
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function setUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function getAttendance() {
    return JSON.parse(localStorage.getItem("attendance")) || [];
}

function setAttendance(attendance) {
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

function getActiveQr() {
    return JSON.parse(localStorage.getItem("activeQr"));
}

function setActiveQr(qrData) {
    localStorage.setItem("activeQr", JSON.stringify(qrData));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function setCurrentUser(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
}

// ==========================================
// 2. AUTHENTICATION & LOGIN LOGIC
// ==========================================

function login(email, password, expectedRole) {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
        alert("Invalid Email or Password!");
        return false;
    }

    if (user.role !== expectedRole) {
        alert(`This account is not registered as a ${expectedRole.toUpperCase()}!`);
        return false;
    }

    setCurrentUser(user);
    
    // Redirect based on role
    if (user.role === "admin") {
        window.location.href = "admin-dashboard.html";
    } else {
        window.location.href = "student-dashboard.html";
    }
    return true;
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Protect pages based on roles
function applyRouteGuards() {
    const path = window.location.pathname.split("/").pop();
    const currentUser = getCurrentUser();

    // Pages that require Admin auth
    const adminPages = ["admin-dashboard.html", "students.html", "generate-qr.html", "attendance-report.html"];
    // Pages that require Student auth
    const studentPages = ["student-dashboard.html", "scan-qr.html"];
    // Pages that require general auth
    const authPages = ["profile.html"];

    if (adminPages.includes(path)) {
        if (!currentUser) {
            window.location.href = "login.html";
        } else if (currentUser.role !== "admin") {
            window.location.href = "student-dashboard.html";
        }
    } else if (studentPages.includes(path)) {
        if (!currentUser) {
            window.location.href = "login.html";
        } else if (currentUser.role !== "student") {
            window.location.href = "admin-dashboard.html";
        }
    } else if (authPages.includes(path)) {
        if (!currentUser) {
            window.location.href = "login.html";
        }
    } else if (path === "login.html" && currentUser) {
        // Redirect away from login if already logged in
        if (currentUser.role === "admin") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "student-dashboard.html";
        }
    }
}

// ==========================================
// 3. COMMON INTERFACE COMPONENTS (Navbar/Footer)
// ==========================================

function renderCommonComponents() {
    const navbarContainer = document.getElementById("navbar-container");
    const footerContainer = document.getElementById("footer-container");
    const currentUser = getCurrentUser();

    if (navbarContainer) {
        let navLinksHTML = `
            <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
            <li class="nav-item"><a class="nav-link" href="about.html">About Project</a></li>
            <li class="nav-item"><a class="nav-link" href="contact.html">Contact Us</a></li>
        `;

        if (currentUser) {
            if (currentUser.role === "admin") {
                navLinksHTML += `
                    <li class="nav-item"><a class="nav-link" href="admin-dashboard.html">Dashboard</a></li>
                    <li class="nav-item"><a class="nav-link" href="students.html">Manage Students</a></li>
                    <li class="nav-item"><a class="nav-link" href="generate-qr.html">Generate QR</a></li>
                    <li class="nav-item"><a class="nav-link" href="attendance-report.html">Attendance Report</a></li>
                `;
            } else {
                navLinksHTML += `
                    <li class="nav-item"><a class="nav-link" href="student-dashboard.html">Dashboard</a></li>
                    <li class="nav-item"><a class="nav-link" href="scan-qr.html">Scan QR</a></li>
                `;
            }
        }

        let userAreaHTML = `
            <a href="login.html" class="btn btn-primary-grad">Login</a>
        `;

        if (currentUser) {
            userAreaHTML = `
                <div class="dropdown">
                    <div class="user-badge dropdown-toggle" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <img src="${currentUser.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" alt="${currentUser.name}">
                        <span>${currentUser.name.split(' ')[0]}</span>
                    </div>
                    <ul class="dropdown-menu dropdown-menu-end glass-card p-2 border shadow-lg">
                        <li><a class="dropdown-item py-2 px-3 rounded text-primary-light" href="profile.html"><i class="bi bi-person-circle me-2"></i>My Profile</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><button class="dropdown-item py-2 px-3 rounded text-danger" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
                    </ul>
                </div>
            `;
        }

        navbarContainer.innerHTML = `
            <nav class="navbar navbar-expand-lg fixed-top">
                <div class="container">
                    <a class="navbar-brand d-flex align-items-center gap-2" href="index.html">
                        <i class="bi bi-qr-code-scan fs-3 text-primary"></i>
                        <span>SmartAttendance</span>
                    </a>
                    <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                        <i class="bi bi-list fs-2 text-primary"></i>
                    </button>
                    <div class="collapse navbar-collapse" id="navbarNav">
                        <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-1">
                            ${navLinksHTML}
                        </ul>
                        <div class="d-flex align-items-center gap-3">
                            <!-- Theme Switcher Toggle -->
                            <div class="theme-switch-wrapper me-1">
                                <label class="theme-switch" for="theme-checkbox">
                                    <input type="checkbox" id="theme-checkbox" />
                                    <div class="slider"></div>
                                </label>
                                <span class="ms-2 d-none d-lg-inline text-secondary fs-7"><i class="bi bi-moon-stars-fill"></i></span>
                            </div>
                            ${userAreaHTML}
                        </div>
                    </div>
                </div>
            </nav>
        `;

        // Highlight active link
        const currentPath = window.location.pathname.split("/").pop() || "index.html";
        const navLinks = navbarContainer.querySelectorAll(".nav-link");
        navLinks.forEach(link => {
            if (link.getAttribute("href") === currentPath) {
                link.classList.add("active");
            }
        });

        // Setup theme checkbox state
        const themeCheckbox = document.getElementById("theme-checkbox");
        if (themeCheckbox) {
            themeCheckbox.checked = document.body.classList.contains("dark-mode");
            themeCheckbox.addEventListener("change", function () {
                toggleTheme(this.checked);
            });
        }
    }

    if (footerContainer) {
        footerContainer.innerHTML = `
            <footer>
                <div class="container text-center">
                    <div class="row">
                        <div class="col-md-6 text-md-start mb-3 mb-md-0">
                            <h5 class="fw-bold mb-2 text-primary-grad">Smart Classroom Attendance System</h5>
                            <p class="text-secondary mb-0">A Hybrid AI-Based platform featuring time-limited QR codes and analytical dashboards for seamless student attendance tracking.</p>
                        </div>
                        <div class="col-md-6 text-md-end d-flex flex-column align-items-md-end justify-content-center">
                            <p class="mb-1 text-secondary">B.Tech CSE Mini Project - Academic Session 2026</p>
                            <p class="text-secondary mb-0">&copy; ${new Date().getFullYear()} SmartAttendance. Built with Bootstrap 5 & Local Storage.</p>
                        </div>
                    </div>
                </div>
            </footer>
        `;
    }
}

// ==========================================
// 4. THEME CONTROL
// ==========================================

function setupTheme() {
    const currentTheme = localStorage.getItem("theme") || "light";
    if (currentTheme === "dark") {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }
}

function toggleTheme(isDark) {
    if (isDark) {
        document.body.classList.add("dark-mode");
        localStorage.setItem("theme", "dark");
    } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem("theme", "light");
    }
}

// ==========================================
// 5. STUDENT CRUD OPERATIONS (Admin Side)
// ==========================================

function addStudent(name, email, rollNo, password, studentClass) {
    const users = getUsers();
    
    // Check if ID or Email already exists
    if (users.some(u => u.id === rollNo || u.email.toLowerCase() === email.toLowerCase())) {
        alert("Student with this Roll Number or Email already exists!");
        return false;
    }

    const newStudent = {
        id: rollNo,
        name: name,
        email: email,
        password: password || "student123", // Default password
        role: "student",
        photo: `https://api.dicebear.com/7.x/adventurer/svg?seed=${rollNo}`, // Fun unique placeholder avatar
        class: studentClass
    };

    users.push(newStudent);
    setUsers(users);
    return true;
}

function editStudent(rollNo, updatedData) {
    const users = getUsers();
    const index = users.findIndex(u => u.id === rollNo && u.role === "student");

    if (index === -1) {
        return false;
    }

    users[index] = { ...users[index], ...updatedData };
    setUsers(users);
    return true;
}

function deleteStudent(rollNo) {
    let users = getUsers();
    const filterUsers = users.filter(u => !(u.id === rollNo && u.role === "student"));
    
    if (users.length === filterUsers.length) {
        return false;
    }
    
    setUsers(filterUsers);

    // Clean up related attendance records as well
    let attendance = getAttendance();
    attendance = attendance.filter(a => a.studentId !== rollNo);
    setAttendance(attendance);
    
    return true;
}

// ==========================================
// 6. QR CODE GENERATION & EXPRIATION LOGIC
// ==========================================

function generateTimeLimitedToken(className, durationMinutes = 5) {
    const token = "TOKEN-" + Math.floor(100000 + Math.random() * 900000) + "-" + Date.now();
    const expiresAt = Date.now() + (durationMinutes * 60 * 1000);

    const qrData = {
        token: token,
        class: className,
        createdAt: Date.now(),
        expiresAt: expiresAt
    };

    setActiveQr(qrData);
    return qrData;
}

function validateQrToken(token) {
    const activeQr = getActiveQr();
    
    if (!activeQr) {
        return { valid: false, message: "No active QR Code found." };
    }

    if (activeQr.token !== token) {
        return { valid: false, message: "Invalid or outdated QR Code." };
    }

    if (Date.now() > activeQr.expiresAt) {
        return { valid: false, message: "QR Code has expired!" };
    }

    return { valid: true, class: activeQr.class };
}

// ==========================================
// 7. ATTENDANCE LOGIC
// ==========================================

function markStudentAttendance(studentId, token) {
    const validation = validateQrToken(token);
    
    if (!validation.valid) {
        return { success: false, message: validation.message };
    }

    const users = getUsers();
    const student = users.find(u => u.id === studentId && u.role === "student");

    if (!student) {
        return { success: false, message: "Student account not found." };
    }

    // Verify if student belongs to the class the QR code is generated for
    if (student.class !== validation.class) {
        return { success: false, message: `Access denied. This QR code is generated for class '${validation.class}', but you belong to '${student.class}'.` };
    }

    const todayDate = new Date().toISOString().split("T")[0];
    const attendanceRecords = getAttendance();

    // Check if attendance already marked today for this student
    const alreadyMarked = attendanceRecords.some(r => r.studentId === studentId && r.date === todayDate);
    if (alreadyMarked) {
        return { success: false, message: "Attendance has already been marked for today!" };
    }

    const now = new Date();
    const timeString = now.toTimeString().split(" ")[0]; // HH:MM:SS

    const newRecord = {
        id: "ATT-" + Math.floor(100000 + Math.random() * 900000),
        studentId: student.id,
        studentName: student.name,
        class: student.class,
        date: todayDate,
        time: timeString,
        status: "Present",
        method: "QR Code Scan"
    };

    attendanceRecords.push(newRecord);
    setAttendance(attendanceRecords);

    return { success: true, record: newRecord };
}
