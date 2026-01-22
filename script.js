const API_URL = "https://694e6441b5bc648a93c037e9.mockapi.io/api/v1/users";

let editingId = null;
let allUsers = [];

// ==================== API functions ====================
async function fetchUsers() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Serverdan xato: " + res.status);
    allUsers = await res.json();
    renderUsers();
  } catch (err) {
    console.error(err);
    document.getElementById("usersGrid").innerHTML = 
      `<p style="color:red; text-align:center; grid-column:1/-1; padding:80px 0;">
        Ma'lumotlarni yuklab bo'lmadi: ${err.message}
      </p>`;
  }
}

async function createUser(data) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Yaratib bo'lmadi");
    return await res.json();
  } catch (err) {
    alert("Xato: " + err.message);
  }
}

async function updateUser(id, data) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Yangilashda xato");
    return await res.json();
  } catch (err) {
    alert("Xato: " + err.message);
  }
}

async function deleteUser(id) {
  if (!confirm("O‘chirishni tasdiqlaysizmi?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("O‘chirib bo'lmadi");
    fetchUsers(); // refresh
  } catch (err) {
    alert("O‘chirishda xato: " + err.message);
  }
}

// ==================== UI functions ====================
function renderUsers(filter = "") {
  const grid = document.getElementById("usersGrid");
  grid.innerHTML = "";

  const filtered = allUsers.filter(u =>
    u.name?.toLowerCase().includes(filter.toLowerCase())
  );

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:60px 0; color:#666;">
      Hech narsa topilmadi...
    </p>`;
    return;
  }

  filtered.forEach(user => {
    const card = document.createElement("div");
    card.className = "user-card";
    card.innerHTML = `
      <img src="${user.avatar || 'https://via.placeholder.com/280x240?text=No+Photo'}" 
           alt="${user.name}" 
           onerror="this.src='https://via.placeholder.com/280x240?text=Error'" />
      <div class="user-info">
        <div class="name">${user.name || "Ism kiritilmagan"}</div>
        <div class="meta">
          Lavozim: ${user.job || "—"}<br>
          Jins: ${user.gender === "true" || user.gender === true ? "Erkak" : "Ayol"}<br>
          Oilaviy holat: ${user.isMarried === "true" || user.isMarried === true ? "Uylangan" : "Yolg‘iz"}<br>
          Qo‘shilgan: ${new Date(user.createdAt).toLocaleDateString("uz-UZ", {
            year: "numeric", month: "short", day: "numeric"
          })}
        </div>
        <div class="actions">
          <button class="btn-edit" onclick="openEditModal('${user.id}')">Tahrirlash</button>
          <button class="btn-delete" onclick="deleteUser('${user.id}')">O‘chirish</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function openAddModal() {
  editingId = null;
  document.getElementById("modalTitle").textContent = "Yangi foydalanuvchi qo‘shish";
  document.getElementById("name").value = "";
  document.getElementById("avatar").value = "";
  document.getElementById("job").value = "";
  document.getElementById("gender").value = "true";
  document.querySelector('input[name="isMarried"][value="false"]').checked = true;
  document.getElementById("saveBtn").textContent = "Qo‘shish";
  document.getElementById("userModal").style.display = "flex";
}

function openEditModal(id) {
  const user = allUsers.find(u => u.id === id);
  if (!user) return alert("Foydalanuvchi topilmadi");

  editingId = id;
  document.getElementById("modalTitle").textContent = "Ma'lumotlarni tahrirlash";
  document.getElementById("name").value = user.name || "";
  document.getElementById("avatar").value = user.avatar || "";
  document.getElementById("job").value = user.job || "";
  document.getElementById("gender").value = user.gender == true ? "true" : "false";
  
  const marriedRadio = document.querySelector(`input[name="isMarried"][value="${user.isMarried == true ? 'true' : 'false'}"]`);
  if (marriedRadio) marriedRadio.checked = true;

  document.getElementById("saveBtn").textContent = "Yangilash";
  document.getElementById("userModal").style.display = "flex";
}

function closeModal() {
  document.getElementById("userModal").style.display = "none";
}

async function saveUser() {
  const name   = document.getElementById("name").value.trim();
  const avatar = document.getElementById("avatar").value.trim();
  const job    = document.getElementById("job").value.trim();
  const gender = document.getElementById("gender").value;
  const isMarried = document.querySelector('input[name="isMarried"]:checked').value;

  if (!name) return alert("Ismni kiriting!");

  const data = {
    name,
    avatar: avatar || undefined,
    job: job || undefined,
    gender: gender === "true",
    isMarried: isMarried === "true",
  };

  if (editingId) {
    await updateUser(editingId, data);
  } else {
    await createUser(data);
  }

  closeModal();
  fetchUsers();
}

// ==================== Events ====================
document.getElementById("saveBtn").onclick = saveUser;

document.getElementById("searchInput").oninput = e => {
  renderUsers(e.target.value);
};

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
  if (e.key === "Enter" && document.getElementById("userModal").style.display === "flex") {
    saveUser();
  }
});

// Birinchi yuklash
fetchUsers();