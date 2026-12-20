/* ==========================================
   0. SUPABASE & UTILITAIRES
========================================== */
const SUPABASE_URL = "https://weqohsjgixpevotyiniu.supabase.co";
const SUPABASE_KEY = "sb_publishable_ER_CHWZDopFOema7WbMr-w_2j0cLrrp";

const supabaseClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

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
  window._toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[randInt(0, chars.length - 1)];
  return `SKY-${s}`;
}

/* ==========================================
   1. CARTES SKYJO (COULEURS OFFICIELLES)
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

/* ==========================================
   3. FOND CARTES SKYJO (LOBBY)
========================================== */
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
   4. NAVIGATION INTRO -> PSEUDO -> SÉLECTION
========================================== */
const introScreen = document.getElementById("intro-screen");
const pseudoScreen = document.getElementById("pseudo-screen");
const selectScreen = document.getElementById("select-screen");
const lobbyScreen = document.getElementById("skyjo-lobby-screen");
const waitingScreen = document.getElementById("waiting-room-screen");

const pseudoInput = document.getElementById("pseudo-input");
const pseudoError = document.getElementById("pseudo-error");
const btnPlay = document.getElementById("btn-play");

document.getElementById("btn-join").addEventListener("click", () => {
  introScreen.classList.add("hidden");
  pseudoScreen.classList.remove("hidden");
  setTimeout(() => pseudoInput && pseudoInput.focus(), 350);
});

pseudoInput.addEventListener("input", () => {
  pseudoInput.classList.remove("shake");
  pseudoError.classList.remove("visible");
});

btnPlay.addEventListener("click", () => {
  const pseudo = pseudoInput.value.trim();
  if (pseudo.length === 0) {
    pseudoInput.classList.add("shake");
    pseudoError.classList.add("visible");
    return;
  }

  window.playerPseudo = pseudo;
  pseudoScreen.classList.add("zoom-out");

  setTimeout(() => {
    pseudoScreen.classList.add("hidden");
    pseudoScreen.classList.remove("zoom-out");
    selectScreen.classList.remove("hidden");
    initCarousel();
  }, 420);
});

/* ==========================================
   5. CARROUSEL
========================================== */
const cards = Array.from(document.querySelectorAll(".carousel-card"));
const navBar = document.getElementById("nav-bar");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const carouselStage = document.getElementById("carousel-stage");
const selectSubtitle = document.getElementById("select-subtitle");

let currentIndex = 1;
let carouselInitialized = false;

function updateAdaptiveSubtitle() {
  const isTouchOrSmall = window.matchMedia("(max-width: 600px)").matches;
  selectSubtitle.textContent = isTouchOrSmall
    ? "Glisse avec le doigt"
    : "Utilise les flèches ou la barre";
}

function buildNavDots() {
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
  Array.from(navBar.children).forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentIndex);
  });
}

function goToCard(index) {
  const total = cards.length;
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

btnPrev.addEventListener("click", () => goToCard(currentIndex - 1));
btnNext.addEventListener("click", () => goToCard(currentIndex + 1));

cards.forEach((card, idx) => {
  card.addEventListener("click", () => {
    if (idx !== currentIndex) {
      goToCard(idx);
      return;
    }
    const game = card.dataset.game;
    if (game === "soon") {
      showToast("~ De nouveaux jeux arrivent très bientôt ! ✨");
    } else if (game === "uno") {
      showToast("Lancement de Z-Uno... (à venir)");
    } else if (game === "skyjo") {
      selectScreen.classList.add("hidden");
      lobbyScreen.classList.remove("hidden");
      buildSkyjoBackground();
    }
  });
});

let touchStartX = 0;
let touchStartY = 0;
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

/* ==========================================
   6. LOBBY -> MODALES
========================================== */
document.getElementById("btn-back-select").addEventListener("click", () => {
  lobbyScreen.classList.add("hidden");
  selectScreen.classList.remove("hidden");
});

const modalCreate = document.getElementById("modal-create");
const modalJoin = document.getElementById("modal-join");
const modalPrivateCode = document.getElementById("modal-private-code");

function openModal(el) { el.classList.remove("hidden"); }
function closeModal(el) { el.classList.add("hidden"); }

document.querySelectorAll(".dock-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    if (action === "create") {
      openModal(modalCreate);
    } else if (action === "join") {
      renderJoinList(currentJoinTab);
      openModal(modalJoin);
    } else if (action === "profile") {
      showToast("Profil et paramètres (à venir)");
    } else if (action === "help") {
      showToast("Aide Z-Skyjo (à venir)");
    }
  });
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    closeModal(document.getElementById(btn.dataset.closeModal));
  });
});

