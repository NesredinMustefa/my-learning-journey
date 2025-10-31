// Global variables
let members = JSON.parse(localStorage.getItem("familyMembers")) || [];
let editingId = null;

// DOM elements
const memberForm = document.getElementById("member-form");
const memberList = document.getElementById("member-list");
const treeContainer = document.getElementById("tree-container");

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  displayMembers();
  renderFamilyTree();
});

// Form submission handler
memberForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(memberForm);
  const memberData = {
    id: editingId || Date.now().toString(),
    name: formData.get("name"),
    age: parseInt(formData.get("age")),
    relation: formData.get("relation"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    picture: "",
  };

  // Handle picture upload
  const pictureFile = document.getElementById("picture").files[0];
  if (pictureFile) {
    const reader = new FileReader();
    reader.onload = (e) => {
      memberData.picture = e.target.result;
      saveMember(memberData);
    };
    reader.readAsDataURL(pictureFile);
  } else {
    saveMember(memberData);
  }
});

// Save member function
function saveMember(memberData) {
  if (editingId) {
    const index = members.findIndex((m) => m.id === editingId);
    members[index] = memberData;
    editingId = null;
  } else {
    members.push(memberData);
  }

  localStorage.setItem("familyMembers", JSON.stringify(members));
  memberForm.reset();
  displayMembers();
  renderFamilyTree();
}

// Display members on dashboard
function displayMembers() {
  memberList.innerHTML = "";
  members.forEach((member) => {
    const memberCard = document.createElement("div");
    memberCard.className = "member-card";
    memberCard.innerHTML = `
            <img src="${
              member.picture || "https://via.placeholder.com/100"
            }" alt="${member.name}">
            <h3>${member.name}</h3>
            <p>Age: ${member.age}</p>
            <p>Relation: ${member.relation}</p>
            <p>Phone: ${member.phone || "N/A"}</p>
            <p>Email: ${member.email || "N/A"}</p>
            <div class="member-actions">
                <button onclick="editMember('${member.id}')">Edit</button>
                <button onclick="deleteMember('${member.id}')">Delete</button>
            </div>
        `;
    memberList.appendChild(memberCard);
  });
}

// Edit member function
function editMember(id) {
  const member = members.find((m) => m.id === id);
  if (member) {
    document.getElementById("name").value = member.name;
    document.getElementById("age").value = member.age;
    document.getElementById("relation").value = member.relation;
    document.getElementById("phone").value = member.phone;
    document.getElementById("email").value = member.email;
    // Note: Picture editing would require more complex handling
    editingId = id;
    document.querySelector('button[type="submit"]').textContent =
      "Update Member";
  }
}

// Delete member function
function deleteMember(id) {
  if (confirm("Are you sure you want to delete this family member?")) {
    members = members.filter((m) => m.id !== id);
    localStorage.setItem("familyMembers", JSON.stringify(members));
    displayMembers();
    renderFamilyTree();
  }
}

// Render family tree
function renderFamilyTree() {
  treeContainer.innerHTML = "";

  // Group members by relation for simple tree structure
  const parents = members.filter(
    (m) => m.relation === "Parent" || m.relation === "Grandparent"
  );
  const children = members.filter(
    (m) => m.relation === "Child" || m.relation === "Grandchild"
  );
  const others = members.filter(
    (m) =>
      !["Parent", "Child", "Grandparent", "Grandchild"].includes(m.relation)
  );

  // Create tree levels
  if (parents.length > 0) {
    const parentLevel = createTreeLevel(parents, "Parents/Grandparents");
    treeContainer.appendChild(parentLevel);
    treeContainer.appendChild(createTreeLine());
  }

  if (children.length > 0) {
    const childLevel = createTreeLevel(children, "Children/Grandchildren");
    treeContainer.appendChild(childLevel);
    if (others.length > 0) {
      treeContainer.appendChild(createTreeLine());
    }
  }

  if (others.length > 0) {
    const otherLevel = createTreeLevel(others, "Other Family Members");
    treeContainer.appendChild(otherLevel);
  }
}

// Create tree level
function createTreeLevel(memberGroup, levelName) {
  const levelDiv = document.createElement("div");
  levelDiv.className = "tree-level";
  levelDiv.innerHTML = `<h4>${levelName}</h4>`;

  memberGroup.forEach((member) => {
    const memberDiv = document.createElement("div");
    memberDiv.className = "tree-member";
    memberDiv.innerHTML = `
            <img src="${
              member.picture || "https://via.placeholder.com/60"
            }" alt="${member.name}">
            <span>${member.name}</span>
        `;
    levelDiv.appendChild(memberDiv);
  });

  return levelDiv;
}

// Create tree line
function createTreeLine() {
  const lineDiv = document.createElement("div");
  lineDiv.className = "tree-line";
  return lineDiv;
}
