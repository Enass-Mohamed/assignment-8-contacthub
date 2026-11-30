
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const contactModal = document.getElementById("contactModal");
const contactForm = document.getElementById("contactForm");

const modalTitle = document.getElementById("modalTitle");
const saveBtnText = document.getElementById("saveBtnText");

const contactName = document.getElementById("contactName");
const contactPhone = document.getElementById("contactPhone");
const contactEmail = document.getElementById("contactEmail");
const contactAddress = document.getElementById("contactAddress");
const contactGroup = document.getElementById("contactGroup");
const contactNotes = document.getElementById("contactNotes");

const contactFavorite = document.getElementById("contactFavorite");
const contactEmergency = document.getElementById("contactEmergency");

const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");

const profilePhotoInput = document.getElementById("profilePhotoInput");
const profileImage = document.getElementById("profileImage");
const profileDefault = document.getElementById("profileDefault");

const searchInput = document.getElementById("searchInput");

const contactsGrid = document.getElementById("contactsGrid");
const emptyState = document.getElementById("emptyState");

const totalCount = document.getElementById("totalCount");
const favoriteCount = document.getElementById("favoriteCount");
const emergencyCount = document.getElementById("emergencyCount");

const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");
const contactsSubtitle = document.getElementById("contactsSubtitle");

let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let editingContactId = null;
let currentPhoto = "";


function saveToLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}


function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


function generateId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}


function getPhoneLink(phone) {
    return phone.replace(/[^\d+]/g, "");
}


function openAddModal() {
    editingContactId = null;
    contactForm.reset();
    currentPhoto = "";

    photoPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;

    modalTitle.textContent = "Add New Contact";
    saveBtnText.textContent = "Save Contact";

    contactModal.classList.add("show");
    contactName.focus();
}


function closeModal() {
    contactModal.classList.remove("show");
    contactForm.reset();

    editingContactId = null;
    currentPhoto = "";

    photoPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
}


openModalBtn.addEventListener("click", openAddModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);


contactModal.addEventListener("click", function (event) {
    if (event.target === contactModal) {
        closeModal();
    }
});


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && contactModal.classList.contains("show")) {
        closeModal();
    }
});


function readImage(file, callback) {
    const reader = new FileReader();

    reader.onload = function () {
        callback(reader.result);
    };

    reader.readAsDataURL(file);
}


photoInput.addEventListener("change", function () {
    const file = photoInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        Swal.fire({
            icon: "error",
            title: "Invalid File",
            text: "Please select an image file."
        });

        photoInput.value = "";
        return;
    }

    if (file.size > 500 * 1024) {
        Swal.fire({
            icon: "warning",
            title: "Image Too Large",
            text: "Please choose an image smaller than 500 KB."
        });

        photoInput.value = "";
        return;
    }

    readImage(file, function (imageData) {
        currentPhoto = imageData;

        photoPreview.innerHTML = `
            <img src="${imageData}" alt="Contact Photo">
        `;
    });
});


profilePhotoInput.addEventListener("change", function () {
    const file = profilePhotoInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        Swal.fire({
            icon: "error",
            title: "Invalid Image",
            text: "Please choose an image file."
        });

        profilePhotoInput.value = "";
        return;
    }

    if (file.size > 500 * 1024) {
        Swal.fire({
            icon: "warning",
            title: "Image Too Large",
            text: "Please choose an image smaller than 500 KB."
        });

        profilePhotoInput.value = "";
        return;
    }

    readImage(file, function (imageData) {
        try {
            localStorage.setItem("profilePhoto", imageData);

            profileImage.src = imageData;
            profileImage.style.display = "block";
            profileDefault.style.display = "none";

            Swal.fire({
                icon: "success",
                title: "Profile Photo Updated!",
                timer: 1300,
                showConfirmButton: false
            });
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Storage Error",
                text: "The image could not be saved. Please choose a smaller image."
            });
        }
    });
});


