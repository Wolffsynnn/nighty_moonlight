/* ==========================================
   0. SUPABASE & UTILITAIRES
========================================== */
const SUPABASE_URL = "https://weqohsjgixpevotyiniu.supabase.co";
const SUPABASE_KEY = "sb_publishable_ER_CHWZDopFOema7WbMr-w_2j0cLrrp";

const supabaseClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;
window.supabaseClient = supabaseClient;

const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[randInt(0, arr.length - 1)];

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}
window.showToast = showToast;

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[randInt(0, chars.length - 1)];
  return `SKY-${s}`;
}

function pseudoToEmail(pseudo) {
  const clean = String(pseudo).trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return `${clean}@zera.local`;
}

function translateAuthError(message) {
  const m = String(message || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Pseudo ou mot de passe incorrect.";
  if (m.includes("already registered") || m.includes("already exists")) return "Ce pseudo est déjà pris.";
  if (m.includes("password should be")) return "Le mot de passe doit faire au moins 4 caractères.";
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "Pseudo invalide (utilise lettres/chiffres).";
  return message || "Erreur de connexion.";
}

/* ==========================================
   1. CARTES SKYJO (FOND)
========================================== */
const SKYJO_CARDS = [
  { val: "-2", color: "#9f7aea" },
  { val: "-1", color: "#9f7aea" },
  { val: "0",  color: "#63b3ed" },
  { val: "1",  color: "#68d391" },
  { val: "2",  color: "#68d391" },
  { val: "3",  color: "#68d391" },
  { val: "4",  color: "#68d391" },
  { val: "5",  color: "#ecc94b" },
  { val: "6",  color: "#ecc94b" },
  { val: "7",  color: "#ecc94b" },
  { val: "8",  color: "#ecc94b" },
  { val: "9",  color: "#f56565" },
  { val: "10", color: "#f56565" },
  { val: "11", color: "#f56565" },
  { val: "12", color: "#f56565" },
];

/* ==========================================
   2. FOND DE CARTES (INTRO)
========================================== */
const CARD_CONFIG = {
  total: 18,
  unoColors: [
    { bg: "#f7a8b8", label: "7" },
    { bg: "#a8d8b9", label: "3" },
    { bg: "#a8c8f0", label: "9" },
    { bg: "#f7e3a1", label: "5" },
    { bg: "#c8a8f0", label: "2" },
  ],
  suits: [
    { symbol: "♠", color: "black" },
    { symbol: "♥", color: "red" },
    { symbol: "♦", color: "red" },
    { symbol: "♣", color: "black" },
  ],
  ranks: ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"],
  cardTypes: ["uno", "skyjo", "classic", "classic", "classic", "back"],
};

function createBgCard(type) {
  const card = document.createElement("div");
  card.className = `bg-card card-${type}`;
  card.style.left = `${rand(0, 90)}%`;
  card.style.top = `${rand(0, 86)}%`;
  card.style.setProperty("--rot", `${rand(-35, 35)}deg`);
  card.style.setProperty("--scale", rand(0.75, 1.15));
  card.style.animationDuration = `${rand(5, 10)}s`;
  card.style.animationDelay = `${rand(0, 3)}s`;

  if (type === "uno") {
    const uno = pick(CARD_CONFIG.unoColors);
    card.style.setProperty("--uno-bg", uno.bg);
    card.innerHTML = `
      <span class="u-corner tl">${uno.label}</span>
      <span class="u-center">${uno.label}</span>
      <span class="u-corner br">${uno.label}</span>
    `;
  } else if (type === "skyjo") {
    const data = pick(SKYJO_CARDS);
    card.style.setProperty("--skyjo-color", data.color);
    card.innerHTML = `
      <span class="s-corner tl">${data.val}</span>
      <span class="s-center">${data.val}</span>
      <span class="s-corner br">${data.val}</span>
    `;
  } else if (type === "classic") {
    const suit = pick(CARD_CONFIG.suits);
    const rank = pick(CARD_CONFIG.ranks);
    card.classList.add(suit.color);
    card.innerHTML = `
      <span class="c-corner tl">${rank}<br>${suit.symbol}</span>
      <span class="c-center">${suit.symbol}</span>
      <span class="c-corner br">${rank}<br>${suit.symbol}</span>
    `;
  }
  return card;
}

function buildCardsBackground() {
  const container = document.getElementById("cards-background");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < CARD_CONFIG.total; i++) {
    container.appendChild(createBgCard(pick(CARD_CONFIG.cardTypes)));
  }
}

function buildSkyjoBackground() {
  const container = document.getElementById("skyjo-cards-bg");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < 22; i++) {
    const data = pick(SKYJO_CARDS);
    const card = document.createElement("div");
    card.className = "skyjo-bg-card";
    card.textContent = data.val;
    card.dataset.val = data.val;
    card.style.setProperty("--skyjo-color", data.color);
    card.style.left = `${rand(-2, 90)}%`;
    card.style.top = `${rand(-2, 88)}%`;
    card.style.setProperty("--rot", `${rand(-42, 42)}deg`);
    card.style.setProperty("--scale", rand(0.7, 1.25));
    card.style.animationDuration = `${rand(5.5, 10)}s`;
    card.style.animationDelay = `${rand(0, 3.5)}s`;
    container.appendChild(card);
  }
}

