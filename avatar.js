/* ==========================================
   AVATAR — Personnage + Catalogue d'objets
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
  };
  
  const AVATAR_CATEGORIES = [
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
  
  const AVATAR_ITEMS = [
    // Chapeaux
    { id: "hat_none", category: "hat", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "hat_cap_blue", category: "hat", name: "Casquette bleue", price: 30, color: "#a8c8f0", style: "cap", value: { color: "#a8c8f0", style: "cap" } },
    { id: "hat_cap_pink", category: "hat", name: "Casquette rose", price: 30, color: "#f7a8b8", style: "cap", value: { color: "#f7a8b8", style: "cap" } },
    { id: "hat_crown", category: "hat", name: "Couronne dorée", price: 120, color: "#f7e3a1", style: "crown", value: { color: "#f7e3a1", style: "crown" } },
  
    // Tête / cheveux
    { id: "head_none", category: "head", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "head_hair_violet", category: "head", name: "Mèche violette", price: 25, color: "#c8a8f0", style: "hair", value: { color: "#c8a8f0", style: "hair" } },
    { id: "head_hair_green", category: "head", name: "Mèche verte", price: 25, color: "#a8d8b9", style: "hair", value: { color: "#a8d8b9", style: "hair" } },
  
    // Visage
    { id: "face_default", category: "face", name: "Sourire", price: 0, defaultOwned: true, value: "default" },
    { id: "face_serious", category: "face", name: "Sérieux", price: 20, value: "serious" },
    { id: "face_happy", category: "face", name: "Grand sourire", price: 20, value: "happy" },
  
    // Acc visage
    { id: "faceAcc_none", category: "faceAccessory", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "faceAcc_glasses", category: "faceAccessory", name: "Lunettes rondes", price: 40, color: "#35506b", style: "glasses", value: { color: "#35506b", style: "glasses" } },
    { id: "faceAcc_sunglasses", category: "faceAccessory", name: "Lunettes de soleil", price: 50, color: "#222a35", style: "sunglasses", value: { color: "#222a35", style: "sunglasses" } },
  
    // Acc cou
    { id: "neck_none", category: "neck", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "neck_scarf_pink", category: "neck", name: "Écharpe rose", price: 35, color: "#f7a8b8", style: "scarf", value: { color: "#f7a8b8", style: "scarf" } },
    { id: "neck_scarf_blue", category: "neck", name: "Écharpe bleue", price: 35, color: "#a8c8f0", style: "scarf", value: { color: "#a8c8f0", style: "scarf" } },
  
    // Haut
    { id: "top_none", category: "top", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "top_blue", category: "top", name: "Pull bleu", price: 40, color: "#a8c8f0", style: "sweater", value: { color: "#a8c8f0", style: "sweater" } },
    { id: "top_pink", category: "top", name: "Pull rose", price: 40, color: "#f7a8b8", style: "sweater", value: { color: "#f7a8b8", style: "sweater" } },
    { id: "top_green", category: "top", name: "Pull vert", price: 40, color: "#a8d8b9", style: "sweater", value: { color: "#a8d8b9", style: "sweater" } },
  
    // Bas
    { id: "bottom_none", category: "bottom", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "bottom_blue", category: "bottom", name: "Short bleu", price: 30, color: "#a8c8f0", style: "shorts", value: { color: "#a8c8f0", style: "shorts" } },
    { id: "bottom_yellow", category: "bottom", name: "Short jaune", price: 30, color: "#f7e3a1", style: "shorts", value: { color: "#f7e3a1", style: "shorts" } },
  
    // Chaussures
    { id: "shoes_none", category: "shoes", name: "Aucune", price: 0, defaultOwned: true, value: null },
    { id: "shoes_blue", category: "shoes", name: "Baskets bleues", price: 30, color: "#a8c8f0", style: "sneakers", value: { color: "#a8c8f0", style: "sneakers" } },
    { id: "shoes_pink", category: "shoes", name: "Baskets roses", price: 30, color: "#f7a8b8", style: "sneakers", value: { color: "#f7a8b8", style: "sneakers" } },
  
    // Animal
    { id: "pet_none", category: "pet", name: "Aucun", price: 0, defaultOwned: true, value: null },
    { id: "pet_cat_blue", category: "pet", name: "Chat bleu", price: 80, color: "#cfe4f7", style: "cat", value: { color: "#cfe4f7", style: "cat" } },
    { id: "pet_cat_pink", category: "pet", name: "Chat rose", price: 80, color: "#f7cfe0", style: "cat", value: { color: "#f7cfe0", style: "cat" } },
  ];
  
  function getItemById(id) {
    return AVATAR_ITEMS.find((i) => i.id === id) || null;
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
        <g data-slot="shoes">${renderShoes(shoes, outline)}</g>
        <g data-slot="bottom">${renderBottom(bottom, outline)}</g>
  
        <g data-slot="body">
          <path d="M80 136 C66 146, 58 160, 54 176" stroke="${outline}" stroke-width="5.2" stroke-linecap="round"/>
          <path d="M120 136 C134 146, 142 160, 146 176" stroke="${outline}" stroke-width="5.2" stroke-linecap="round"/>
          <circle cx="53" cy="178" r="5" fill="${skin}" stroke="${outline}" stroke-width="3.2"/>
          <circle cx="147" cy="178" r="5" fill="${skin}" stroke="${outline}" stroke-width="3.2"/>
  
          <path d="M78 122 C90 118, 110 118, 122 122 C130 140, 130 164, 122 180 C110 185, 90 185, 78 180 C70 164, 70 140, 78 122 Z"
                fill="${skin}" stroke="${outline}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
  
          <path d="M88 181 C85 198, 84 210, 82 224" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
          <path d="M112 181 C115 198, 116 210, 118 224" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
          <path d="M100 112 C99 118, 100 123, 100 127" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
        </g>
  
        <g data-slot="top">${renderTop(top, outline)}</g>
  
        <g data-slot="head">
          <path d="M100 22 C128 21, 146 44, 145 70 C144 97, 125 114, 99 114 C73 114, 55 96, 56 69 C57 43, 74 24, 100 22 Z"
                fill="${skin}" stroke="${outline}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M91 23 C94 15, 104 15, 108 24" stroke="${outline}" stroke-width="3.8" stroke-linecap="round"/>
        </g>
  
        <g data-slot="face">${renderFace(face, outline)}</g>
        <g data-slot="face-accessory">${renderFaceAccessory(faceAccessory, outline)}</g>
        <g data-slot="neck">${renderNeck(neck, outline)}</g>
        <g data-slot="head-item">${renderHeadItem(head, outline)}</g>
        <g data-slot="hat">${renderHat(hat, outline)}</g>
      </svg>
    `;
  }
  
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
    return `
      <circle cx="83" cy="67" r="12" fill="none" stroke="${color}" stroke-width="3.5"/>
      <circle cx="116" cy="67" r="12" fill="none" stroke="${color}" stroke-width="3.5"/>
      <path d="M95 67 C99 64, 104 64, 107 67" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
    `;
  }
  
  function renderNeck(neck, outline) {
    if (!neck) return "";
    const color = neck.color || "#f7a8b8";
    return `
      <path d="M76 114 C90 122, 110 122, 124 114 C126 124, 118 132, 100 134 C82 132, 74 124, 76 114 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M114 128 C118 142, 116 152, 112 158" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
      <path d="M114 128 C118 142, 116 152, 112 158" stroke="${outline}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    `;
  }
  
  function renderHeadItem(head, outline) {
    if (!head) return "";
    const color = head.color || "#c8a8f0";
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
    return `
      <path d="M62 46 C70 18, 130 18, 138 46 C124 36, 76 36, 62 46 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M138 46 C154 46, 162 50, 164 56 C154 56, 144 54, 136 50 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
    `;
  }
  
  function renderTop(top, outline) {
    if (!top) return "";
    const color = top.color || "#a8c8f0";
    return `
      <path d="M77 123 C90 119, 110 119, 123 123 C130 141, 130 163, 122 179 C110 184, 90 184, 78 179 C70 163, 70 141, 77 123 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
    `;
  }
  
  function renderBottom(bottom, outline) {
    if (!bottom) return "";
    const color = bottom.color || "#a8c8f0";
    return `
      <path d="M76 174 C88 170, 112 170, 124 174 L120 192 C108 196, 92 196, 80 192 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6" stroke-linejoin="round"/>
    `;
  }
  
  function renderShoes(shoes, outline) {
    if (!shoes) return "";
    const color = shoes.color || "#a8c8f0";
    return `
      <path d="M68 226 C78 220, 94 220, 96 232 C86 236, 74 236, 64 232 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6"/>
      <path d="M132 226 C122 220, 106 220, 104 232 C114 236, 126 236, 136 232 Z"
            fill="${color}" stroke="${outline}" stroke-width="3.6"/>
    `;
  }
  
  function renderPet(pet, outline) {
    if (!pet) return "";
    const color = pet.color || "#dceeff";
    return `
      <g transform="translate(20, 148)">
        <path d="M16 26 C16 10, 44 10, 44 26 L42 68 C30 74, 18 74, 8 68 Z"
              fill="${color}" stroke="${outline}" stroke-width="3.8" stroke-linejoin="round"/>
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
     APERÇU D'UN OBJET SEUL POUR LA BOUTIQUE
  ========================================== */
  function renderItemPreview(item) {
    if (!item || !item.value) {
      return `<svg viewBox="0 0 80 80"><text x="40" y="46" text-anchor="middle" font-size="22" fill="#7c9ab6">✕</text></svg>`;
    }
    const v = item.value;
    const outline = "#222a35";
    const color = (typeof v === "object" && v.color) ? v.color : "#a8c8f0";
  
    if (item.category === "hat") {
      if (typeof v === "object" && v.style === "crown") {
        return `<svg viewBox="0 0 80 80"><path d="M18 55 L24 25 L36 42 L40 18 L44 42 L56 25 L62 55 Z" fill="${color}" stroke="${outline}" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
      }
      return `<svg viewBox="0 0 80 80"><path d="M16 50 C22 22, 58 22, 64 50 Z" fill="${color}" stroke="${outline}" stroke-width="3.5" stroke-linejoin="round"/><path d="M62 48 C70 48, 74 51, 75 54 C70 54, 65 53, 61 50 Z" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
    }
    if (item.category === "faceAccessory") {
      return `<svg viewBox="0 0 80 80"><circle cx="28" cy="40" r="11" fill="none" stroke="${color}" stroke-width="3.5"/><circle cx="52" cy="40" r="11" fill="none" stroke="${color}" stroke-width="3.5"/><path d="M39 40 H41" stroke="${color}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "neck") {
      return `<svg viewBox="0 0 80 80"><path d="M18 32 C30 42, 50 42, 62 32 C64 44, 52 52, 40 54 C28 52, 16 44, 18 32 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
    }
    if (item.category === "top") {
      return `<svg viewBox="0 0 80 80"><path d="M22 22 C32 18, 48 18, 58 22 C64 38, 64 54, 58 64 C48 68, 32 68, 22 64 C16 54, 16 38, 22 22 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "bottom") {
      return `<svg viewBox="0 0 80 80"><path d="M20 26 C30 23, 50 23, 60 26 L56 56 C46 59, 34 59, 24 56 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "shoes") {
      return `<svg viewBox="0 0 80 80"><path d="M18 46 C26 40, 40 40, 44 52 C34 56, 24 56, 16 52 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/><path d="M62 46 C54 40, 40 40, 36 52 C46 56, 56 56, 64 52 Z" fill="${color}" stroke="${outline}" stroke-width="3.2"/></svg>`;
    }
    if (item.category === "pet") {
      return `<svg viewBox="0 0 80 80"><path d="M26 38 C26 22, 54 22, 54 38 L52 66 C42 70, 34 70, 24 66 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/><path d="M26 28 L20 16 L34 22 Z" fill="${color}" stroke="${outline}" stroke-width="3"/><path d="M54 28 L60 16 L46 22 Z" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
    }
    if (item.category === "head") {
      return `<svg viewBox="0 0 80 80"><path d="M18 48 C24 20, 56 20, 62 48 C50 36, 30 36, 18 48 Z" fill="${color}" stroke="${outline}" stroke-width="3.5"/></svg>`;
    }
    if (item.category === "face") {
      return `<svg viewBox="0 0 80 80"><circle cx="30" cy="34" r="4" fill="${outline}"/><circle cx="50" cy="34" r="4" fill="${outline}"/><path d="M30 50 C36 58, 44 58, 50 50" stroke="${outline}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
    }
    return `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="20" fill="${color}" stroke="${outline}" stroke-width="3"/></svg>`;
  }
  
  window.renderAvatarSVG = renderAvatarSVG;
  window.renderItemPreview = renderItemPreview;
  window.AVATAR_CATEGORIES = AVATAR_CATEGORIES;
  window.AVATAR_ITEMS = AVATAR_ITEMS;
  window.getItemById = getItemById;
  window.DEFAULT_AVATAR = DEFAULT_AVATAR;