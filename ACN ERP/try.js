let isLoggedIn = false;
let employees = [];
const BACKEND_URL = "http://127.0.0.1:5000/api";

function showSection(section) {
  document.getElementById("homeSection").classList.add("hidden");
  document.getElementById("loginSection").classList.add("hidden");
  document.getElementById("registerSection").classList.add("hidden");
  document.getElementById("emsSection").classList.add("hidden");

  if (section === "home")
    document.getElementById("homeSection").classList.remove("hidden");
  if (section === "login")
    document.getElementById("loginSection").classList.remove("hidden");
  if (section === "register")
    document.getElementById("registerSection").classList.remove("hidden");
  if (section === "ems")
    document.getElementById("emsSection").classList.remove("hidden");
}

function checkAccessAndRedirect() {
  if (isLoggedIn) {
    showSection("ems");
  } else {
    alert("🔒 Please login first. Use Username: admin & Password: admin123");
    showSection("login");
  }
}

// 1. REGISTER ADMIN
document
  .getElementById("registerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("regUsername").value.trim();
    const password = document.getElementById("regPassword").value;

    try {
      let response = await fetch(`${BACKEND_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      let data = await response.json();
      if (data.success) {
        alert("✅ " + data.message);
        document.getElementById("registerForm").reset();
        showSection("login");
      } else {
        alert("❌ " + data.message);
      }
    } catch (error) {
      alert("Backend server is not connected !");
    }
  });

// 2. LOGIN ADMIN
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  try {
    let response = await fetch(`${BACKEND_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    let data = await response.json();
    if (response.ok) {
      isLoggedIn = true;
      alert("🔑 Login successful!");
      document.getElementById("loginNavBtn").classList.add("hidden");
      document.getElementById("logoutNavBtn").classList.remove("hidden");
      document.getElementById("loginForm").reset();
      await loadEmployees(); // Load staff data from python
      showSection("ems");
    } else {
      alert("❌ " + data.message);
    }
  } catch (error) {
    alert("Backend server is not connected!");
  }
});

function logout() {
  isLoggedIn = false;
  alert("🔒 Logged out successfully.");
  document.getElementById("loginNavBtn").classList.remove("hidden");
  document.getElementById("logoutNavBtn").classList.add("hidden");
  resetFormState();
  showSection("home");
}

// 3. FETCH EMPLOYEES FROM PYTHON
async function loadEmployees() {
  try {
    let response = await fetch(`${BACKEND_URL}/employees`);
    employees = await response.json();
    renderTable();
  } catch (error) {
    console.error("Error loading employees", error);
  }
}

function renderTable() {
  const tableBody = document.getElementById("employeeTableBody");
  const searchQuery = document.getElementById("searchBar").value.toLowerCase();
  const filterDept = document.getElementById("filterDept").value;

  tableBody.innerHTML = "";

  let filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery) ||
      emp.role.toLowerCase().includes(searchQuery);
    const matchesDept = filterDept === "All" || emp.dept === filterDept;
    return matchesSearch && matchesDept;
  });

  if (filteredEmployees.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-400 font-medium bg-slate-50/50">No matching records found.</td></tr>`;
  } else {
    filteredEmployees.forEach((emp) => {
      tableBody.innerHTML += `
                    <tr class="hover:bg-slate-50/80 transition duration-150">
                        <td class="p-4 font-bold text-slate-900">${emp.name}</td>
                        <td class="p-4"><span class="bg-slate-100 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200/50">${emp.dept}</span></td>
                        <td class="p-4 text-slate-500 font-medium text-xs">${emp.role}</td>
                        <td class="p-4 text-slate-900 font-semibold text-xs">₹${Number(emp.salary).toLocaleString("en-IN")}</td>
                        <td class="p-4 text-center flex justify-center gap-2">
                            <button onclick="editEmployee(${emp.id})" class="text-blue-600 hover:text-white border border-blue-100 hover:bg-blue-600 text-xs font-bold px-3 py-1.5 rounded-xl transition duration-150">Edit</button>
                            <button onclick="deleteEmployee(${emp.id})" class="text-rose-600 hover:text-white border border-rose-100 hover:bg-rose-600 text-xs font-bold px-3 py-1.5 rounded-xl transition duration-150">Delete</button>
                        </td>
                    </tr>
                `;
    });
  }
  document.getElementById("statsCount").innerText = employees.length;
  document.getElementById("badgeCount").innerText =
    `${employees.length} Members`;
}

// 4. SAVE OR UPDATE EMPLOYEE
document
  .getElementById("employeeForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("editIndex").value;

    const empData = {
      id: editId,
      name: document.getElementById("empName").value,
      dept: document.getElementById("empDept").value,
      role: document.getElementById("empRole").value,
      salary: document.getElementById("empSalary").value,
      email: document.getElementById("empEmail").value,
    };

    try {
      let response = await fetch(`${BACKEND_URL}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(empData),
      });
      let data = await response.json();
      alert("🎯 " + data.message);
      resetFormState();
      await loadEmployees();
    } catch (error) {
      alert("Error saving record!");
    }
  });

function editEmployee(id) {
  const emp = employees.find((e) => e.id === id);
  document.getElementById("editIndex").value = emp.id;
  document.getElementById("empName").value = emp.name;
  document.getElementById("empDept").value = emp.dept;
  document.getElementById("empRole").value = emp.role;
  document.getElementById("empSalary").value = emp.salary;
  document.getElementById("empEmail").value = emp.email;

  document.getElementById("formTitle").innerText = "Edit Staff Member";
  document.getElementById("formIcon").innerText = "📝";
  document.getElementById("formSubmitBtn").innerText = "Update Staff Record";
  document.getElementById("cancelEditBtn").classList.remove("hidden");

  document.getElementById("empName").focus();
}

function resetFormState() {
  document.getElementById("employeeForm").reset();
  document.getElementById("editIndex").value = "-1";
  document.getElementById("formTitle").innerText = "Add Staff Member";
  document.getElementById("formIcon").innerText = "⚡";
  document.getElementById("formSubmitBtn").innerText = "Save Staff Record";
  document.getElementById("cancelEditBtn").classList.add("hidden");
}

// 5. DELETE EMPLOYEE
async function deleteEmployee(id) {
  if (confirm("Are you sure you want to delete this staff record?")) {
    if (document.getElementById("editIndex").value == id) {
      resetFormState();
    }
    try {
      let response = await fetch(`${BACKEND_URL}/employees/${id}`, {
        method: "DELETE",
      });
      let data = await response.json();
      alert("🗑️ " + data.message);
      await loadEmployees();
    } catch (error) {
      alert("Error deleting record!");
    }
  }
}

showSection("home");