/* ==========================================
   7. SALONS : SUPABASE + FALLBACK LOCAL
========================================== */
let localRooms = [
  {
    id: "local-1",
    code: "SKY-2048",
    name: "La table du soir",
    host: "Alex",
    type: "Fun",
    is_private: false,
    max_players: 4,
    players: [
      { name: "Alex", is_bot: false, is_host: true },
      { name: "Bot Mia", is_bot: true, is_host: false },
    ],
  },
  {
    id: "local-2",
    code: "SKY-1234",
    name: "Salon secret d'Alex",
    host: "Alex",
    type: "Fun",
    is_private: true,
    max_players: 3,
    players: [
      { name: "Alex", is_bot: false, is_host: true },
      { name: "Bot Tom", is_bot: true, is_host: false },
    ],
  },
];

async function fetchRooms(isPrivate) {
  if (!supabaseClient) {
    return localRooms.filter((r) => r.is_private === isPrivate);
  }

  const { data, error } = await supabaseClient
    .from("rooms")
    .select("*, room_players(*)")
    .eq("is_private", isPrivate)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erreur Supabase fetchRooms:", error);
    return localRooms.filter((r) => r.is_private === isPrivate);
  }

  return (data || []).map((r) => ({
    ...r,
    players: (r.room_players || []).map((p) => ({
      name: p.name,
      is_bot: p.is_bot,
      is_host: p.is_host,
    })),
  }));
}

/* ==========================================
   8. MODALE CRÉER : FORMULAIRE
========================================== */
let createVisibility = "public";
let createMaxPlayers = 4;
let createBots = 1;
let createType = "Fun";

const valMaxPlayers = document.getElementById("val-max-players");
const valBots = document.getElementById("val-bots");
const createPlayersHint = document.getElementById("create-players-hint");

function updateCreateHint() {
  if (createBots > createMaxPlayers - 1) {
    createBots = createMaxPlayers - 1;
  }
  valMaxPlayers.textContent = createMaxPlayers;
  valBots.textContent = createBots;

  const humans = createMaxPlayers - createBots;
  createPlayersHint.textContent =
    `${humans} humain${humans > 1 ? "s" : ""} (dont toi) + ${createBots} bot${createBots > 1 ? "s" : ""} · ${createMaxPlayers}/${createMaxPlayers} places`;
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

document.querySelectorAll("#create-max-players .step-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = parseInt(btn.dataset.step, 10);
    createMaxPlayers = Math.min(4, Math.max(2, createMaxPlayers + step));
    updateCreateHint();
  });
});

document.querySelectorAll("#create-bots .step-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = parseInt(btn.dataset.step, 10);
    createBots = Math.min(createMaxPlayers - 1, Math.max(0, createBots + step));
    updateCreateHint();
  });
});

updateCreateHint();

document.getElementById("btn-confirm-create").addEventListener("click", async () => {
  const roomNameInput = document.getElementById("create-room-name");
  const hostName = window.playerPseudo || "Joueur";
  const name = roomNameInput.value.trim() || `Salon de ${hostName}`;

  const players = [{ name: hostName, is_bot: false, is_host: true }];
  const botNames = ["Bot Mia", "Bot Tom", "Bot Léa", "Bot Max"];

  for (let i = 0; i < createBots; i++) {
    players.push({ name: botNames[i % botNames.length], is_bot: true, is_host: false });
  }

  const code = genCode();
  let newRoom = null;

  if (supabaseClient) {
    const { data: insertedRoom, error } = await supabaseClient
      .from("rooms")
      .insert([{
        name,
        code,
        host: hostName,
        type: createType,
        is_private: createVisibility === "private",
        max_players: createMaxPlayers,
      }])
      .select()
      .single();

    if (error) {
      console.error("Erreur création salon:", error);
      showToast("Erreur réseau, création en local");
    } else {
      const playersToInsert = players.map((p) => ({
        room_id: insertedRoom.id,
        name: p.name,
        is_bot: p.is_bot,
        is_host: p.is_host,
      }));

      await supabaseClient.from("room_players").insert(playersToInsert);

      newRoom = {
        ...insertedRoom,
        players,
      };
    }
  }

  if (!newRoom) {
    newRoom = {
      id: "local-" + Date.now(),
      code,
      name,
      host: hostName,
      type: createType,
      is_private: createVisibility === "private",
      max_players: createMaxPlayers,
      players,
    };
    localRooms.unshift(newRoom);
  }

  closeModal(modalCreate);
  roomNameInput.value = "";

  openWaitingRoom(newRoom, true);
});

