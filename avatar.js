/* ==========================================
   AVATAR — Personnage + Catalogue + 12 persos complets
========================================== */
const DEFAULT_AVATAR = {
    outline: "#222a35",
    skin: "#fffdf8",
    hat: null,
    head: null,
    face: "default",
    faceAccessory: null,
    neck: null,
    top: null,
    bottom: null,
    shoes: null,
    pet: null,
    character: null, // ← NOUVEAU : personnage complet (prioritaire sur le reste)
  };
  
  const AVATAR_CATEGORIES = [
    { key: "character", label: "Personnages", icon: "🎭" },
    { key: "hat", label: "Chapeaux", icon: "🎩" },
    { key: "head", label: "Tête", icon: "💇" },
    { key: "face", label: "Visage", icon: "🙂" },
    { key: "faceAccessory", label: "Acc. visage", icon: "🕶️" },
    { key: "neck", label: "Acc. cou", icon: "🧣" },
    { key: "top", label: "Haut", icon: "👕" },
    { key: "bottom", label: "Bas", icon: "👖" },
    { key: "shoes", label: "Chaussures", icon: "👟" },
    { key: "pet", label: "Animal", icon: "🐾" },
  ];
  
  /* ==========================================
     12 PERSONNAGES COMPLETS (mode personnage)
  ========================================== */
  const AVATAR_CHARACTERS = [
    // --- HUMAINS (4) ---
    { id: "char_human_classic", name: "Humain classique", price: 0, defaultOwned: true, style: "human", body: "normal", color: "#a8c8f0", skin: "#fffdf8", hair: "#8a6a4a", accent: "#4a6b8c" },
    { id: "char_human_tall", name: "Grand humain", price: 80, style: "human", body: "tall", color: "#68d391", skin: "#fffdf8", hair: "#2d3748", accent: "#2f4a66" },
    { id: "char_human_small", name: "Petit humain", price: 80, style: "human", body: "small", color: "#f7a8b8", skin: "#fffdf8", hair: "#ecc94b", accent: "#a04a6a" },
    { id: "char_human_bulky", name: "Costaud", price: 100, style: "human", body: "bulky", color: "#f56565", skin: "#fffdf8", hair: "#222a35", accent: "#7c2d2d" },
  
    // --- BÂTONS (3) ---
    { id: "char_stick_simple", name: "Stickman simple", price: 0, defaultOwned: true, style: "stick", color: "#222a35", accent: "#ffffff" },
    { id: "char_stick_hat", name: "Stickman à chapeau", price: 60, style: "stick", color: "#222a35", accent: "#ecc94b" },
    { id: "char_stick_neon", name: "Stickman néon", price: 90, style: "stick", color: "#63b3ed", accent: "#ffffff" },
  
    // --- ANIMAUX (3) ---
    { id: "char_cat", name: "Chat", price: 120, style: "cat", color: "#cfe4f7", accent: "#f7a8b8" },
    { id: "char_dog", name: "Chien", price: 120, style: "dog", color: "#c8a87a", accent: "#8a6a4a" },
    { id: "char_bunny", name: "Lapin", price: 120, style: "bunny", color: "#f7fafc", accent: "#f7a8b8" },
  
    // --- CRÉATURES (2) ---
    { id: "char_robot", name: "Robot", price: 200, style: "robot", color: "#a0aec0", accent: "#63b3ed" },
    { id: "char_ghost", name: "Fantôme", price: 200, style: "ghost", color: "#e2e8f0", accent: "#2d3748" },
  ];
  
  const AVATAR_ITEMS = [
    /* ========== CHAPEAUX ========== */
    { id: "hat_none", category: "hat", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "hat_cap_blue", category: "hat", name: "Casquette bleue", price: 30, color: "#a8c8f0", style: "cap", value: { color: "#a8c8f0", style: "cap" } },
    { id: "hat_cap_pink", category: "hat", name: "Casquette rose", price: 30, color: "#f7a8b8", style: "cap", value: { color: "#f7a8b8", style: "cap" } },
    { id: "hat_crown", category: "hat", name: "Couronne dorée", price: 120, color: "#f7e3a1", style: "crown", value: { color: "#f7e3a1", style: "crown" } },
    { id: "hat_beanie", category: "hat", name: "Bonnet", price: 35, color: "#68d391", style: "beanie", value: { color: "#68d391", style: "beanie" } },
    { id: "hat_bucket", category: "hat", name: "Bob", price: 40, color: "#ecc94b", style: "bucket", value: { color: "#ecc94b", style: "bucket" } },
  
    /* ========== TÊTE ========== */
    { id: "head_none", category: "head", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "head_hair_violet", category: "head", name: "Mèche violette", price: 25, color: "#c8a8f0", style: "hair", value: { color: "#c8a8f0", style: "hair" } },
    { id: "head_hair_green", category: "head", name: "Mèche verte", price: 25, color: "#a8d8b9", style: "hair", value: { color: "#a8d8b9", style: "hair" } },
    { id: "head_hair_blue", category: "head", name: "Mèche bleue", price: 25, color: "#a8c8f0", style: "hair", value: { color: "#a8c8f0", style: "hair" } },
    { id: "head_hair_pink", category: "head", name: "Mèche rose", price: 25, color: "#f7a8b8", style: "hair", value: { color: "#f7a8b8", style: "hair" } },
    { id: "head_curly", category: "head", name: "Cheveux bouclés", price: 40, color: "#8a6a4a", style: "curly", value: { color: "#8a6a4a", style: "curly" } },
  
    /* ========== VISAGE ========== */
    { id: "face_default", category: "face", name: "Sourire", price: 0, defaultOwned: true, value: "default" },
    { id: "face_serious", category: "face", name: "Sérieux", price: 20, value: "serious" },
    { id: "face_happy", category: "face", name: "Grand sourire", price: 20, value: "happy" },
    { id: "face_wink", category: "face", name: "Clin d'œil", price: 25, value: "wink" },
    { id: "face_grin", category: "face", name: "Sourire narquois", price: 25, value: "grin" },
  
    /* ========== ACC. VISAGE ========== */
    { id: "faceAcc_none", category: "faceAccessory", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "faceAcc_glasses", category: "faceAccessory", name: "Lunettes rondes", price: 40, color: "#35506b", style: "glasses", value: { color: "#35506b", style: "glasses" } },
    { id: "faceAcc_sunglasses", category: "faceAccessory", name: "Lunettes de soleil", price: 50, color: "#222a35", style: "sunglasses", value: { color: "#222a35", style: "sunglasses" } },
    { id: "faceAcc_mask", category: "faceAccessory", name: "Masque", price: 45, color: "#68d391", style: "mask", value: { color: "#68d391", style: "mask" } },
  
    /* ========== ACC. COU ========== */
    { id: "neck_none", category: "neck", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "neck_scarf_pink", category: "neck", name: "Écharpe rose", price: 35, color: "#f7a8b8", style: "scarf", value: { color: "#f7a8b8", style: "scarf" } },
    { id: "neck_scarf_blue", category: "neck", name: "Écharpe bleue", price: 35, color: "#a8c8f0", style: "scarf", value: { color: "#a8c8f0", style: "scarf" } },
    { id: "neck_chain", category: "neck", name: "Chaîne dorée", price: 60, color: "#f7e3a1", style: "chain", value: { color: "#f7e3a1", style: "chain" } },
  
    /* ========== HAUT ========== */
    { id: "top_none", category: "top", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "top_blue", category: "top", name: "Pull bleu", price: 40, color: "#a8c8f0", style: "sweater", value: { color: "#a8c8f0", style: "sweater" } },
    { id: "top_pink", category: "top", name: "Pull rose", price: 40, color: "#f7a8b8", style: "sweater", value: { color: "#f7a8b8", style: "sweater" } },
    { id: "top_green", category: "top", name: "Pull vert", price: 40, color: "#a8d8b9", style: "sweater", value: { color: "#a8d8b9", style: "sweater" } },
    { id: "top_tshirt_red", category: "top", name: "T-shirt rouge", price: 30, color: "#f56565", style: "tshirt", value: { color: "#f56565", style: "tshirt" } },
    { id: "top_tshirt_white", category: "top", name: "T-shirt blanc", price: 30, color: "#f7fafc", style: "tshirt", value: { color: "#f7fafc", style: "tshirt" } },
    { id: "top_jacket_dark", category: "top", name: "Veste noire", price: 60, color: "#2d3748", style: "jacket", value: { color: "#2d3748", style: "jacket" } },
    { id: "top_jacket_blue", category: "top", name: "Veste bleue", price: 60, color: "#4a6b8c", style: "jacket", value: { color: "#4a6b8c", style: "jacket" } },
    { id: "top_hoodie_grey", category: "top", name: "Sweat à capuche gris", price: 50, color: "#a0aec0", style: "hoodie", value: { color: "#a0aec0", style: "hoodie" } },
    { id: "top_hoodie_pink", category: "top", name: "Sweat à capuche rose", price: 50, color: "#f7a8b8", style: "hoodie", value: { color: "#f7a8b8", style: "hoodie" } },
    { id: "top_tank_yellow", category: "top", name: "Débardeur jaune", price: 25, color: "#ecc94b", style: "tank", value: { color: "#ecc94b", style: "tank" } },
    { id: "top_stripe", category: "top", name: "T-shirt rayé", price: 45, color: "#63b3ed", style: "stripe", value: { color: "#63b3ed", style: "stripe" } },
    { id: "top_pocket", category: "top", name: "Pull à poche", price: 45, color: "#68d391", style: "pocket", value: { color: "#68d391", style: "pocket" } },
    { id: "top_vest", category: "top", name: "Gilet gris", price: 55, color: "#a0aec0", style: "vest", value: { color: "#a0aec0", style: "vest" } },
  
    /* ========== BAS ========== */
    { id: "bottom_none", category: "bottom", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "bottom_blue", category: "bottom", name: "Short bleu", price: 30, color: "#a8c8f0", style: "shorts", value: { color: "#a8c8f0", style: "shorts" } },
    { id: "bottom_yellow", category: "bottom", name: "Short jaune", price: 30, color: "#f7e3a1", style: "shorts", value: { color: "#f7e3a1", style: "shorts" } },
    { id: "bottom_pants_dark", category: "bottom", name: "Pantalon noir", price: 50, color: "#2d3748", style: "pants", value: { color: "#2d3748", style: "pants" } },
    { id: "bottom_pants_blue", category: "bottom", name: "Pantalon bleu", price: 50, color: "#4a6b8c", style: "pants", value: { color: "#4a6b8c", style: "pants" } },
    { id: "bottom_jeans", category: "bottom", name: "Jean", price: 55, color: "#63b3ed", style: "jeans", value: { color: "#63b3ed", style: "jeans" } },
    { id: "bottom_skirt_pink", category: "bottom", name: "Jupe rose", price: 40, color: "#f7a8b8", style: "skirt", value: { color: "#f7a8b8", style: "skirt" } },
    { id: "bottom_skirt_purple", category: "bottom", name: "Jupe violette", price: 40, color: "#c8a8f0", style: "skirt", value: { color: "#c8a8f0", style: "skirt" } },
    { id: "bottom_sweatpants", category: "bottom", name: "Jogging gris", price: 40, color: "#a0aec0", style: "sweatpants", value: { color: "#a0aec0", style: "sweatpants" } },
    { id: "bottom_plaid", category: "bottom", name: "Short à carreaux", price: 45, color: "#f56565", style: "plaid", value: { color: "#f56565", style: "plaid" } },
  
    /* ========== CHAUSSURES ========== */
    { id: "shoes_none", category: "shoes", name: "Aucune", price: 0, defaultOwned: true, value: null },
    { id: "shoes_blue", category: "shoes", name: "Baskets bleues", price: 30, color: "#a8c8f0", style: "sneakers", value: { color: "#a8c8f0", style: "sneakers" } },
    { id: "shoes_pink", category: "shoes", name: "Baskets roses", price: 30, color: "#f7a8b8", style: "sneakers", value: { color: "#f7a8b8", style: "sneakers" } },
    { id: "shoes_black", category: "shoes", name: "Baskets noires", price: 30, color: "#2d3748", style: "sneakers", value: { color: "#2d3748", style: "sneakers" } },
    { id: "shoes_high_red", category: "shoes", name: "Baskets montantes rouges", price: 50, color: "#f56565", style: "high", value: { color: "#f56565", style: "high" } },
    { id: "shoes_boots", category: "shoes", name: "Bottes marron", price: 55, color: "#8a6a4a", style: "boots", value: { color: "#8a6a4a", style: "boots" } },
    { id: "shoes_sandals", category: "shoes", name: "Sandales", price: 25, color: "#ecc94b", style: "sandals", value: { color: "#ecc94b", style: "sandals" } },
  
    /* ========== ANIMAUX (pet companion) ========== */
    { id: "pet_none", category: "pet", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "pet_cat_blue", category: "pet", name: "Chat bleu", price: 80, color: "#cfe4f7", style: "cat", value: { color: "#cfe4f7", style: "cat" } },
    { id: "pet_cat_pink", category: "pet", name: "Chat rose", price: 80, color: "#f7cfe0", style: "cat", value: { color: "#f7cfe0", style: "cat" } },
    { id: "pet_dog", category: "pet", name: "Chien", price: 90, color: "#c8a87a", style: "dog", value: { color: "#c8a87a", style: "dog" } },
    { id: "pet_bunny", category: "pet", name: "Lapin", price: 85, color: "#f7fafc", style: "bunny", value: { color: "#f7fafc", style: "bunny" } },
  ];
  
  function getItemById(id) {
    return AVATAR_ITEMS.find((i) => i.id === id) || null;
  }
  function getCharacterById(id) {
    return AVATAR_CHARACTERS.find((c) => c.id === id) || null;
  }
  
  function resolveSlotValue(val) {
    if (!val) return null;
    if (typeof val === "string") {
      const item = getItemById(val);
      return item ? item.value : val;
    }
    return val;
  }
  
  /* ==========================================
     RENDU DU PERSONNAGE COMPLET
  ========================================== */
  function renderAvatarSVG(config = {}) {
    const c = { ...DEFAULT_AVATAR, ...config };
  
    // MODE PERSONNAGE COMPLET ?
    if (c.character) {
      const char = getCharacterById(c.character);
      if (char) {
        return renderCharacterSVG(char);
      }
    }
  
    // MODE CUSTOM (comme avant)
    const outline = c.outline || "#222a35";
    const skin = c.skin || "#fffdf8";
  
    const hat = resolveSlotValue(c.hat);
    const head = resolveSlotValue(c.head);
    const face = resolveSlotValue(c.face);
    const faceAccessory = resolveSlotValue(c.faceAccessory);
    const neck = resolveSlotValue(c.neck);
    const top = resolveSlotValue(c.top);
    const bottom = resolveSlotValue(c.bottom);
    const shoes = resolveSlotValue(c.shoes);
    const pet = resolveSlotValue(c.pet);
  
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g data-slot="pet">${renderPet(pet, outline)}</g>
        <g data-slot="legs">
          <path d="M86 178 C85 200, 84 214, 82 228" stroke="${outline}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M86 178 C85 200, 84 214, 82 228" stroke="${skin}" stroke-width="6" stroke-linecap="round" fill="none"/>
          <path d="M114 178 C115 200, 116 214, 118 228" stroke="${outline}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M114 178 C115 200, 116 214, 118 228" stroke="${skin}" stroke-width="6" stroke-linecap="round" fill="none"/>
        </g>
        <g data-slot="shoes">${renderShoes(shoes, outline)}</g>
        <g data-slot="bottom">${renderBottom(bottom, outline, skin)}</g>
        <g data-slot="body">
          <path d="M80 132 C66 142, 58 158, 54 176" stroke="${outline}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M80 132 C66 142, 58 158, 54 176" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="53" cy="179" r="6" fill="${skin}" stroke="${outline}" stroke-width="3"/>
          <path d="M120 132 C134 142, 142 158, 146 176" stroke="${outline}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M120 132 C134 142, 142 158, 146 176" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="147" cy="179" r="6" fill="${skin}" stroke="${outline}" stroke-width="3"/>
          <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
                fill="${skin}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M100 108 C99 116, 100 122, 100 128" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g data-slot="top">${renderTop(top, outline, skin)}</g>
        <g data-slot="head">
          <path d="M100 22 C128 21, 146 44, 145 70 C144 97, 125 114, 99 114 C73 114, 55 96, 56 69 C57 43, 74 24, 100 22 Z"
                fill="${skin}" stroke="${outline}" stroke-width="4.6" stroke-linejoin="round"/>
          <path d="M91 23 C94 15, 104 15, 108 24" stroke="${outline}" stroke-width="3.6" stroke-linecap="round"/>
        </g>
        <g data-slot="face">${renderFace(face, outline)}</g>
        <g data-slot="face-accessory">${renderFaceAccessory(faceAccessory, outline)}</g>
        <g data-slot="neck">${renderNeck(neck, outline)}</g>
        <g data-slot="head-item">${renderHeadItem(head, outline)}</g>
        <g data-slot="hat">${renderHat(hat, outline)}</g>
      </svg>
    `;
  }
  
  /* ==========================================
     RENDU PERSONNAGE COMPLET (SVG dédié)
  ========================================== */
  function renderCharacterSVG(char) {
    const style = char.style;
  
    if (style === "stick") {
      return renderStickCharacter(char);
    }
    if (style === "cat" || style === "dog" || style === "bunny") {
      return renderAnimalCharacter(char);
    }
    if (style === "robot") {
      return renderRobotCharacter(char);
    }
    if (style === "ghost") {
      return renderGhostCharacter(char);
    }
    // human (default)
    return renderHumanCharacter(char);
  }
  
  function renderHumanCharacter(char) {
    const outline = "#222a35";
    const skin = char.skin || "#fffdf8";
    const color = char.color || "#a8c8f0";
    const hair = char.hair || "#8a6a4a";
    const accent = char.accent || "#4a6b8c";
  
    // Différentes tailles / proportions
    let scaleX = 1, scaleY = 1, yOffset = 0;
    if (char.body === "tall") { scaleY = 1.12; yOffset = -10; }
    if (char.body === "small") { scaleY = 0.86; scaleX = 0.94; yOffset = 20; }
    if (char.body === "bulky") { scaleX = 1.2; scaleY = 1.02; yOffset = 0; }
  
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(100, 125) scale(${scaleX}, ${scaleY}) translate(-100, -125) translate(0, ${yOffset})">
  
          <!-- Jambes -->
          <path d="M86 178 C85 200, 84 216, 82 230" stroke="${outline}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M86 178 C85 200, 84 216, 82 230" stroke="${skin}" stroke-width="6" stroke-linecap="round" fill="none"/>
          <path d="M114 178 C115 200, 116 216, 118 230" stroke="${outline}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M114 178 C115 200, 116 216, 118 230" stroke="${skin}" stroke-width="6" stroke-linecap="round" fill="none"/>
  
          <!-- Chaussures -->
          <path d="M68 230 C78 224, 94 224, 96 236 C86 240, 74 240, 64 236 Z" fill="${accent}" stroke="${outline}" stroke-width="3.4"/>
          <path d="M132 230 C122 224, 106 224, 104 236 C114 240, 126 240, 136 236 Z" fill="${accent}" stroke="${outline}" stroke-width="3.4"/>
  
          <!-- Short / bas -->
          <path d="M78 174 C90 170, 110 170, 122 174 L124 186 C112 192, 88 192, 76 186 Z" fill="${accent}" stroke="${outline}" stroke-width="3.6"/>
  
          <!-- Bras -->
          <path d="M80 132 C66 142, 58 158, 54 176" stroke="${outline}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M80 132 C66 142, 58 158, 54 176" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="53" cy="179" r="6" fill="${skin}" stroke="${outline}" stroke-width="3"/>
          <path d="M120 132 C134 142, 142 158, 146 176" stroke="${outline}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M120 132 C134 142, 142 158, 146 176" stroke="${skin}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="147" cy="179" r="6" fill="${skin}" stroke="${outline}" stroke-width="3"/>
  
          <!-- Torse (t-shirt de la couleur) -->
          <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
                fill="${color}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M88 122 C94 128, 106 128, 112 122" stroke="${outline}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  
          <!-- Cou -->
          <path d="M100 108 C99 116, 100 122, 100 128" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
  
          <!-- Tête -->
          <path d="M100 22 C128 21, 146 44, 145 70 C144 97, 125 114, 99 114 C73 114, 55 96, 56 69 C57 43, 74 24, 100 22 Z"
                fill="${skin}" stroke="${outline}" stroke-width="4.6" stroke-linejoin="round"/>
  
          <!-- Cheveux -->
          <path d="M60 56 C68 28, 132 28, 140 56 C124 42, 76 42, 60 56 Z" fill="${hair}" stroke="${outline}" stroke-width="3.6"/>
  
          <!-- Visage -->
          <circle cx="83" cy="67" r="4.5" fill="${outline}"/>
          <circle cx="116" cy="67" r="4.5" fill="${outline}"/>
          <path d="M87 84 C94 92, 106 92, 113 84" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }
  
  function renderStickCharacter(char) {
    const color = char.color || "#222a35";
    const accent = char.accent || "#ffffff";
    const isNeon = char.id === "char_stick_neon";
    const hasHat = char.id === "char_stick_hat";
  
    const glow = isNeon ? `filter="drop-shadow(0 0 8px ${color})"` : "";
  
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g ${glow}>
          <!-- Tête -->
          <circle cx="100" cy="60" r="34" fill="none" stroke="${color}" stroke-width="6"/>
          <!-- Yeux -->
          <circle cx="88" cy="56" r="4" fill="${color}"/>
          <circle cx="112" cy="56" r="4" fill="${color}"/>
          <!-- Sourire -->
          <path d="M88 72 C94 78, 106 78, 112 72" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
  
          <!-- Corps -->
          <path d="M100 94 L100 175" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
          <!-- Bras -->
          <path d="M100 115 L55 145" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
          <path d="M100 115 L145 145" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
          <!-- Jambes -->
          <path d="M100 175 L72 228" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
          <path d="M100 175 L128 228" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
  
          ${hasHat ? `
            <!-- Chapeau -->
            <path d="M66 38 L100 8 L134 38 Z" fill="${accent}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>
            <rect x="58" y="36" width="84" height="8" rx="4" fill="${accent}" stroke="${color}" stroke-width="4"/>
          ` : ""}
  
          ${isNeon ? `
            <!-- Petites étoiles autour -->
            <circle cx="40" cy="80" r="3" fill="${accent}" opacity="0.8"/>
            <circle cx="160" cy="80" r="3" fill="${accent}" opacity="0.8"/>
            <circle cx="30" cy="180" r="2.5" fill="${accent}" opacity="0.8"/>
            <circle cx="170" cy="180" r="2.5" fill="${accent}" opacity="0.8"/>
          ` : ""}
        </g>
      </svg>
    `;
  }
  
  function renderAnimalCharacter(char) {
    const outline = "#222a35";
    const color = char.color || "#cfe4f7";
    const accent = char.accent || "#f7a8b8";
    const style = char.style;
  
    if (style === "cat") {
      return `
        <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Corps du chat -->
          <path d="M70 130 C70 100, 130 100, 130 130 L128 220 C110 226, 90 226, 72 220 Z"
                fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
          <!-- Bras/Pattes avant -->
          <path d="M72 150 C60 160, 56 180, 58 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M72 150 C60 160, 56 180, 58 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <path d="M128 150 C140 160, 144 180, 142 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M128 150 C140 160, 144 180, 142 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  
          <!-- Pieds -->
          <ellipse cx="88" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
          <ellipse cx="112" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
  
          <!-- Tête du chat (plus grosse) -->
          <path d="M100 26 C138 26, 160 56, 158 84 C156 112, 130 130, 100 130 C70 130, 44 112, 42 84 C40 56, 62 26, 100 26 Z"
                fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
          <!-- Oreilles -->
          <path d="M56 44 L40 6 L76 22 Z" fill="${color}" stroke="${outline}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M144 44 L160 6 L124 22 Z" fill="${color}" stroke="${outline}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M58 40 L48 18 L70 26 Z" fill="${accent}" stroke="${outline}" stroke-width="2.5"/>
          <path d="M142 40 L152 18 L130 26 Z" fill="${accent}" stroke="${outline}" stroke-width="2.5"/>
  
          <!-- Yeux -->
          <ellipse cx="80" cy="80" rx="7" ry="9" fill="${outline}"/>
          <ellipse cx="120" cy="80" rx="7" ry="9" fill="${outline}"/>
          <circle cx="82" cy="78" r="2.5" fill="#ffffff"/>
          <circle cx="122" cy="78" r="2.5" fill="#ffffff"/>
  
          <!-- Nez + bouche -->
          <path d="M96 96 L100 100 L104 96 Z" fill="${accent}" stroke="${outline}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M100 100 C100 106, 94 108, 90 104" stroke="${outline}" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M100 100 C100 106, 106 108, 110 104" stroke="${outline}" stroke-width="3" stroke-linecap="round" fill="none"/>
  
          <!-- Moustaches -->
          <path d="M58 90 L36 86 M58 96 L36 100 M142 90 L164 86 M142 96 L164 100" stroke="${outline}" stroke-width="2.5" stroke-linecap="round"/>
  
          <!-- Queue -->
          <path d="M130 200 C160 200, 172 170, 158 148 C154 142, 148 144, 150 150 C158 168, 148 186, 130 188 Z"
                fill="${color}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
        </svg>
      `;
    }
  
    if (style === "dog") {
      return `
        <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Corps -->
          <path d="M70 130 C70 100, 130 100, 130 130 L128 220 C110 226, 90 226, 72 220 Z"
                fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
          <!-- Pattes -->
          <path d="M72 150 C60 160, 56 180, 58 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M72 150 C60 160, 56 180, 58 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <path d="M128 150 C140 160, 144 180, 142 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M128 150 C140 160, 144 180, 142 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <ellipse cx="88" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
          <ellipse cx="112" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
  
          <!-- Tête du chien -->
          <path d="M100 26 C138 26, 160 56, 158 84 C156 112, 130 130, 100 130 C70 130, 44 112, 42 84 C40 56, 62 26, 100 26 Z"
                fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
          <!-- Oreilles tombantes -->
          <path d="M58 40 C44 44, 38 66, 44 84 C50 82, 56 76, 60 68 Z" fill="${accent}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M142 40 C156 44, 162 66, 156 84 C150 82, 144 76, 140 68 Z" fill="${accent}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
  
          <!-- Yeux -->
          <circle cx="80" cy="82" r="6" fill="${outline}"/>
          <circle cx="120" cy="82" r="6" fill="${outline}"/>
          <circle cx="82" cy="80" r="2" fill="#ffffff"/>
          <circle cx="122" cy="80" r="2" fill="#ffffff"/>
  
          <!-- Museau -->
          <ellipse cx="100" cy="102" rx="16" ry="10" fill="${accent}" stroke="${outline}" stroke-width="3"/>
          <ellipse cx="100" cy="98" rx="5" ry="3.5" fill="${outline}"/>
          <path d="M100 100 C100 108, 94 110, 88 106" stroke="${outline}" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M100 100 C100 108, 106 110, 112 106" stroke="${outline}" stroke-width="3" stroke-linecap="round" fill="none"/>
  
          <!-- Queue -->
          <path d="M130 200 C160 200, 172 170, 158 148 C154 142, 148 144, 150 150 C158 168, 148 186, 130 188 Z"
                fill="${color}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
        </svg>
      `;
    }
  
    // bunny
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Corps du lapin -->
        <path d="M70 130 C70 100, 130 100, 130 130 L128 220 C110 226, 90 226, 72 220 Z"
              fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
        <!-- Pattes -->
        <path d="M72 150 C60 160, 56 180, 58 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M72 150 C60 160, 56 180, 58 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M128 150 C140 160, 144 180, 142 200" stroke="${outline}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M128 150 C140 160, 144 180, 142 200" stroke="${color}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <ellipse cx="88" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <ellipse cx="112" cy="222" rx="12" ry="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
  
        <!-- Tête du lapin -->
        <path d="M100 40 C132 40, 154 66, 154 92 C154 118, 130 134, 100 134 C70 134, 46 118, 46 92 C46 66, 68 40, 100 40 Z"
              fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
  
        <!-- Longues oreilles -->
        <path d="M66 44 C56 6, 68 -12, 84 6 C88 16, 86 30, 82 44 Z" fill="${color}" stroke="${outline}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M134 44 C144 6, 132 -12, 116 6 C112 16, 114 30, 118 44 Z" fill="${color}" stroke="${outline}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M70 36 C64 12, 72 0, 80 14 C82 20, 82 28, 80 36 Z" fill="${accent}" opacity="0.7"/>
        <path d="M130 36 C136 12, 128 0, 120 14 C118 20, 118 28, 120 36 Z" fill="${accent}" opacity="0.7"/>
  
        <!-- Yeux -->
        <circle cx="82" cy="90" r="5" fill="${outline}"/>
        <circle cx="118" cy="90" r="5" fill="${outline}"/>
        <circle cx="83" cy="88" r="2" fill="#ffffff"/>
        <circle cx="119" cy="88" r="2" fill="#ffffff"/>
  
        <!-- Nez -->
        <ellipse cx="100" cy="104" rx="4" ry="3" fill="${accent}" stroke="${outline}" stroke-width="2"/>
        <path d="M100 106 C100 112, 94 114, 90 110" stroke="${outline}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M100 106 C100 112, 106 114, 110 110" stroke="${outline}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  
        <!-- Petite queue -->
        <circle cx="140" cy="196" r="12" fill="#ffffff" stroke="${outline}" stroke-width="3.5"/>
      </svg>
    `;
  }
  
  function renderRobotCharacter(char) {
    const outline = "#222a35";
    const color = char.color || "#a0aec0";
    const accent = char.accent || "#63b3ed";
  
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Antenne -->
        <path d="M100 22 L100 46" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="100" cy="18" r="8" fill="${accent}" stroke="${outline}" stroke-width="3"/>
        <circle cx="100" cy="18" r="3" fill="#ffffff"/>
  
        <!-- Tête carrée -->
        <rect x="56" y="46" width="88" height="80" rx="10" fill="${color}" stroke="${outline}" stroke-width="5"/>
        <!-- Écran yeux -->
        <rect x="68" y="64" width="64" height="34" rx="6" fill="${accent}" stroke="${outline}" stroke-width="3"/>
        <circle cx="84" cy="80" r="6" fill="${outline}"/>
        <circle cx="116" cy="80" r="6" fill="${outline}"/>
        <circle cx="86" cy="78" r="2" fill="#ffffff"/>
        <circle cx="118" cy="78" r="2" fill="#ffffff"/>
        <!-- Bouche -->
        <rect x="82" y="106" width="36" height="8" rx="3" fill="${outline}"/>
        <path d="M90 106 L90 114 M100 106 L100 114 M110 106 L110 114" stroke="${color}" stroke-width="1.8"/>
  
        <!-- Cou -->
        <rect x="92" y="126" width="16" height="10" fill="${color}" stroke="${outline}" stroke-width="3"/>
  
        <!-- Corps -->
        <rect x="68" y="136" width="64" height="76" rx="10" fill="${color}" stroke="${outline}" stroke-width="5"/>
        <!-- Détails du corps -->
        <circle cx="100" cy="156" r="8" fill="${accent}" stroke="${outline}" stroke-width="3"/>
        <rect x="82" y="176" width="36" height="6" rx="3" fill="${outline}" opacity="0.4"/>
        <rect x="82" y="190" width="36" height="6" rx="3" fill="${outline}" opacity="0.4"/>
  
        <!-- Bras -->
        <rect x="42" y="140" width="22" height="60" rx="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <rect x="136" y="140" width="22" height="60" rx="6" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <!-- Mains -->
        <circle cx="53" cy="206" r="10" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <circle cx="147" cy="206" r="10" fill="${color}" stroke="${outline}" stroke-width="4"/>
  
        <!-- Jambes -->
        <rect x="76" y="212" width="22" height="26" rx="5" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <rect x="102" y="212" width="22" height="26" rx="5" fill="${color}" stroke="${outline}" stroke-width="4"/>
        <!-- Pieds -->
        <rect x="70" y="232" width="34" height="14" rx="5" fill="${accent}" stroke="${outline}" stroke-width="3.5"/>
        <rect x="96" y="232" width="34" height="14" rx="5" fill="${accent}" stroke="${outline}" stroke-width="3.5"/>
      </svg>
    `;
  }
  
  function renderGhostCharacter(char) {
    const outline = "#222a35";
    const color = char.color || "#e2e8f0";
    const accent = char.accent || "#2d3748";
  
    return `
      <svg class="avatar-svg" viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Corps fantôme (ondulé en bas) -->
        <path d="M60 90 C60 40, 140 40, 140 90 L140 180 C140 196, 128 196, 128 180 C128 196, 116 196, 116 180 C116 196, 104 196, 104 180 C104 196, 92 196, 92 180 C92 196, 80 196, 80 180 C80 196, 68 196, 68 180 C68 196, 60 196, 60 180 Z"
              fill="${color}" stroke="${outline}" stroke-width="5" stroke-linejoin="round" opacity="0.92"/>
  
        <!-- Yeux -->
        <ellipse cx="82" cy="100" rx="8" ry="12" fill="${outline}"/>
        <ellipse cx="118" cy="100" rx="8" ry="12" fill="${outline}"/>
        <circle cx="84" cy="96" r="3" fill="#ffffff"/>
        <circle cx="120" cy="96" r="3" fill="#ffffff"/>
  
        <!-- Bouche -->
        <ellipse cx="100" cy="130" rx="12" ry="14" fill="${outline}"/>
  
        <!-- Petites mains -->
        <path d="M46 140 C36 140, 30 148, 34 156 C38 158, 46 156, 52 152" fill="${color}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M154 140 C164 140, 170 148, 166 156 C162 158, 154 156, 148 152" fill="${color}" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
  
        <!-- Petits nuages -->
        <circle cx="30" cy="60" r="8" fill="${color}" opacity="0.4"/>
        <circle cx="170" cy="60" r="10" fill="${color}" opacity="0.4"/>
        <circle cx="20" cy="200" r="6" fill="${color}" opacity="0.3"/>
        <circle cx="180" cy="200" r="7" fill="${color}" opacity="0.3"/>
      </svg>
    `;
  }
  
  /* ==========================================
     VISAGE / ACC / CHEVEUX / CHAPEAUX / HAUT / BAS / CHAUSSURES / ANIMAUX
     (identiques à la version précédente)
  ========================================== */
  function renderFace(face, outline) {
    if (face === "none") return "";
    if (face === "serious") {
      return `
        <circle cx="83" cy="67" r="4.5" fill="${outline}"/>
        <circle cx="116" cy="67" r="4.5" fill="${outline}"/>
        <path d="M86 86 C94 82, 106 82, 114 86" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      `;
    }
    if (face === "happy") {
      return `
        <path d="M76 66 C80 60, 86 60, 90 66" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M109 66 C113 60, 119 60, 123 66" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M84 82 C92 96, 108 96, 116 82" stroke="${outline}" stroke-width="4.2" stroke-linecap="round"/>
        <ellipse cx="72" cy="78" rx="6.5" ry="3.8" fill="#f7a8b8" opacity="0.6"/>
        <ellipse cx="128" cy="78" rx="6.5" ry="3.8" fill="#f7a8b8" opacity="0.6"/>
      `;
    }
    if (face === "wink") {
      return `
        <circle cx="83" cy="67" r="4.5" fill="${outline}"/>
        <path d="M110 67 C115 62, 120 62, 125 67" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M87 84 C94 92, 106 92, 113 84" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="72" cy="78" rx="6.5" ry="3.8" fill="#f7a8b8" opacity="0.6"/>
      `;
    }
    if (face === "grin") {
      return `
        <circle cx="83" cy="67" r="4.5" fill="${outline}"/>
        <circle cx="116" cy="67" r="4.5" fill="${outline}"/>
        <path d="M82 82 C90 90, 110 90, 118 82" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
        <path d="M90 84 C94 88, 106 88, 110 84" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      `;
    }
    return `
      <circle cx="83" cy="67" r="4.5" fill="${outline}"/>
      <circle cx="116" cy="67" r="4.5" fill="${outline}"/>
      <path d="M87 84 C94 92, 106 92, 113 84" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="73" cy="78" rx="6.5" ry="3.8" fill="#f7a8b8" opacity="0.6"/>
      <ellipse cx="127" cy="78" rx="6.5" ry="3.8" fill="#f7a8b8" opacity="0.6"/>
    `;
  }
  
  function renderFaceAccessory(acc, outline) {
    if (!acc) return "";
    const color = acc.color || "#35506b";
    if (acc.style === "sunglasses") {
      return `
        <rect x="68" y="56" width="30" height="20" rx="8" fill="${color}" opacity="0.88"/>
        <rect x="101" y="56" width="30" height="20" rx="8" fill="${color}" opacity="0.88"/>
        <path d="M98 64 C100 62, 101 62, 102 64" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
      `;
    }
    if (acc.style === "mask") {
      return `
        <path d="M72 76 C82 72, 118 72, 128 76 C130 92, 122 104, 100 104 C78 104, 70 92, 72 76 Z"
              fill="${color}" stroke="${outline}" stroke-width="3" stroke-linejoin="round" opacity="0.92"/>
        <path d="M78 84 C86 88, 114 88, 122 84" stroke="${outline}" stroke-width="2.5" stroke-linecap="round"/>
      `;
    }
    return `
      <circle cx="83" cy="67" r="12" fill="none" stroke="${color}" stroke-width="3.5"/>
      <circle cx="116" cy="67" r="12" fill="none" stroke="${color}" stroke-width="3.5"/>
      <path d="M95 67 C99 64, 104 64, 107 67" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  }
  
  function renderNeck(neck, outline) {
    if (!neck) return "";
    const color = neck.color || "#f7a8b8";
    if (neck.style === "chain") {
      return `
        <path d="M86 116 C90 124, 96 128, 100 130 C104 128, 110 124, 114 116" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="100" cy="132" r="4" fill="${color}" stroke="${outline}" stroke-width="2.4"/>
      `;
    }
    return `
      <path d="M76 114 C90 122, 110 122, 124 114 C126 124, 118 132, 100 134 C82 132, 74 124, 76 114 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M114 128 C118 142, 116 152, 112 158" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
      <path d="M114 128 C118 142, 116 152, 112 158" stroke="${outline}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    `;
  }
  
  function renderHeadItem(head, outline) {
    if (!head) return "";
    const color = head.color || "#c8a8f0";
    if (head.style === "curly") {
      return `
        <circle cx="62" cy="46" r="14" fill="${color}" stroke="${outline}" stroke-width="3"/>
        <circle cx="80" cy="30" r="15" fill="${color}" stroke="${outline}" stroke-width="3"/>
        <circle cx="100" cy="22" r="16" fill="${color}" stroke="${outline}" stroke-width="3"/>
        <circle cx="120" cy="30" r="15" fill="${color}" stroke="${outline}" stroke-width="3"/>
        <circle cx="138" cy="46" r="14" fill="${color}" stroke="${outline}" stroke-width="3"/>
      `;
    }
    return `
      <path d="M60 56 C68 28, 132 28, 140 56 C124 42, 76 42, 60 56 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
    `;
  }
  
  function renderHat(hat, outline) {
    if (!hat) return "";
    const color = hat.color || "#a8c8f0";
    if (hat.style === "crown") {
      return `
        <path d="M68 40 L74 16 L86 32 L100 12 L114 32 L126 16 L132 40 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
      `;
    }
    if (hat.style === "beanie") {
      return `
        <path d="M62 46 C68 18, 132 18, 138 46 Z" fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
        <rect x="58" y="42" width="84" height="14" rx="7" fill="${color}" stroke="${outline}" stroke-width="3.4"/>
        <circle cx="100" cy="14" r="6" fill="${color}" stroke="${outline}" stroke-width="3"/>
      `;
    }
    if (hat.style === "bucket") {
      return `
        <path d="M68 42 C72 26, 128 26, 132 42 Z" fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M56 44 C62 52, 138 52, 144 44 C142 54, 136 58, 128 58 L72 58 C64 58, 58 54, 56 44 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
      `;
    }
    return `
      <path d="M62 46 C70 18, 130 18, 138 46 C124 36, 76 36, 62 46 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M138 46 C154 46, 162 50, 164 56 C154 56, 144 54, 136 50 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
    `;
  }
  
  function renderTop(top, outline, skin) {
    if (!top) return "";
    const color = top.color || "#a8c8f0";
    const style = top.style || "sweater";
  
    if (style === "tshirt") {
      return `
        <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C74 130, 72 138, 74 144 L82 138 C80 130, 80 126, 78 122 Z" fill="${color}" stroke="${outline}" stroke-width="3.4"/>
        <path d="M122 122 C126 130, 128 138, 126 144 L118 138 C120 130, 120 126, 122 122 Z" fill="${color}" stroke="${outline}" stroke-width="3.4"/>
        <path d="M88 122 C94 128, 106 128, 112 122" stroke="${outline}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M80 178 C92 183, 108 183, 120 178" stroke="${outline}" stroke-width="2" fill="none" opacity="0.4"/>
      `;
    }
    if (style === "jacket") {
      return `
        <path d="M78 122 L80 122 C84 140, 84 162, 82 180 L70 180 C68 162, 68 140, 78 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M122 122 L120 122 C116 140, 116 162, 118 180 L130 180 C132 162, 132 140, 122 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C88 118, 112 118, 122 122" stroke="${outline}" stroke-width="3.6" fill="none"/>
        <path d="M92 130 L108 130 L108 180 L92 180 Z" fill="${skin}" opacity="0.9"/>
        <path d="M80 122 L88 132 L84 140 L76 130 Z" fill="${color}" stroke="${outline}" stroke-width="2.6"/>
        <path d="M120 122 L112 132 L116 140 L124 130 Z" fill="${color}" stroke="${outline}" stroke-width="2.6"/>
        <path d="M78 122 C72 132, 66 148, 58 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M122 122 C128 132, 134 148, 142 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
      `;
    }
    if (style === "hoodie") {
      return `
        <path d="M76 118 C82 104, 118 104, 124 118 C124 126, 122 130, 120 132 L80 132 C78 130, 76 126, 76 118 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C72 132, 66 148, 58 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M122 122 C128 132, 134 148, 142 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M94 128 C94 136, 94 142, 94 148" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M106 128 C106 136, 106 142, 106 148" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M86 160 L114 160 L112 174 L88 174 Z" fill="none" stroke="${outline}" stroke-width="2" opacity="0.45"/>
      `;
    }
    if (style === "tank") {
      return `
        <path d="M82 122 C90 119, 110 119, 118 122 C122 140, 122 164, 118 180 C110 185, 90 185, 82 180 C78 164, 78 140, 82 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M84 122 L84 118" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
        <path d="M116 122 L116 118" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
        <path d="M88 122 C94 128, 106 128, 112 122" stroke="${outline}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      `;
    }
    if (style === "stripe") {
      return `
        <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C74 130, 72 138, 74 144 L82 138 C80 130, 80 126, 78 122 Z" fill="${color}" stroke="${outline}" stroke-width="3.4"/>
        <path d="M122 122 C126 130, 128 138, 126 144 L118 138 C120 130, 120 126, 122 122 Z" fill="${color}" stroke="${outline}" stroke-width="3.4"/>
        <path d="M80 132 C92 128, 108 128, 120 132" stroke="#ffffff" stroke-width="6" fill="none"/>
        <path d="M78 148 C92 144, 108 144, 122 148" stroke="#ffffff" stroke-width="6" fill="none"/>
        <path d="M78 164 C92 160, 108 160, 122 164" stroke="#ffffff" stroke-width="6" fill="none"/>
      `;
    }
    if (style === "pocket") {
      return `
        <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 122 C72 132, 66 148, 58 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M122 122 C128 132, 134 148, 142 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M88 152 L112 152 L110 172 L90 172 Z" fill="none" stroke="${outline}" stroke-width="2.4" opacity="0.5"/>
        <path d="M88 122 C94 128, 106 128, 112 122" stroke="${outline}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      `;
    }
    if (style === "vest") {
      return `
        <path d="M80 122 L82 122 C86 140, 86 162, 84 180 L74 180 C72 162, 72 140, 80 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M120 122 L118 122 C114 140, 114 162, 116 180 L126 180 C128 162, 128 140, 120 122 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M80 122 C74 130, 70 142, 66 158" stroke="${outline}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <path d="M80 122 C74 130, 70 142, 66 158" stroke="${skin}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M120 122 C126 130, 130 142, 134 158" stroke="${outline}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <path d="M120 122 C126 130, 130 142, 134 158" stroke="${skin}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="100" cy="140" r="2.5" fill="${outline}"/>
        <circle cx="100" cy="155" r="2.5" fill="${outline}"/>
        <circle cx="100" cy="170" r="2.5" fill="${outline}"/>
      `;
    }
    return `
      <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 186, 90 186, 78 180 C70 164, 70 140, 78 122 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M78 122 C72 132, 66 148, 58 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M122 122 C128 132, 134 148, 142 172" stroke="${color}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M88 122 C94 128, 106 128, 112 122" stroke="${outline}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M80 178 C92 183, 108 183, 120 178" stroke="${outline}" stroke-width="2" fill="none" opacity="0.4"/>
    `;
  }
  
  function renderBottom(bottom, outline, skin) {
    if (!bottom) return "";
    const color = bottom.color || "#a8c8f0";
    const style = bottom.style || "shorts";
  
    if (style === "pants") {
      return `
        <path d="M78 174 C90 170, 110 170, 122 174 L124 182 L122 226 C112 232, 104 232, 100 226 L100 182 L100 226 C96 232, 88 232, 78 226 L76 182 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 178 C90 174, 110 174, 122 178" stroke="${outline}" stroke-width="2.4" fill="none" opacity="0.5"/>
        <path d="M100 182 L100 226" stroke="${outline}" stroke-width="2" opacity="0.4"/>
      `;
    }
    if (style === "jeans") {
      return `
        <path d="M78 174 C90 170, 110 170, 122 174 L124 182 L122 226 C112 232, 104 232, 100 226 L100 182 L100 226 C96 232, 88 232, 78 226 L76 182 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <rect x="76" y="172" width="48" height="7" rx="3" fill="#4a3a2a" stroke="${outline}" stroke-width="2.4"/>
        <rect x="96" y="172" width="8" height="7" rx="2" fill="#f7e3a1" stroke="${outline}" stroke-width="2"/>
        <path d="M100 180 L100 226" stroke="${outline}" stroke-width="2" opacity="0.5"/>
        <path d="M82 186 L90 186 L90 200" stroke="${outline}" stroke-width="2" fill="none" opacity="0.4"/>
        <path d="M118 186 L110 186 L110 200" stroke="${outline}" stroke-width="2" fill="none" opacity="0.4"/>
      `;
    }
    if (style === "sweatpants") {
      return `
        <path d="M78 174 C90 170, 110 170, 122 174 L124 182 L122 226 C112 232, 104 232, 100 226 L100 182 L100 226 C96 232, 88 232, 78 226 L76 182 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M78 176 C90 172, 110 172, 122 176" stroke="${outline}" stroke-width="3" fill="none"/>
        <path d="M80 186 L80 224" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        <path d="M120 186 L120 224" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        <path d="M98 180 C98 188, 98 192, 98 198" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <path d="M102 180 C102 188, 102 192, 102 198" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
      `;
    }
    if (style === "skirt") {
      return `
        <path d="M78 174 C90 170, 110 170, 122 174 L124 182 C112 188, 88 188, 76 182 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M76 182 C70 200, 68 212, 70 220 C86 226, 114 226, 130 220 C132 212, 130 200, 124 182 C112 188, 88 188, 76 182 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M100 186 L100 220" stroke="${outline}" stroke-width="2" opacity="0.4"/>
      `;
    }
    if (style === "plaid") {
      return `
        <path d="M78 174 C90 170, 110 170, 122 174 L124 184 C112 190, 88 190, 76 184 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M80 184 L96 184 L96 200 L82 200 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M120 184 L104 184 L104 200 L118 200 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M78 182 L122 182 M76 192 L124 192 M80 188 L80 200 M96 184 L96 200 M104 184 L104 200 M120 188 L120 200"
              stroke="${outline}" stroke-width="1.5" opacity="0.55"/>
      `;
    }
    // shorts default
    return `
      <path d="M78 174 C90 170, 110 170, 122 174 L124 184 C112 190, 88 190, 76 184 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M80 184 L96 184 L96 200 L82 200 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M120 184 L104 184 L104 200 L118 200 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/>
    `;
  }
  
  function renderShoes(shoes, outline) {
    if (!shoes) return "";
    const color = shoes.color || "#a8c8f0";
    const style = shoes.style || "sneakers";
  
    if (style === "boots") {
      return `
        <path d="M76 218 L94 218 L94 240 C94 244, 90 244, 88 240 C86 236, 80 234, 74 234 C70 234, 68 230, 70 226 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M124 218 L106 218 L106 240 C106 244, 110 244, 112 240 C114 236, 120 234, 126 234 C130 234, 132 230, 130 226 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M72 234 L94 234" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
        <path d="M128 234 L106 234" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      `;
    }
    if (style === "sandals") {
      return `
        <path d="M70 228 C78 224, 94 224, 94 232 C88 236, 74 236, 68 234 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M78 226 L80 232 M88 226 L86 232" stroke="${outline}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M130 228 C122 224, 106 224, 106 232 C112 236, 126 236, 132 234 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M122 226 L120 232 M112 226 L114 232" stroke="${outline}" stroke-width="2.4" stroke-linecap="round"/>
      `;
    }
    if (style === "high") {
      return `
        <path d="M78 214 C82 212, 90 212, 92 216 L92 234 C86 238, 76 238, 70 234 C68 230, 70 222, 76 220 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M70 234 L92 234" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
        <path d="M80 218 L82 224 M86 218 L84 224" stroke="${outline}" stroke-width="2" stroke-linecap="round"/>
        <path d="M122 214 C118 212, 110 212, 108 216 L108 234 C114 238, 124 238, 130 234 C132 230, 130 222, 124 220 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M130 234 L108 234" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
        <path d="M120 218 L118 224 M114 218 L116 224" stroke="${outline}" stroke-width="2" stroke-linecap="round"/>
      `;
    }
    return `
      <path d="M68 228 C78 222, 94 222, 96 234 C86 238, 74 238, 64 234 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M68 232 L94 232" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 224 L82 230 M86 224 L84 230" stroke="${outline}" stroke-width="2" stroke-linecap="round"/>
      <path d="M132 228 C122 222, 106 222, 104 234 C114 238, 126 238, 136 234 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M132 232 L106 232" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 224 L118 230 M114 224 L116 230" stroke="${outline}" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  
  function renderPet(pet, outline) {
    if (!pet) return "";
    const color = pet.color || "#dceeff";
    const style = pet.style || "cat";
  
    if (style === "dog") {
      return `
        <g transform="translate(20, 148)">
          <path d="M16 26 C16 10, 44 10, 44 26 L42 68 C30 74, 18 74, 8 68 Z" fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M16 18 C8 18, 6 26, 10 32 C12 30, 14 26, 16 24 Z" fill="${color}" stroke="${outline}" stroke-width="3"/>
          <path d="M44 18 C52 18, 54 26, 50 32 C48 30, 46 26, 44 24 Z" fill="${color}" stroke="${outline}" stroke-width="3"/>
          <circle cx="22" cy="28" r="2.6" fill="${outline}"/>
          <circle cx="38" cy="28" r="2.6" fill="${outline}"/>
          <ellipse cx="30" cy="36" rx="5" ry="3" fill="${outline}" opacity="0.5"/>
          <path d="M28 40 C30 42, 34 42, 36 40" stroke="${outline}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M42 64 C58 64, 62 48, 54 42" stroke="${outline}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        </g>
      `;
    }
    if (style === "bunny") {
      return `
        <g transform="translate(20, 140)">
          <path d="M16 30 C16 14, 44 14, 44 30 L42 70 C30 76, 18 76, 8 70 Z" fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M18 18 C12 -8, 20 -10, 24 10 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/>
          <path d="M42 18 C48 -8, 40 -10, 36 10 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/>
          <circle cx="22" cy="32" r="2.6" fill="${outline}"/>
          <circle cx="38" cy="32" r="2.6" fill="${outline}"/>
          <circle cx="30" cy="40" r="3" fill="#f7a8b8" stroke="${outline}" stroke-width="1.8"/>
          <path d="M26 46 C28 48, 32 48, 34 46" stroke="${outline}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;
    }
    return `
      <g transform="translate(20, 148)">
        <path d="M16 26 C16 10, 44 10, 44 26 L42 68 C30 74, 18 74, 8 68 Z" fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M16 16 L10 4 L24 10 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M44 16 L50 4 L36 10 Z" fill="${color}" stroke="${outline}" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="22" cy="28" r="2.6" fill="${outline}"/>
        <circle cx="38" cy="28" r="2.6" fill="${outline}"/>
        <path d="M27 35 C30 38, 34 38, 36 35" stroke="${outline}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M42 64 C58 64, 62 48, 54 42" stroke="${outline}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      </g>
    `;
  }
  
  /* ==========================================
     APERÇU OBJET SEUL (BOUTIQUE)
  ========================================== */
  function renderItemPreview(item) {
    if (!item || !item.value) {
      return `<svg viewBox="0 0 80 80"><text x="40" y="46" text-anchor="middle" font-size="22" fill="#7c9ab6">✕</text></svg>`;
    }
    const v = item.value;
    const outline = "#222a35";
    const color = (typeof v === "object" && v.color) ? v.color : "#a8c8f0";
    const style = (typeof v === "object" && v.style) ? v.style : "";
  
    if (item.category === "hat") {
      if (style === "crown") return `<svg viewBox="0 0 80 80"><path d="M18 55 L24 25 L36 42 L40 18 L44 42 L56 25 L62 55 Z" fill="${color}" stroke="${outline}" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
      if (style === "beanie") return `<svg viewBox="0 0 80 80"><path d="M20 46 C26 22, 54 22, 60 46 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/><rect x="16" y="42" width="48" height="10" rx="4" fill="${color}" stroke="${outline}" stroke-width="3"/><circle cx="40" cy="16" r="4" fill="${color}" stroke="${outline}" stroke-width="2.5"/></svg>`;
      if (style === "bucket") return `<svg viewBox="0 0 80 80"><path d="M24 42 C28 26, 52 26, 56 42 Z" fill="${color}" stroke="${outline}" stroke-width="3.4"/><path d="M18 44 C22 50, 58 50, 62 44 C60 52, 56 56, 52 56 L28 56 C24 56, 20 52, 18 44 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M16 50 C22 22, 58 22, 64 50 Z" fill="${color}" stroke="${outline}" stroke-width="3.5" stroke-linejoin="round"/><path d="M62 48 C70 48, 74 51, 75 54 C70 54, 65 53, 61 50 Z" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
    }
    if (item.category === "faceAccessory") {
      if (style === "mask") return `<svg viewBox="0 0 80 80"><path d="M20 30 C30 26, 50 26, 60 30 C62 46, 54 60, 40 60 C26 60, 18 46, 20 30 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
      return `<svg viewBox="0 0 80 80"><circle cx="28" cy="40" r="11" fill="none" stroke="${color}" stroke-width="3.5"/><circle cx="52" cy="40" r="11" fill="none" stroke="${color}" stroke-width="3.5"/><path d="M39 40 H41" stroke="${color}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "neck") {
      if (style === "chain") return `<svg viewBox="0 0 80 80"><path d="M20 30 C28 44, 52 44, 60 30" stroke="${color}" stroke-width="3.5" fill="none"/><circle cx="40" cy="46" r="6" fill="${color}" stroke="${outline}" stroke-width="2.5"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M18 32 C30 42, 50 42, 62 32 C64 44, 52 52, 40 54 C28 52, 16 44, 18 32 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
    }
    if (item.category === "top") {
      if (style === "tshirt" || style === "stripe" || style === "tank") return `<svg viewBox="0 0 80 80"><path d="M22 22 C32 18, 48 18, 58 22 C64 36, 64 52, 58 62 C48 66, 32 66, 22 62 C16 52, 16 36, 22 22 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/><path d="M26 22 C32 28, 48 28, 54 22" stroke="${outline}" stroke-width="2.5" fill="none"/></svg>`;
      if (style === "jacket" || style === "vest") return `<svg viewBox="0 0 80 80"><path d="M22 22 L30 22 C34 38, 34 54, 32 66 L18 66 C16 54, 16 38, 22 22 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/><path d="M58 22 L50 22 C46 38, 46 54, 48 66 L62 66 C64 54, 64 38, 58 22 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M22 22 C32 18, 48 18, 58 22 C64 38, 64 54, 58 64 C48 68, 32 68, 22 64 C16 54, 16 38, 22 22 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "bottom") {
      if (style === "pants" || style === "jeans" || style === "sweatpants") return `<svg viewBox="0 0 80 80"><path d="M22 18 C32 15, 48 15, 58 18 L60 26 L58 68 C50 72, 44 72, 40 68 L40 26 L40 68 C36 72, 30 72, 22 68 L20 26 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/></svg>`;
      if (style === "skirt") return `<svg viewBox="0 0 80 80"><path d="M22 22 C32 18, 48 18, 58 22 L66 56 C50 62, 30 62, 14 56 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M20 26 C30 23, 50 23, 60 26 L56 56 C46 59, 34 59, 24 56 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "shoes") {
      if (style === "boots") return `<svg viewBox="0 0 80 80"><path d="M22 20 L40 20 L40 60 C40 66, 34 66, 32 60 C28 54, 20 52, 14 50 Z" fill="${color}" stroke="${outline}" stroke-width="3.2" stroke-linejoin="round"/></svg>`;
      if (style === "sandals") return `<svg viewBox="0 0 80 80"><path d="M18 46 C26 42, 42 42, 42 50 C36 54, 22 54, 16 52 Z" fill="${color}" stroke="${outline}" stroke-width="3"/><path d="M26 44 L28 50 M36 44 L34 50" stroke="${outline}" stroke-width="2.2"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M18 46 C26 40, 40 40, 44 52 C34 56, 24 56, 16 52 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/><path d="M62 46 C54 40, 40 40, 36 52 C46 56, 56 56, 64 52 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
    }
    if (item.category === "pet") {
      if (style === "bunny") return `<svg viewBox="0 0 80 80"><path d="M26 38 C26 22, 54 22, 54 38 L52 66 C42 70, 34 70, 24 66 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/><path d="M26 26 C22 6, 28 4, 32 20 Z" fill="${color}" stroke="${outline}" stroke-width="3"/><path d="M54 26 C58 6, 52 4, 48 20 Z" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M26 38 C26 22, 54 22, 54 38 L52 66 C42 70, 34 70, 24 66 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/><path d="M26 28 L20 16 L34 22 Z" fill="${color}" stroke="${outline}" stroke-width="3"/><path d="M54 28 L60 16 L46 22 Z" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
    }
    if (item.category === "head") {
      if (style === "curly") return `<svg viewBox="0 0 80 80"><circle cx="24" cy="42" r="10" fill="${color}" stroke="${outline}" stroke-width="3"/><circle cx="38" cy="30" r="11" fill="${color}" stroke="${outline}" stroke-width="3"/><circle cx="52" cy="30" r="11" fill="${color}" stroke="${outline}" stroke-width="3"/><circle cx="64" cy="42" r="10" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
      return `<svg viewBox="0 0 80 80"><path d="M18 48 C24 20, 56 20, 62 48 C50 36, 30 36, 18 48 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "face") {
      return `<svg viewBox="0 0 80 80"><circle cx="30" cy="34" r="4" fill="${outline}"/><circle cx="50" cy="34" r="4" fill="${outline}"/><path d="M30 50 C36 58, 44 58, 50 50" stroke="${outline}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
    }
    return `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="20" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
  }
  
  /* ==========================================
     APERÇU D'UN PERSONNAGE COMPLET (boutique)
  ========================================== */
  function renderCharacterPreview(char) {
    const fullSvg = renderCharacterSVG(char);
    return fullSvg;
  }
  
  window.renderAvatarSVG = renderAvatarSVG;
  window.renderItemPreview = renderItemPreview;
  window.renderCharacterPreview = renderCharacterPreview;
  window.AVATAR_CATEGORIES = AVATAR_CATEGORIES;
  window.AVATAR_ITEMS = AVATAR_ITEMS;
  window.AVATAR_CHARACTERS = AVATAR_CHARACTERS;
  window.getItemById = getItemById;
  window.getCharacterById = getCharacterById;
  window.DEFAULT_AVATAR = DEFAULT_AVATAR;