function loadProfilePhoto() {
    const savedProfilePhoto = localStorage.getItem("profilePhoto");

    if (savedProfilePhoto) {
        profileImage.src = savedProfilePhoto;
        profileImage.style.display = "block";
        profileDefault.style.display = "none";
    }
}


function validateContact() {
    const name = contactName.value.trim();
    const phone = contactPhone.value.trim();
    const email = contactEmail.value.trim();

    if (name.length < 2) {
        Swal.fire({
            icon: "warning",
            title: "Invalid Name",
            text: "Name must contain at least 2 characters."
        });

        contactName.focus();
        return false;
    }

    const phonePattern = /^\+?[0-9\s\-()]{7,20}$/;

    if (!phonePattern.test(phone)) {
        Swal.fire({
            icon: "warning",
            title: "Invalid Phone Number",
            text: "Please enter a valid phone number."
        });

        contactPhone.focus();
        return false;
    }

    if (email !== "") {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Email",
                text: "Please enter a valid email address."
            });

            contactEmail.focus();
            return false;
        }
    }

    const duplicatePhone = contacts.some(function (contact) {
        const samePhone =
            contact.phone.replace(/\s/g, "") === phone.replace(/\s/g, "");

        const differentContact =
            contact.id !== editingContactId;

        return samePhone && differentContact;
    });

    if (duplicatePhone) {
        Swal.fire({
            icon: "warning",
            title: "Phone Already Exists",
            text: "This phone number is already saved."
        });

        contactPhone.focus();
        return false;
    }

    return true;
}


contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateContact()) {
        return;
    }

    const contactData = {
        id: editingContactId || generateId(),
        name: contactName.value.trim(),
        phone: contactPhone.value.trim(),
        email: contactEmail.value.trim(),
        address: contactAddress.value.trim(),
        group: contactGroup.value,
        notes: contactNotes.value.trim(),
        favorite: contactFavorite.checked,
        emergency: contactEmergency.checked,
        photo: currentPhoto
    };

    if (editingContactId !== null) {
        const contactIndex = contacts.findIndex(function (contact) {
            return contact.id === editingContactId;
        });

        if (contactIndex !== -1) {
            contacts[contactIndex] = contactData;
        }

        try {
            saveToLocalStorage();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Storage Error",
                text: "The contact could not be saved. Try using a smaller photo."
            });

            return;
        }

        renderContacts();
        closeModal();

        Swal.fire({
            icon: "success",
            title: "Contact Updated!",
            text: "Contact information has been updated successfully.",
            timer: 1800,
            showConfirmButton: false
        });

    } else {
        contacts.push(contactData);

        try {
            saveToLocalStorage();
        } catch (error) {
            contacts.pop();

            Swal.fire({
                icon: "error",
                title: "Storage Error",
                text: "The contact could not be saved. Try using a smaller photo."
            });

            return;
        }

        renderContacts();
        closeModal();

        Swal.fire({
            icon: "success",
            title: "Contact Added!",
            text: "New contact has been saved successfully.",
            timer: 1800,
            showConfirmButton: false
        });
    }
});