/* ==========================================
   9. MODALE REJOINDRE
========================================== */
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
  joinRoomList.innerHTML = `<div class="empty-list-note">Chargement des salons...</div>`;
  const isPrivateTab = tab === "private";
  const rooms = await fetchRooms(isPrivateTab);

  joinRoomList.innerHTML = "";

  if (rooms.length === 0) {
    const note = document.createElement("div");
    note.className = "empty-list-note";
    note.textContent = isPrivateTab
      ? "Aucune partie privée pour le moment."
      : "Aucune partie publique ouverte pour le moment.";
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
          <span>·</span>
          <span>${escapeHtml(room.type)}</span>
          <span>·</span>
          <span>${countLabel}</span>
        </div>
      </div>
      <button class="room-join-btn" type="button">Rejoindre</button>
    `;

    item.querySelector(".room-join-btn").addEventListener("click", () => {
      if (room.players.length >= room.max_players) {
        showToast("Ce salon est complet !");
        return;
      }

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

/* ==========================================
   10. VALIDATION CODE PRIVÉ
========================================== */
const privateCodeInput = document.getElementById("private-code-input");
const privateCodeError = document.getElementById("private-code-error");

privateCodeInput.addEventListener("input", () => {
  privateCodeInput.classList.remove("shake");
  privateCodeError.classList.remove("visible");
});

document.getElementById("btn-cancel-private-code").addEventListener("click", () => {
  pendingPrivateRoom = null;
  closeModal(modalPrivateCode);
});

document.getElementById("btn-validate-private-code").addEventListener("click", async () => {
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

async function joinRoom(room) {
  const pseudo = window.playerPseudo || "Joueur";
  const alreadyIn = room.players.some((p) => !p.is_bot && p.name === pseudo);

  if (!alreadyIn) {
    if (supabaseClient && !room.id.startsWith("local-")) {
      const { error } = await supabaseClient.from("room_players").insert([{
        room_id: room.id,
        name: pseudo,
        is_bot: false,
        is_host: false,
      }]);
      if (error) {
        console.error("Erreur joinRoom:", error);
        showToast("Erreur pour rejoindre le salon");
        return;
      }
    }
    room.players.push({ name: pseudo, is_bot: false, is_host: false });
  }

  closeModal(modalJoin);
  openWaitingRoom(room, false);
}

/* ==========================================
   11. SALLE D'ATTENTE & REALTIME
========================================== */
let activeRoom = null;
let isHostInActiveRoom = false;
let activeChannel = null;

const waitingRoomName = document.getElementById("waiting-room-name");
const waitingRoomType = document.getElementById("waiting-room-type");
const waitingRoomCode = document.getElementById("waiting-room-code");
const waitingSlots = document.getElementById("waiting-slots");
const btnLaunchGame = document.getElementById("btn-launch-game");
const waitingHostNote = document.getElementById("waiting-host-note");

function buildBlackBuddySvg() {
  return `
    <svg viewBox="0 0 200 240" fill="none">
      <path d="M100 24 C126 23, 143 43, 142 68 C141 93, 124 110, 99 110 C75 110, 57 92, 58 67 C59 43, 76 25, 100 24 Z"
            fill="#fffdf8" stroke="#1b222c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M92 25 C95 18, 103 18, 107 26" stroke="#1b222c" stroke-width="4" stroke-linecap="round"/>
      <circle cx="84" cy="64" r="4.4" fill="#1b222c"/>
      <circle cx="115" cy="65" r="4.4" fill="#1b222c"/>
      <path d="M86 81 C93 89, 105 89, 113 81" stroke="#1b222c" stroke-width="4" stroke-linecap="round"/>
      <path d="M100 110 C99 125, 100 140, 100 156" stroke="#1b222c" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M100 128 C82 136, 69 151, 65 168" stroke="#1b222c" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M100 128 C118 136, 131 151, 135 168" stroke="#1b222c" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M100 156 C94 177, 88 195, 84 214" stroke="#1b222c" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 156 C106 177, 112 195, 116 214" stroke="#1b222c" stroke-width="5" stroke-linecap="round"/>
    </svg>
  `;
}

function openWaitingRoom(room, asHost) {
  activeRoom = room;
  isHostInActiveRoom = asHost;

  waitingRoomName.textContent = room.name;
  waitingRoomType.textContent = room.type;
  waitingRoomCode.textContent = room.code;

  renderWaitingSlots();
  updateWaitingControls();
  subscribeToRoom(room);

  lobbyScreen.classList.add("hidden");
  waitingScreen.classList.remove("hidden");
}

async function refreshWaitingPlayers() {
  if (!activeRoom) return;
  if (supabaseClient && !activeRoom.id.startsWith("local-")) {
    const { data, error } = await supabaseClient
      .from("room_players")
      .select("*")
      .eq("room_id", activeRoom.id)
      .order("created_at", { ascending: true });

    if (!error && data) {
      activeRoom.players = data.map((p) => ({
        name: p.name,
        is_bot: p.is_bot,
        is_host: p.is_host,
      }));
    }
  }
  renderWaitingSlots();
}

function subscribeToRoom(room) {
  if (activeChannel) {
    supabaseClient && supabaseClient.removeChannel(activeChannel);
    activeChannel = null;
  }
  if (!supabaseClient || room.id.startsWith("local-")) return;

  activeChannel = supabaseClient
    .channel(`room-players-${room.id}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
      () => {
        refreshWaitingPlayers();
      }
    )
    .subscribe();
}

