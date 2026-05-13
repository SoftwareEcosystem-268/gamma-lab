// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Story Modal Module
// Opens/closes modal, populates with ghost data
// ═══════════════════════════════════════════════════════════════

const modalOverlay = document.getElementById("modal-overlay");
const modalCloseBtn = document.getElementById("modal-close");
const modalCloseBtnBottom = document.getElementById("modal-close-btn");

// Open modal with ghost data
function openModal(ghost) {
  if (!ghost || !modalOverlay) return;

  // Populate modal with ghost data
  populateModal(ghost);

  // Show modal
  modalOverlay.classList.add("active");

  // Prevent body scroll
  document.body.style.overflow = "hidden";
}

// Close modal
function closeModal() {
  if (!modalOverlay) return;

  modalOverlay.classList.remove("active");

  // Restore body scroll
  document.body.style.overflow = "";
}

// Populate modal with ghost data
function populateModal(ghost) {
  const imageSrc = window.GhostUI.getImageSrc(ghost);
  const regionDisplay = window.GhostUI.formatRegion(ghost.region);
  const dangerEmoji = window.GhostUI.getDangerEmoji(ghost.dangerLevel);

  // Title
  const titleName = document.getElementById("modal-title-name");
  if (titleName) titleName.textContent = ghost.name;

  // Name
  const name = document.getElementById("modal-name");
  if (name) name.textContent = ghost.name.toUpperCase();

  // Badges
  const typeBadge = document.getElementById("modal-type");
  if (typeBadge) typeBadge.textContent = ghost.type;

  const regionBadge = document.getElementById("modal-region");
  if (regionBadge) regionBadge.textContent = regionDisplay;

  const dangerBadge = document.getElementById("modal-danger");
  if (dangerBadge) dangerBadge.textContent = dangerEmoji;

  // Meta info
  const alias = document.getElementById("modal-alias");
  if (alias) alias.textContent = ghost.alias || "Unknown";

  const origin = document.getElementById("modal-origin");
  if (origin) origin.textContent = ghost.origin || regionDisplay;

  const firstSeen = document.getElementById("modal-first-seen");
  if (firstSeen) firstSeen.textContent = ghost.firstSeen || "Unknown";

  // Source link
  const source = document.getElementById("modal-source");
  if (source) {
    source.innerHTML = "";
    const link = document.createElement("a");
    link.href = ghost.wikiUrl || ghost.redditUrl || "#";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = ghost.source_label;
    link.className = "source-link";
    source.appendChild(link);
  }

  // Story
  const story = document.getElementById("modal-story");
  if (story) story.textContent = ghost.fullStory || ghost.description;

  // Image
  const modalImage = document.getElementById("modal-image");
  const modalPlaceholder = document.getElementById("modal-placeholder");

  if (ghost.imageUrl) {
    if (modalImage) {
      modalImage.src = ghost.imageUrl;
      modalImage.alt = ghost.name;
      modalImage.style.display = "block";
    }
    if (modalPlaceholder) modalPlaceholder.style.display = "none";
  } else {
    if (modalImage) modalImage.style.display = "none";
    if (modalPlaceholder) modalPlaceholder.style.display = "flex";
  }

  // Related ghosts (find similar by region)
  const relatedList = document.getElementById("modal-related-list");
  if (relatedList) {
    relatedList.innerHTML = "";

    const allGhosts = window.GhostSearch?.getAllGhosts() || [];
    const related = allGhosts
      .filter((g) => g.region === ghost.region && g.id !== ghost.id)
      .slice(0, 5);

    related.forEach((r) => {
      const link = document.createElement("a");
      link.href = "#";
      link.className = "related-link";
      link.textContent = r.name;
      link.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(r);
      });
      relatedList.appendChild(link);
    });
  }
}

// Initialize modal event listeners
function initializeModal() {
  // Close buttons
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }

  if (modalCloseBtnBottom) {
    modalCloseBtnBottom.addEventListener("click", closeModal);
  }

  // Close on overlay click
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });
  }

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay?.classList.contains("active")) {
      closeModal();
    }
  });

  // Delegate modal open buttons
  document.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="open-modal"]');
    if (btn) {
      const ghostId = btn.dataset.id;
      const allGhosts = window.GhostSearch?.getAllGhosts() || [];
      const ghost = allGhosts.find((g) => g.id === ghostId);

      if (ghost) {
        e.preventDefault();
        openModal(ghost);
      }
    }
  });
}

// Export functions
window.GhostModal = {
  openModal,
  closeModal,
  populateModal,
  initializeModal
};