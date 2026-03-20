const storageKeys = {
  pet: "pet-profile",
  health: "pet-health-records",
  journal: "pet-journal-entries",
};

const petForm = document.getElementById("pet-form");
const healthForm = document.getElementById("health-form");
const journalForm = document.getElementById("journal-form");

const petBirthDate = document.getElementById("petBirthDate");
const petAge = document.getElementById("petAge");
const petSummary = document.getElementById("pet-summary");
const healthList = document.getElementById("health-list");
const journalList = document.getElementById("journal-list");

petBirthDate.addEventListener("change", () => {
  petAge.value = calculateAgeText(petBirthDate.value);
});

petForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const photo = await readFileAsBase64(document.getElementById("petPhoto").files[0]);
  const profile = {
    name: document.getElementById("petName").value,
    birthDate: petBirthDate.value,
    age: calculateAgeText(petBirthDate.value),
    notes: document.getElementById("petNotes").value,
    photo,
  };

  localStorage.setItem(storageKeys.pet, JSON.stringify(profile));
  renderPet(profile);
});

healthForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const healthRecords = getStoredArray(storageKeys.health);

  const record = {
    type: document.getElementById("healthType").value,
    date: document.getElementById("healthDate").value,
    place: document.getElementById("healthPlace").value,
    reminder: document.getElementById("healthReminder").value,
    details: document.getElementById("healthDetails").value,
  };

  healthRecords.unshift(record);
  localStorage.setItem(storageKeys.health, JSON.stringify(healthRecords));
  renderHealth(healthRecords);
  healthForm.reset();
});

journalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entries = getStoredArray(storageKeys.journal);

  const entry = {
    date: document.getElementById("journalDate").value,
    title: document.getElementById("journalTitle").value,
    mood: document.getElementById("journalMood").value,
    story: document.getElementById("journalStory").value,
    photo: await readFileAsBase64(document.getElementById("journalPhoto").files[0]),
  };

  entries.unshift(entry);
  localStorage.setItem(storageKeys.journal, JSON.stringify(entries));
  renderJournal(entries);
  journalForm.reset();
});

function getStoredArray(key) {
  return JSON.parse(localStorage.getItem(key) ?? "[]");
}

function calculateAgeText(dateString) {
  if (!dateString) return "";
  const birthDate = new Date(dateString + "T00:00:00");
  const now = new Date();

  let years = now.getFullYear() - birthDate.getFullYear();
  let months = now.getMonth() - birthDate.getMonth();

  if (now.getDate() < birthDate.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return `${Math.max(0, years)} años y ${Math.max(0, months)} meses`;
}

function renderPet(profile) {
  if (!profile) {
    petSummary.classList.add("hidden");
    return;
  }

  const photoHtml = profile.photo ? `<img class="pet-photo" src="${profile.photo}" alt="Foto de ${profile.name}">` : "";

  petSummary.innerHTML = `
    ${photoHtml}
    <strong>${profile.name}</strong>
    <p><b>Nacimiento:</b> ${formatDate(profile.birthDate)}</p>
    <p><b>Edad:</b> ${profile.age}</p>
    <p><b>Notas:</b> ${profile.notes || "Sin notas"}</p>
  `;
  petSummary.classList.remove("hidden");
}

function renderHealth(records) {
  if (!records.length) {
    healthList.innerHTML = "<li>No hay controles registrados todavía.</li>";
    return;
  }

  healthList.innerHTML = records
    .map(
      (record) => `
      <li>
        <b>${record.type}</b> · ${formatDate(record.date)}
        <p>${record.details}</p>
        <small>
          ${record.place ? `Clínica/Profesional: ${record.place}.` : ""}
          ${record.reminder ? `Próximo control: ${formatDate(record.reminder)}.` : ""}
        </small>
      </li>
    `
    )
    .join("");
}

function renderJournal(entries) {
  if (!entries.length) {
    journalList.innerHTML = "<p>Aún no hay historias en el diario.</p>";
    return;
  }

  journalList.innerHTML = entries
    .map(
      (entry) => `
      <article class="journal-entry">
        <h3>${entry.title}</h3>
        <small>${formatDate(entry.date)} · Estado: ${entry.mood}</small>
        ${entry.photo ? `<img src="${entry.photo}" alt="Foto del diario: ${entry.title}" />` : ""}
        <p>${entry.story}</p>
      </article>
    `
    )
    .join("");
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value + "T00:00:00").toLocaleDateString("es-CL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function readFileAsBase64(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

renderPet(JSON.parse(localStorage.getItem(storageKeys.pet) ?? "null"));
renderHealth(getStoredArray(storageKeys.health));
renderJournal(getStoredArray(storageKeys.journal));