function createContactCard(contact) {
    const safeName = escapeHTML(contact.name);
    const safePhone = escapeHTML(contact.phone);
    const safeEmail = escapeHTML(contact.email || "");
    const safeAddress = escapeHTML(contact.address || "");
    const safeGroup = escapeHTML(contact.group || "");
    const safeNotes = escapeHTML(contact.notes || "");

    const phoneLink = getPhoneLink(contact.phone);

    const photoHTML = contact.photo
        ? `<img src="${contact.photo}" alt="${safeName}">`
        : `<i class="fa-solid fa-user"></i>`;

    const favoriteBadge = contact.favorite
        ? `<span class="badge favorite-badge"><i class="fa-solid fa-star"></i> Favorite</span>`
        : "";

    const emergencyBadge = contact.emergency
        ? `<span class="badge emergency-badge"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>`
        : "";

    const groupBadge = contact.group
        ? `<span class="badge group-badge">${safeGroup}</span>`
        : "";

    const emailHTML = contact.email
        ? `<div><i class="fa-solid fa-envelope"></i><a href="mailto:${safeEmail}">${safeEmail}</a></div>`
        : "";

    const addressHTML = contact.address
        ? `<div class="contact-address"><i class="fa-solid fa-location-dot"></i> ${safeAddress}</div>`
        : "";

    const notesHTML = contact.notes
        ? `<div class="contact-notes">${safeNotes}</div>`
        : "";

    const favoriteButtonClass = contact.favorite ? "active-star" : "";

    const favoriteIcon = contact.favorite
        ? "fa-solid fa-star"
        : "fa-regular fa-star";

    return `
        <div class="contact-card">

            <div class="contact-card-top">

                <div class="contact-info">

                    <div class="contact-photo">
                        ${photoHTML}
                    </div>

                    <div class="contact-details">
                        <h3>${safeName}</h3>
                        <p>${safePhone}</p>

                        <div class="contact-badges">
                            ${favoriteBadge}
                            ${emergencyBadge}
                            ${groupBadge}
                        </div>
                    </div>

                </div>

                <div class="card-menu">

                    <button
                        class="small-icon-btn ${favoriteButtonClass}"
                        title="Toggle Favorite"
                        onclick="toggleFavorite('${contact.id}')"
                    >
                        <i class="${favoriteIcon}"></i>
                    </button>

                    <button
                        class="small-icon-btn"
                        title="Edit Contact"
                        onclick="editContact('${contact.id}')"
                    >
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button
                        class="small-icon-btn"
                        title="Delete Contact"
                        onclick="deleteContact('${contact.id}')"
                    >
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>

            </div>

            <div class="contact-meta">

                <div>
                    <i class="fa-solid fa-phone"></i>
                    <span>${safePhone}</span>
                </div>

                ${emailHTML}

            </div>

            ${addressHTML}
            ${notesHTML}

            <div class="contact-actions">

                <a href="tel:${phoneLink}" class="action-btn call-btn">
                    <i class="fa-solid fa-phone"></i>
                    Call
                </a>

                ${
                    contact.email
                    ? `<a href="mailto:${safeEmail}" class="action-btn email-btn">
                        <i class="fa-solid fa-envelope"></i>
                        Email
                    </a>`
                    : `<button class="action-btn email-btn" onclick="showNoEmailMessage()">
                        <i class="fa-solid fa-envelope"></i>
                        Email
                    </button>`
                }

            </div>

        </div>
    `;
}


function renderContacts() {
    const searchValue = searchInput.value.trim().toLowerCase();

    const filteredContacts = contacts.filter(function (contact) {
        return (
            contact.name.toLowerCase().includes(searchValue) ||
            contact.phone.toLowerCase().includes(searchValue) ||
            (contact.email || "").toLowerCase().includes(searchValue)
        );
    });

    totalCount.textContent = contacts.length;

    favoriteCount.textContent = contacts.filter(function (contact) {
        return contact.favorite;
    }).length;

    emergencyCount.textContent = contacts.filter(function (contact) {
        return contact.emergency;
    }).length;

    contactsSubtitle.textContent =
        `Manage and organize your ${contacts.length} contacts`;

    if (filteredContacts.length === 0) {
        contactsGrid.innerHTML = "";
        emptyState.classList.add("show");

        if (searchValue !== "") {
            emptyState.querySelector("h3").textContent = "No matching contacts";
            emptyState.querySelector("p").textContent =
                "Try searching with another name, phone, or email.";
        } else {
            emptyState.querySelector("h3").textContent = "No contacts found";
            emptyState.querySelector("p").textContent =
                'Click "Add Contact" to get started';
        }
    } else {
        emptyState.classList.remove("show");

        contactsGrid.innerHTML = filteredContacts
            .map(createContactCard)
            .join("");
    }

    renderSideList("favorite");
    renderSideList("emergency");
}