/* ==========================================
   3. initApp()
========================================== */
function initApp() {
  const btnJoin = document.getElementById("btn-join");
  if (!btnJoin) { console.warn("index.html ZERA non détecté."); return; }

  window.playerAvatar = window.playerAvatar || {};
  buildCardsBackground();

  const introScreen = document.getElementById("intro-screen");
  const pseudoScreen = document.getElementById("pseudo-screen");
  const selectScreen = document.getElementById("select-screen");
  const lobbyScreen = document.getElementById("skyjo-lobby-screen");
  const waitingScreen = document.getElementById("waiting-room-screen");
  const profileScreen = document.getElementById("profile-screen");

  const pseudoInput = document.getElementById("pseudo-input");
  const passwordInput = document.getElementById("password-input");
  const passwordConfirmInput = document.getElementById("password-confirm-input");
  const pseudoError = document.getElementById("pseudo-error");
  const btnPlay = document.getElementById("btn-play");

  let authTab = "login";

  const authTabs = document.querySelectorAll("#auth-tabs .auth-tab");
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      authTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      authTab = tab.dataset.tab;

      if (authTab === "signup") {
        passwordConfirmInput.classList.remove("hidden");
        btnPlay.textContent = "Créer mon compte";
        passwordInput.setAttribute("autocomplete", "new-password");
      } else {
        passwordConfirmInput.classList.add("hidden");
        btnPlay.textContent = "Se connecter";
        passwordInput.setAttribute("autocomplete", "current-password");
      }
      pseudoError.classList.remove("visible");
    });
  });

  btnJoin.addEventListener("click", () => {
    introScreen.classList.add("hidden");
    pseudoScreen.classList.remove("hidden");
    setTimeout(() => pseudoInput && pseudoInput.focus(), 350);
  });

  [pseudoInput, passwordInput, passwordConfirmInput].forEach((inp) => {
    if (!inp) return;
    inp.addEventListener("input", () => {
      inp.classList.remove("shake");
      pseudoError.classList.remove("visible");
    });
  });

  async function loadProfileAndEnter(user) {
    if (!supabaseClient) return;
    let { data: profile, error } = await supabaseClient
      .from("profiles").select("*").eq("id", user.id).single();

    if (error && error.code === "PGRST116") {
      const pseudoMeta = user.user_metadata?.pseudo || pseudoInput.value.trim() || "Joueur";
      const insertRes = await supabaseClient
        .from("profiles")
        .insert([{ id: user.id, pseudo: pseudoMeta, coins: 50, avatar: {}, owned_items: [] }])
        .select().single();
      profile = insertRes.data;
      error = insertRes.error;
    }

    if (error || !profile) {
      showToast("Erreur chargement profil : " + (error?.message || "inconnue"));
      return;
    }

    window.currentUser = user;
    window.playerProfile = profile;
    window.playerPseudo = profile.pseudo || user.user_metadata?.pseudo || "Joueur";
    window.playerCoins = profile.coins ?? 50;
    window.playerAvatar = profile.avatar || {};
    window.playerOwnedItems = profile.owned_items || [];
    window.playerQuests = profile.quests || {};

    pseudoScreen.classList.add("zoom-out");
    setTimeout(() => {
      pseudoScreen.classList.add("hidden");
      pseudoScreen.classList.remove("zoom-out");
      selectScreen.classList.remove("hidden");
      initCarousel();
    }, 420);
  }

  if (btnPlay) {
    btnPlay.addEventListener("click", async () => {
      if (!supabaseClient) { showToast("Supabase non chargé"); return; }
      const pseudo = pseudoInput.value.trim();
      const password = passwordInput.value;
      const confirm = passwordConfirmInput.value;

      if (pseudo.length < 3) {
        pseudoInput.classList.add("shake");
        pseudoError.textContent = "Le pseudo doit faire au moins 3 caractères.";
        pseudoError.classList.add("visible");
        return;
      }
      if (password.length < 4) {
        passwordInput.classList.add("shake");
        pseudoError.textContent = "Le mot de passe doit faire au moins 4 caractères.";
        pseudoError.classList.add("visible");
        return;
      }
      if (authTab === "signup" && password !== confirm) {
        passwordConfirmInput.classList.add("shake");
        pseudoError.textContent = "Les mots de passe ne correspondent pas.";
        pseudoError.classList.add("visible");
        return;
      }

      const email = pseudoToEmail(pseudo);
      btnPlay.disabled = true;
      const oldLabel = btnPlay.textContent;
      btnPlay.textContent = "Chargement...";

      try {
        if (authTab === "signup") {
          const { data, error } = await supabaseClient.auth.signUp({
            email, password, options: { data: { pseudo } },
          });
          if (error) throw error;
          if (!data.user) {
            pseudoError.textContent = "Impossible de créer le compte.";
            pseudoError.classList.add("visible");
            return;
          }
          if (!data.session) {
            const loginRes = await supabaseClient.auth.signInWithPassword({ email, password });
            if (loginRes.error) throw loginRes.error;
            await loadProfileAndEnter(loginRes.data.user);
          } else {
            await loadProfileAndEnter(data.user);
          }
        } else {
          const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
          if (error) throw error;
          await loadProfileAndEnter(data.user);
        }
      } catch (err) {
        pseudoError.textContent = translateAuthError(err.message);
        pseudoError.classList.add("visible");
      } finally {
        btnPlay.disabled = false;
        btnPlay.textContent = oldLabel;
      }
    });
  }

  /* CARROUSEL */
  const cards = Array.from(document.querySelectorAll(".carousel-card"));
  const navBar = document.getElementById("nav-bar");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const carouselStage = document.getElementById("carousel-stage");
  const selectSubtitle = document.getElementById("select-subtitle");

  let currentIndex = 1;
  let carouselInitialized = false;

  function updateAdaptiveSubtitle() {
    if (!selectSubtitle) return;
    const isTouchOrSmall = window.matchMedia("(max-width: 600px)").matches;
    selectSubtitle.textContent = isTouchOrSmall ? "Glisse avec le doigt" : "Utilise les flèches ou la barre";
  }

  function buildNavDots() {
    if (!navBar) return;
    navBar.innerHTML = "";
    cards.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.className = "nav-dot" + (idx === currentIndex ? " active" : "");
      dot.addEventListener("click", () => goToCard(idx));
      navBar.appendChild(dot);
    });
  }

  function updateCarousel() {
    const total = cards.length;
    cards.forEach((card, idx) => {
      card.classList.remove("active", "left", "right");
      const diff = (idx - currentIndex + total) % total;
      if (diff === 0) card.classList.add("active");
      else if (diff === 1) card.classList.add("right");
      else card.classList.add("left");
    });
    if (navBar) {
      Array.from(navBar.children).forEach((dot, idx) => {
        dot.classList.toggle("active", idx === currentIndex);
      });
    }
  }

  function goToCard(index) {
    const total = cards.length;
    if (total === 0) return;
    currentIndex = (index + total) % total;
    updateCarousel();
  }

  function initCarousel() {
    updateAdaptiveSubtitle();
    if (!carouselInitialized) {
      buildNavDots();
      carouselInitialized = true;
    }
    updateCarousel();
  }

  function updateLobbyAvatar() {
    const lobbyAvatar = document.getElementById("lobby-avatar");
    if (lobbyAvatar && window.renderAvatarSVG) {
      lobbyAvatar.innerHTML = window.renderAvatarSVG(window.playerAvatar || {});
    }
  }

  if (btnPrev) btnPrev.addEventListener("click", () => goToCard(currentIndex - 1));
  if (btnNext) btnNext.addEventListener("click", () => goToCard(currentIndex + 1));

  cards.forEach((card, idx) => {
    card.addEventListener("click", () => {
      if (idx !== currentIndex) { goToCard(idx); return; }
      const game = card.dataset.game;
      if (game === "uno") { if (window.openUnoLobby) window.openUnoLobby(); }
      else if (game === "skyjo") {
        selectScreen.classList.add("hidden");
        lobbyScreen.classList.remove("hidden");
        buildSkyjoBackground();
        updateLobbyAvatar();
      }
      else if (game === "menteur") { if (window.openMenteurLobby) window.openMenteurLobby(); }
else if (game === "menteur_soon") {
  showToast("~ La Soirée des Menteurs arrive bientôt ! 🔒");
}
    });
  });

  let touchStartX = 0, touchStartY = 0;
  if (carouselStage) {
    carouselStage.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    carouselStage.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goToCard(currentIndex + 1);
        else goToCard(currentIndex - 1);
      }
    }, { passive: true });
  }

  const btnBackSelect = document.getElementById("btn-back-select");
  if (btnBackSelect) {
    btnBackSelect.addEventListener("click", () => {
      lobbyScreen.classList.add("hidden");
      selectScreen.classList.remove("hidden");
    });
  }

  const modalCreate = document.getElementById("modal-create");
  const modalJoin = document.getElementById("modal-join");
  const modalPrivateCode = document.getElementById("modal-private-code");
  const modalUnoRules = document.getElementById("modal-uno-rules");

  function openModal(el) { el && el.classList.remove("hidden"); }
  function closeModal(el) { el && el.classList.add("hidden"); }

  /* PROFIL */
  const profilePseudo = document.getElementById("profile-pseudo");
  const profileCoinsVal = document.getElementById("profile-coins-val");
  const profileAvatarPreview = document.getElementById("profile-avatar-preview");
  const drawerContent = document.getElementById("drawer-content");
  const btnBackProfile = document.getElementById("btn-back-profile");

  function getOwnedIds() {
    if (!Array.isArray(window.playerOwnedItems)) window.playerOwnedItems = [];
    const itemsList = window.AVATAR_ITEMS || [];
    const charsList = window.AVATAR_CHARACTERS || [];
    const defaultsItems = itemsList.filter((i) => i.defaultOwned).map((i) => i.id);
    const defaultsChars = charsList.filter((c) => c.defaultOwned).map((c) => c.id);
    const merged = new Set([...defaultsItems, ...defaultsChars, ...window.playerOwnedItems]);
    return Array.from(merged);
  }
  function isOwned(itemId) { return getOwnedIds().includes(itemId); }
  function isEquipped(categoryKey, itemValue) {
    const current = window.playerAvatar?.[categoryKey];
    if (!itemValue) return !current;
    if (typeof current === "string") return current === itemValue;
    return JSON.stringify(current) === JSON.stringify(itemValue);
  }

  async function saveProfileToSupabase() {
    if (!supabaseClient || !window.currentUser) return;
    const { error } = await supabaseClient
      .from("profiles")
      .update({ coins: window.playerCoins ?? 50, avatar: window.playerAvatar || {}, owned_items: getOwnedIds() })
      .eq("id", window.currentUser.id);
    if (error) { console.error("Erreur sauvegarde profil:", error); showToast("Erreur sauvegarde : " + error.message); }
  }

  function refreshProfileUI() {
    if (profilePseudo) profilePseudo.textContent = window.playerPseudo || "Joueur";
    if (profileCoinsVal) profileCoinsVal.textContent = window.playerCoins ?? 50;
    if (profileAvatarPreview && window.renderAvatarSVG) {
      profileAvatarPreview.innerHTML = window.renderAvatarSVG(window.playerAvatar || {});
    }
  }

  function renderDrawerCategories() {
    if (!drawerContent) return;
    const categories = window.AVATAR_CATEGORIES || [];
    drawerContent.innerHTML = `
      <div class="drawer-header"><div class="drawer-title">Personnalisation</div></div>
      <div class="category-grid">
        ${categories.map((cat) => `
          <button class="category-btn" data-cat="${cat.key}" type="button">
            <span class="category-icon">${cat.icon}</span>
            <span>${cat.label}</span>
          </button>`).join("")}
      </div>
      <div class="account-actions">
        <button id="btn-logout" class="btn-secondary" type="button">Se déconnecter</button>
      </div>
    `;
    drawerContent.querySelectorAll(".category-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderDrawerCategoryItems(btn.dataset.cat));
    });
    const btnLogout = document.getElementById("btn-logout");
    if (btnLogout) {
      btnLogout.addEventListener("click", async () => {
        if (supabaseClient) await supabaseClient.auth.signOut();
        window.currentUser = null;
        window.playerProfile = null;
        profileScreen.classList.add("hidden");
        introScreen.classList.remove("hidden");
        showToast("Déconnecté !");
      });
    }
  }

  function renderDrawerCategoryItems(categoryKey) {
    if (!drawerContent) return;

    if (categoryKey === "character") {
      const chars = window.AVATAR_CHARACTERS || [];
      drawerContent.innerHTML = `
        <div class="drawer-header">
          <div class="drawer-title">Personnages</div>
          <button id="btn-drawer-back" class="drawer-back-btn" type="button">← Catégories</button>
        </div>
        <button id="btn-char-custom" class="btn-secondary" type="button" style="margin-bottom:10px;">↩ Utiliser mon avatar custom</button>
        <div class="items-grid char-grid">
          ${chars.map((ch) => {
            const owned = isOwned(ch.id);
            const equipped = window.playerAvatar?.character === ch.id;
            let btnClass = "owned"; let btnLabel = "Possédé";
            if (equipped) { btnClass = "equipped"; btnLabel = "Équipé"; }
            else if (!owned) { btnClass = "buy"; btnLabel = `Acheter 🪙 ${ch.price}`; }
            return `
              <div class="item-card char-card" data-char-id="${ch.id}">
                <div class="char-preview">${window.renderCharacterPreview ? window.renderCharacterPreview(ch) : ""}</div>
                <div class="item-name">${escapeHtml(ch.name)}</div>
                <button class="item-action-btn ${btnClass}" type="button">${btnLabel}</button>
              </div>`;
          }).join("")}
        </div>
      `;
      const btnBack = document.getElementById("btn-drawer-back");
      if (btnBack) btnBack.addEventListener("click", renderDrawerCategories);

      const btnCustom = document.getElementById("btn-char-custom");
      if (btnCustom) btnCustom.addEventListener("click", async () => {
        window.playerAvatar = window.playerAvatar || {};
        window.playerAvatar.character = null;
        refreshProfileUI();
        updateLobbyAvatar();
        await saveProfileToSupabase();
        renderDrawerCategoryItems("character");
      });

      drawerContent.querySelectorAll(".char-card").forEach((card) => {
        const charId = card.dataset.charId;
        const ch = (window.AVATAR_CHARACTERS || []).find((c) => c.id === charId);
        if (!ch) return;
        card.querySelector(".item-action-btn").addEventListener("click", async () => {
          const owned = isOwned(ch.id);
          if (!owned) {
            if ((window.playerCoins ?? 50) < ch.price) { showToast("Pas assez de pièces ! 🪙"); return; }
            window.playerCoins -= ch.price;
            window.playerOwnedItems = getOwnedIds();
            window.playerOwnedItems.push(ch.id);
          }
          window.playerAvatar = window.playerAvatar || {};
          window.playerAvatar.character = ch.id;
          refreshProfileUI();
          updateLobbyAvatar();
          await saveProfileToSupabase();
          renderDrawerCategoryItems("character");
        });
      });
      return;
    }

    const categories = window.AVATAR_CATEGORIES || [];
    const allItems = window.AVATAR_ITEMS || [];
    const cat = categories.find((c) => c.key === categoryKey);
    const items = allItems.filter((i) => i.category === categoryKey);

    drawerContent.innerHTML = `
      <div class="drawer-header">
        <div class="drawer-title">${cat ? cat.label : "Objets"}</div>
        <button id="btn-drawer-back" class="drawer-back-btn" type="button">← Catégories</button>
      </div>
      <div class="items-grid">
        ${items.map((item) => {
          const owned = isOwned(item.id);
          const equipped = isEquipped(item.category, item.value);
          let btnClass = "owned"; let btnLabel = "Possédé";
          if (equipped) { btnClass = "equipped"; btnLabel = "Équipé"; }
          else if (!owned) { btnClass = "buy"; btnLabel = `Acheter 🪙 ${item.price}`; }
          return `
            <div class="item-card" data-item-id="${item.id}">
              <div class="item-preview">${window.renderItemPreview ? window.renderItemPreview(item) : ""}</div>
              <div class="item-name">${escapeHtml(item.name)}</div>
              <button class="item-action-btn ${btnClass}" type="button">${btnLabel}</button>
            </div>`;
        }).join("")}
      </div>
    `;
    const btnBack = document.getElementById("btn-drawer-back");
    if (btnBack) btnBack.addEventListener("click", renderDrawerCategories);
    drawerContent.querySelectorAll(".item-card").forEach((card) => {
      const itemId = card.dataset.itemId;
      const item = window.getItemById ? window.getItemById(itemId) : allItems.find((i) => i.id === itemId);
      if (!item) return;
      card.querySelector(".item-action-btn").addEventListener("click", async () => {
        const owned = isOwned(item.id);
        if (!owned) {
          if ((window.playerCoins ?? 50) < item.price) { showToast("Pas assez de pièces ! 🪙"); return; }
          window.playerCoins -= item.price;
          window.playerOwnedItems = getOwnedIds();
          window.playerOwnedItems.push(item.id);
        }
        window.playerAvatar = window.playerAvatar || {};
        if (window.playerAvatar.character) window.playerAvatar.character = null;
        window.playerAvatar[item.category] = item.value;
        refreshProfileUI();
        updateLobbyAvatar();
        await saveProfileToSupabase();
        renderDrawerCategoryItems(categoryKey);
      });
    });
  }

  function openProfileScreen() {
    refreshProfileUI();
    renderDrawerCategories();
    lobbyScreen.classList.add("hidden");
    profileScreen.classList.remove("hidden");
  }

  if (btnBackProfile) {
    btnBackProfile.addEventListener("click", () => {
      profileScreen.classList.add("hidden");
      lobbyScreen.classList.remove("hidden");
      updateLobbyAvatar();
    });
  }

  document.querySelectorAll(".dock-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      if (action === "create") openModal(modalCreate);
      else if (action === "join") { renderJoinList(currentJoinTab); openModal(modalJoin); }
      else if (action === "profile") openProfileScreen();
      else if (action === "help") showToast("Aide Z-Skyjo (à venir)");
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.closeModal)));
  });

  async function fetchRooms(isPrivate) {
    if (!supabaseClient) { showToast("Supabase non chargé"); return []; }
    const { data, error } = await supabaseClient
      .from("rooms").select("*, room_players(*)").eq("is_private", isPrivate)
      .order("created_at", { ascending: false });
    if (error) { showToast("Erreur Supabase : " + error.message); return []; }
    return (data || []).map((r) => ({
      ...r,
      players: (r.room_players || []).map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host, avatar: p.avatar || {} })),
    }));
  }

  /* CRÉATION */
  let createVisibility = "public";
  let createHumans = 2;
  let createBots = 0;
  let createType = "Fun";
  let createUnoMode = "solo";

  const valMaxPlayers = document.getElementById("val-max-players");
  const valBots = document.getElementById("val-bots");
  const createPlayersHint = document.getElementById("create-players-hint");
  const createUnoModeGroup = document.getElementById("create-uno-mode-group");

  function updateCreateHint() {
    if (createHumans < 1) createHumans = 1;
    if (createHumans > 4) createHumans = 4;
    const maxBots = 4 - createHumans;
    if (createBots > maxBots) createBots = maxBots;
    if (createBots < 0) createBots = 0;
    if (valMaxPlayers) valMaxPlayers.textContent = createHumans;
    if (valBots) valBots.textContent = createBots;
    const total = createHumans + createBots;
    if (createPlayersHint) {
      createPlayersHint.textContent = `${createHumans} joueur${createHumans > 1 ? "s" : ""} + ${createBots} bot${createBots > 1 ? "s" : ""} · ${total}/4 places`;
    }
  }

  document.querySelectorAll("#create-visibility .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#create-visibility .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      createVisibility = btn.dataset.value;
    });
  });

  document.querySelectorAll("#create-type .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#create-type .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      createType = btn.dataset.value;
    });
  });

  document.querySelectorAll("#create-uno-mode .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#create-uno-mode .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      createUnoMode = btn.dataset.value;
    });
  });

  document.querySelectorAll("#create-max-players .step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = parseInt(btn.dataset.step, 10);
      createHumans += step;
      updateCreateHint();
    });
  });

  document.querySelectorAll("#create-bots .step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = parseInt(btn.dataset.step, 10);
      createBots += step;
      updateCreateHint();
    });
  });

  updateCreateHint();

  /* Règles Z-Uno personnalisées */
  const unoRules = {
    cumul: false, drawUntilPlayable: false, cumulMix: false,
    noSpecialFinish: false, sevenZero: false, doubleDraw: false, score: 500,
  };

  document.querySelectorAll("#rule-score .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#rule-score .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      unoRules.score = parseInt(btn.dataset.value, 10);
    });
  });

  const btnConfirmCreate = document.getElementById("btn-confirm-create");
  if (btnConfirmCreate) {
    btnConfirmCreate.addEventListener("click", async () => {
      if (!supabaseClient) { showToast("Supabase non chargé"); return; }

      if (window.unoModalContext === "uno") {
        closeModal(modalCreate);
        openModal(modalUnoRules);
        return;
      }

      const roomNameInput = document.getElementById("create-room-name");
      const hostName = window.playerPseudo || "Joueur";
      const name = (roomNameInput && roomNameInput.value.trim()) || `Salon de ${hostName}`;
      const totalPlaces = createHumans + createBots;

      if (window.unoModalContext === "menteur" && window.MenteurLobby) {
        closeModal(modalCreate);
        if (roomNameInput) roomNameInput.value = "";
        await window.MenteurLobby.createRoom(createVisibility, totalPlaces, createBots, name, createType);
        return;
      }

      const code = genCode();
      const { data: insertedRoom, error } = await supabaseClient
        .from("rooms")
        .insert([{ name, code, host: hostName, type: createType, is_private: createVisibility === "private", max_players: totalPlaces, status: "waiting" }])
        .select().single();
      if (error) { showToast("Erreur Supabase : " + error.message); return; }

      const playersToInsert = [{ room_id: insertedRoom.id, name: hostName, is_bot: false, is_host: true, avatar: window.playerAvatar || {} }];
      const BOT_POOL = ["Bot Moonlight", "Bot Moon", "Bot Sun", "Bot Hira", "Bot Luna"];
      const shuffledBots = [...BOT_POOL].sort(() => Math.random() - 0.5);
      for (let i = 0; i < createBots; i++) {
        playersToInsert.push({ room_id: insertedRoom.id, name: shuffledBots[i % shuffledBots.length], is_bot: true, is_host: false, avatar: {} });
      }
      const { error: playersError } = await supabaseClient.from("room_players").insert(playersToInsert);
      if (playersError) { showToast("Erreur Supabase joueurs : " + playersError.message); return; }

      const newRoom = { ...insertedRoom, players: playersToInsert.map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host })) };
      closeModal(modalCreate);
      if (roomNameInput) roomNameInput.value = "";
      openWaitingRoom(newRoom, true);
    });
  }

  const btnConfirmUnoRules = document.getElementById("btn-confirm-uno-rules");
  if (btnConfirmUnoRules) {
    btnConfirmUnoRules.addEventListener("click", async () => {
      unoRules.cumul = document.getElementById("rule-cumul").checked;
      unoRules.drawUntilPlayable = document.getElementById("rule-drawUntilPlayable").checked;
      unoRules.cumulMix = document.getElementById("rule-cumulMix").checked;
      unoRules.noSpecialFinish = document.getElementById("rule-noSpecialFinish").checked;
      unoRules.sevenZero = document.getElementById("rule-sevenZero").checked;
      unoRules.doubleDraw = document.getElementById("rule-doubleDraw").checked;

      const roomNameInput = document.getElementById("create-room-name");
      const name = (roomNameInput && roomNameInput.value.trim()) || `Salon de ${window.playerPseudo || "Joueur"}`;
      closeModal(modalUnoRules);
      if (roomNameInput) roomNameInput.value = "";

      const totalPlaces = createUnoMode === "team" ? 4 : (createHumans + createBots);
      const bots = createUnoMode === "team" ? Math.max(0, 4 - createHumans) : createBots;

      if (window.UnoLobby && window.UnoLobby.createRoom) {
        await window.UnoLobby.createRoom(createVisibility, totalPlaces, bots, name, createType, createUnoMode, unoRules);
      }
    });
  }

  /* REJOINDRE */
  let currentJoinTab = "public";
  let pendingPrivateRoom = null;
  const joinRoomList = document.getElementById("join-room-list");

  document.querySelectorAll("#join-tabs .join-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#join-tabs .join-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentJoinTab = tab.dataset.tab;
      renderJoinList(currentJoinTab);
    });
  });

  async function renderJoinList(tab) {
    if (!joinRoomList) return;
    joinRoomList.innerHTML = `<div class="empty-list-note">Chargement des salons...</div>`;
    const isPrivateTab = tab === "private";
    const rooms = await fetchRooms(isPrivateTab);
    joinRoomList.innerHTML = "";
    if (rooms.length === 0) {
      const note = document.createElement("div");
      note.className = "empty-list-note";
      note.textContent = isPrivateTab ? "Aucune partie privée pour le moment." : "Aucune partie publique ouverte pour le moment.";
      joinRoomList.appendChild(note);
      return;
    }
    rooms.forEach((room) => {
      const item = document.createElement("div");
      item.className = "room-item";
      const botCount = room.players.filter((p) => p.is_bot).length;
      const countLabel = `${room.players.length}/${room.max_players} joueurs` + (botCount > 0 ? ` · ${botCount} bot${botCount > 1 ? "s" : ""}` : "");
      item.innerHTML = `
        <div class="room-item-info">
          <div class="room-item-name">${escapeHtml(room.name)}</div>
          <div class="room-item-meta">
            <span>Hôte : ${escapeHtml(room.host)}</span>
            <span>·</span><span>${escapeHtml(room.type)}</span>
            <span>·</span><span>${countLabel}</span>
          </div>
        </div>
        <button class="room-join-btn" type="button">Rejoindre</button>
      `;
      item.querySelector(".room-join-btn").addEventListener("click", async () => {
        if (window.unoModalContext === "uno" && window.UnoLobby) {
          if (room.players.length >= room.max_players) { showToast("Ce salon est complet !"); return; }
          closeModal(modalJoin);
          await window.UnoLobby.joinRoom(room);
          return;
        }
        if (window.unoModalContext === "menteur" && window.MenteurLobby) {
          if (room.players.length >= room.max_players) { showToast("Ce salon est complet !"); return; }
          closeModal(modalJoin);
          await window.MenteurLobby.joinRoom(room);
          return;
        }
        if (room.players.length >= room.max_players) { showToast("Ce salon est complet !"); return; }
        if (room.is_private) {
          pendingPrivateRoom = room;
          document.getElementById("private-code-room-name").textContent = `Salon : ${room.name}`;
          const input = document.getElementById("private-code-input");
          input.value = "";
          input.classList.remove("shake");
          document.getElementById("private-code-error").classList.remove("visible");
          openModal(modalPrivateCode);
          setTimeout(() => input.focus(), 100);
        } else {
          joinRoom(room);
        }
      });
      joinRoomList.appendChild(item);
    });
  }

  const privateCodeInput = document.getElementById("private-code-input");
  const privateCodeError = document.getElementById("private-code-error");
  if (privateCodeInput) {
    privateCodeInput.addEventListener("input", () => {
      privateCodeInput.classList.remove("shake");
      privateCodeError.classList.remove("visible");
    });
  }
  const btnCancelPrivate = document.getElementById("btn-cancel-private-code");
  if (btnCancelPrivate) {
    btnCancelPrivate.addEventListener("click", () => { pendingPrivateRoom = null; closeModal(modalPrivateCode); });
  }
  const btnValidatePrivate = document.getElementById("btn-validate-private-code");
  if (btnValidatePrivate) {
    btnValidatePrivate.addEventListener("click", async () => {
      if (!pendingPrivateRoom) return;
      const entered = privateCodeInput.value.trim().toUpperCase();
      const expected = pendingPrivateRoom.code.toUpperCase();
      if (entered !== expected) {
        privateCodeInput.classList.add("shake");
        privateCodeError.classList.add("visible");
        return;
      }
      const room = pendingPrivateRoom;
      pendingPrivateRoom = null;
      closeModal(modalPrivateCode);
      joinRoom(room);
    });
  }

  async function joinRoom(room) {
    if (!supabaseClient) { showToast("Supabase non chargé"); return; }
    const pseudo = window.playerPseudo || "Joueur";
    const alreadyIn = room.players.some((p) => !p.is_bot && p.name === pseudo);
    if (!alreadyIn) {
      const { error } = await supabaseClient.from("room_players").insert([{
        room_id: room.id, name: pseudo, is_bot: false, is_host: false, avatar: window.playerAvatar || {},
      }]);
      if (error) { showToast("Erreur Supabase : " + error.message); return; }
      room.players.push({ name: pseudo, is_bot: false, is_host: false });
    }
    closeModal(modalJoin);
    openWaitingRoom(room, false);
  }

  /* SALLE D'ATTENTE SKYJO */
  let activeRoom = null;
  let isHostInActiveRoom = false;
  let activeChannel = null;

  const waitingRoomName = document.getElementById("waiting-room-name");
  const waitingRoomType = document.getElementById("waiting-room-type");
  const waitingCodeRow = document.getElementById("waiting-code-row");
  const waitingRoomCode = document.getElementById("waiting-room-code");
  const waitingSlots = document.getElementById("waiting-slots");
  const btnLaunchGame = document.getElementById("btn-launch-game");
  const waitingHostNote = document.getElementById("waiting-host-note");

  function openWaitingRoom(room, asHost) {
    activeRoom = room;
    window.currentRoom = room;
    const pseudo = window.playerPseudo || "Joueur";
    isHostInActiveRoom = (room.host === pseudo);
    if (waitingRoomName) waitingRoomName.textContent = room.name;
    if (waitingRoomType) waitingRoomType.textContent = room.type;
    if (waitingRoomCode) waitingRoomCode.textContent = room.code || "";
    if (waitingCodeRow) waitingCodeRow.classList.toggle("hidden", !room.is_private);
    renderWaitingSlots();
    updateWaitingControls();
    subscribeToRoom(room);
    lobbyScreen.classList.add("hidden");
    waitingScreen.classList.remove("hidden");
    if (window.watchRoomForGameStart) window.watchRoomForGameStart(room);
  }

  async function refreshWaitingPlayers() {
    if (!activeRoom || !supabaseClient) return;
    const { data, error } = await supabaseClient
      .from("room_players").select("*").eq("room_id", activeRoom.id).order("created_at", { ascending: true });
    if (!error && data) {
      activeRoom.players = data.map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host, avatar: p.avatar || {} }));
    }
    renderWaitingSlots();
  }

  function subscribeToRoom(room) {
    if (activeChannel && supabaseClient) { supabaseClient.removeChannel(activeChannel); activeChannel = null; }
    if (!supabaseClient) return;
    activeChannel = supabaseClient
      .channel(`room-players-${room.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
        () => refreshWaitingPlayers())
      .subscribe();
  }

  function renderWaitingSlots() {
    if (!activeRoom || !waitingSlots) return;
    waitingSlots.innerHTML = "";
    for (let i = 0; i < activeRoom.max_players; i++) {
      const player = activeRoom.players[i];
      if (!player) {
        const empty = document.createElement("div");
        empty.className = "slot-card empty";
        empty.textContent = "En attente d'un joueur...";
        waitingSlots.appendChild(empty);
        continue;
      }
      const card = document.createElement("div");
      card.className = "slot-card";
      const avatarSvg = window.renderAvatarSVG ? window.renderAvatarSVG(player.is_bot ? {} : (player.avatar || {})) : "";
      let roleLabel = player.is_bot ? "Bot" : "Joueur";
      let roleClass = player.is_bot ? "bot" : "";
      if (player.is_host) { roleLabel = "Hôte"; roleClass = "host"; }
      card.innerHTML = `
        <div class="slot-emoji">${player.is_bot ? "🤖" : "🧑"}</div>
        <div class="slot-buddy">${avatarSvg}</div>
        <div class="slot-name">${escapeHtml(player.name)}</div>
        <div class="slot-role ${roleClass}">${roleLabel}</div>
      `;
      waitingSlots.appendChild(card);
    }
  }

  function updateWaitingControls() {
    if (!btnLaunchGame || !waitingHostNote) return;
    if (isHostInActiveRoom) { btnLaunchGame.classList.remove("hidden"); waitingHostNote.classList.add("hidden"); }
    else { btnLaunchGame.classList.add("hidden"); waitingHostNote.classList.remove("hidden"); }
  }

  const btnCopyCode = document.getElementById("btn-copy-code");
  if (btnCopyCode) {
    btnCopyCode.addEventListener("click", async () => {
      if (!activeRoom) return;
      try { await navigator.clipboard.writeText(activeRoom.code); showToast("Code copié !"); }
      catch { showToast(`Code : ${activeRoom.code}`); }
    });
  }

  const btnLeaveRoom = document.getElementById("btn-leave-room");
  if (btnLeaveRoom) {
    btnLeaveRoom.addEventListener("click", () => {
      if (activeChannel && supabaseClient) { supabaseClient.removeChannel(activeChannel); activeChannel = null; }
      activeRoom = null;
      waitingScreen.classList.add("hidden");
      lobbyScreen.classList.remove("hidden");
      updateLobbyAvatar();
    });
  }

  if (btnLaunchGame) {
    btnLaunchGame.addEventListener("click", () => {
      if (!activeRoom || !isHostInActiveRoom) { showToast("Seul l'hôte peut lancer la partie !"); return; }
      if (window.startSkyjoGame) window.startSkyjoGame(activeRoom);
      else showToast("Module de jeu non chargé");
    });
  }

  window.addEventListener("resize", updateAdaptiveSubtitle);

  /* MODALES UNO + MENTEUR */
  window.openUnoCreateModal = () => {
    window.unoModalContext = "uno";
    if (createUnoModeGroup) createUnoModeGroup.style.display = "block";
    openModal(modalCreate);
  };
  window.openUnoJoinModal = () => {
    window.unoModalContext = "uno";
    renderJoinList("public");
    openModal(modalJoin);
  };
  window.openMenteurCreateModal = () => {
    window.unoModalContext = "menteur";
    if (createUnoModeGroup) createUnoModeGroup.style.display = "none";
    openModal(modalCreate);
  };
  window.openMenteurJoinModal = () => {
    window.unoModalContext = "menteur";
    renderJoinList("public");
    openModal(modalJoin);
  };
  window.closeUnoCreateModalCleanup = () => {
    window.unoModalContext = "skyjo";
    if (createUnoModeGroup) createUnoModeGroup.style.display = "none";
  };
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initApp);
else initApp();