function renderWaitingSlots() {
  if (!activeRoom) return;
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

    const emoji = player.is_bot ? "🤖" : "🧑";
    let roleLabel = player.is_bot ? "Bot" : "Joueur";
    let roleClass = player.is_bot ? "bot" : "";
    if (player.is_host) {
      roleLabel = "Hôte";
      roleClass = "host";
    }

    card.innerHTML = `
      <div class="slot-emoji">${emoji}</div>
      <div class="slot-buddy">${buildBlackBuddySvg()}</div>
      <div class="slot-name">${escapeHtml(player.name)}</div>
      <div class="slot-role ${roleClass}">${roleLabel}</div>
    `;

    waitingSlots.appendChild(card);
  }
}

function updateWaitingControls() {
  if (isHostInActiveRoom) {
    btnLaunchGame.classList.remove("hidden");
    waitingHostNote.classList.add("hidden");
  } else {
    btnLaunchGame.classList.add("hidden");
    waitingHostNote.classList.remove("hidden");
  }
}

document.getElementById("btn-copy-code").addEventListener("click", async () => {
  if (!activeRoom) return;
  try {
    await navigator.clipboard.writeText(activeRoom.code);
    showToast("Code copié !");
  } catch {
    showToast(`Code : ${activeRoom.code}`);
  }
});

document.getElementById("btn-leave-room").addEventListener("click", () => {
  if (activeChannel && supabaseClient) {
    supabaseClient.removeChannel(activeChannel);
    activeChannel = null;
  }
  activeRoom = null;
  waitingScreen.classList.add("hidden");
  lobbyScreen.classList.remove("hidden");
});

btnLaunchGame.addEventListener("click", () => {
  showToast("Lancement de la partie Z-Skyjo... (plateau à venir)");
  console.log("Lancer la partie :", activeRoom);
});

/* ==========================================
   12. INITIALISATION
========================================== */
window.addEventListener("resize", updateAdaptiveSubtitle);

document.addEventListener("DOMContentLoaded", () => {
  buildCardsBackground();
  updateAdaptiveSubtitle();
});