function editContact(id) {
    const contact = contacts.find(function (contact) {
        return contact.id === id;
    });

    if (!contact) {
        return;
    }

    editingContactId = id;

    contactName.value = contact.name;
    contactPhone.value = contact.phone;
    contactEmail.value = contact.email || "";
    contactAddress.value = contact.address || "";
    contactGroup.value = contact.group || "";
    contactNotes.value = contact.notes || "";
    contactFavorite.checked = contact.favorite;
    contactEmergency.checked = contact.emergency;

    currentPhoto = contact.photo || "";

    if (currentPhoto) {
        photoPreview.innerHTML = `<img src="${currentPhoto}" alt="Contact Photo">`;
    } else {
        photoPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
    }

    modalTitle.textContent = "Edit Contact";
    saveBtnText.textContent = "Update Contact";

    contactModal.classList.add("show");
}


function deleteContact(id) {
    const contact = contacts.find(function (contact) {
        return contact.id === id;
    });

    if (!contact) {
        return;
    }

    Swal.fire({
        title: "Are you sure?",
        text: `Do you want to delete ${contact.name}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#e8114b",
        cancelButtonColor: "#64748b",
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel"
    }).then(function (result) {
        if (result.isConfirmed) {
            contacts = contacts.filter(function (item) {
                return item.id !== id;
            });

            saveToLocalStorage();
            renderContacts();

            Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Contact has been deleted successfully.",
                timer: 1600,
                showConfirmButton: false
            });
        }
    });
}


function toggleFavorite(id) {
    const contact = contacts.find(function (contact) {
        return contact.id === id;
    });

    if (!contact) {
        return;
    }

    contact.favorite = !contact.favorite;

    saveToLocalStorage();
    renderContacts();
}


function renderSideList(type) {
    let listElement;
    let filteredContacts;
    let emptyMessage;

    if (type === "favorite") {
        listElement = favoritesList;

        filteredContacts = contacts.filter(function (contact) {
            return contact.favorite;
        });

        emptyMessage = "No favorites yet";
    } else {
        listElement = emergencyList;

        filteredContacts = contacts.filter(function (contact) {
            return contact.emergency;
        });

        emptyMessage = "No emergency contacts";
    }

    if (filteredContacts.length === 0) {
        listElement.innerHTML = `<p class="side-empty">${emptyMessage}</p>`;
        return;
    }

    listElement.innerHTML = filteredContacts.map(function (contact) {
        const safeName = escapeHTML(contact.name);
        const safePhone = escapeHTML(contact.phone);
        const phoneLink = getPhoneLink(contact.phone);

        const avatarHTML = contact.photo
            ? `<img src="${contact.photo}" alt="${safeName}">`
            : `<i class="fa-solid fa-user"></i>`;

        return `
            <div class="side-contact">

                <div class="side-contact-avatar">
                    ${avatarHTML}
                </div>

                <div class="side-contact-info">
                    <h4>${safeName}</h4>
                    <p>${safePhone}</p>
                </div>

                <a href="tel:${phoneLink}" title="Call ${safeName}">
                    <i class="fa-solid fa-phone"></i>
                </a>

            </div>
        `;
    }).join("");
}


function showNoEmailMessage() {
    Swal.fire({
        icon: "info",
        title: "No Email Address",
        text: "This contact doesn't have an email address saved."
    });
}


searchInput.addEventListener("input", renderContacts);


function loadProfilePhoto() {
    const savedProfilePhoto = localStorage.getItem("profilePhoto");

    if (savedProfilePhoto) {
        profileImage.src = savedProfilePhoto;
        profileImage.style.display = "block";
        profileDefault.style.display = "none";
    }
}


loadProfilePhoto();
renderContacts();
