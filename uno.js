/* ==========================================
   Z-UNO — Complet
   A: Disposition en carré (Équipe)
   B: Choix du coéquipier par l'hôte
   C: Choix manuel de la cible du 7
========================================== */
(function () {
    const UNO_COLORS = ["red", "yellow", "green", "blue"];
    const UNO_COLOR_HEX = { red: "#f56565", yellow: "#ecc94b", green: "#68d391", blue: "#63b3ed", wild: "#2d3748" };
    const BOT_NAMES = ["Bot Moonlight", "Bot Moon", "Bot Sun", "Bot Hira", "Bot Luna"];
  
    function buildUnoDeck() {
      const deck = []; let id = 0;
      const push = (color, type, value) => deck.push({ id: id++, color, type, value });
      for (const color of UNO_COLORS) {
        push(color, "number", 0);
        for (let n = 1; n <= 9; n++) { push(color, "number", n); push(color, "number", n); }
        for (let i = 0; i < 2; i++) { push(color, "draw2", null); push(color, "reverse", null); push(color, "skip", null); }
      }
      for (let i = 0; i < 4; i++) { push("wild", "wild", null); push("wild", "wild4", null); }
      for (const color of UNO_COLORS) push(color, "draw5", null);
      return deck;
    }
    function shuffleUno(deck) {
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      return deck;
    }
    function isWildCard(card) { return card && (card.type === "wild" || card.type === "wild4" || card.type === "wild_draw5"); }
    function isDrawCard(card) { return card && (card.type === "draw2" || card.type === "wild4" || card.type === "draw5" || card.type === "wild_draw5"); }
    function isSpecialCard(card) {
      return card && (card.type === "skip" || card.type === "reverse" || card.type === "draw2" || card.type === "wild" || card.type === "wild4" || card.type === "draw5" || card.type === "wild_draw5");
    }
  
    function isCardPlayable(card, topCard, currentColor, pendingDrawType = null, rules = null) {
      if (!card || !topCard) return false;
      const cumulEnabled = rules ? !!rules.cumul : true;
      if (pendingDrawType && cumulEnabled) {
        if (!isDrawCard(card)) return false;
        if (pendingDrawType === "heavy") {
          return card.type === "wild4" || card.type === "draw5" || card.type === "wild_draw5";
        }
        return true;
      }
      if (isWildCard(card)) return true;
      if (card.color === currentColor) return true;
      if (card.type === "number" && topCard.type === "number" && card.value === topCard.value) return true;
      if (card.type !== "number" && card.type === topCard.type) return true;
      return false;
    }
  
    function violatesNoSpecialFinish(card, handLength, rules) {
      if (!rules || !rules.noSpecialFinish) return false;
      return handLength === 1 && isSpecialCard(card);
    }
  
    function dealUnoHands(deck, playersCount, handSize = 7) {
      const hands = Array.from({ length: playersCount }, () => []);
      for (let i = 0; i < handSize; i++) for (let p = 0; p < playersCount; p++) hands[p].push(deck.pop());
      return hands;
    }
  
    function createUnoInitialState(playersRaw, prevScores = null, rules = null, mode = "solo") {
      const deck = shuffleUno(buildUnoDeck());
      const hands = dealUnoHands(deck, playersRaw.length, 7);
      let firstCard = deck.pop();
      while (isWildCard(firstCard) || firstCard.type === "draw2" || firstCard.type === "draw5") {
        deck.unshift(firstCard); shuffleUno(deck); firstCard = deck.pop();
      }
      const players = playersRaw.map((p, idx) => ({
        name: p.name || `Joueur ${idx + 1}`,
        isBot: !!p.is_bot || !!p.isBot,
        isHost: !!p.is_host || !!p.isHost,
        team: p.team || null,
        hand: hands[idx],
        score: prevScores ? (prevScores[idx] || 0) : 0,
        roundScore: 0,
        saidUno: false,
      }));
      return {
        phase: "playing", direction: 1, turn: 0,
        currentColor: firstCard.color, discardTop: firstCard, deck, players,
        pendingDraw: 0, pendingDrawType: null, pendingDrawn: null,
        mode: mode || "solo",
        rules: rules || { score: 500 },
        message: "À toi de jouer !", updatedAt: Date.now(),
      };
    }
  
    /* ÉTAT GLOBAL */
    let unoState = null;
    let unoMyIndex = 0;
    let unoBotTimer = null;
    let unoSayTimer = null;
    let unoCounterTimers = [];
    let unoPendingCounter = null;
    let unoColorCallback = null;
    let unoRoomChannel = null;
    let unoCurrentRoom = null;
    let unoIsHost = false;
    let unoWaitingChannel = null;
  
    /* RENDU */
    function colorHex(color) { return UNO_COLOR_HEX[color] || "#2d3748"; }
  
    function cardLabel(card) {
      if (!card) return "";
      if (card.type === "number") return String(card.value);
      if (card.type === "skip") return "⊘";
      if (card.type === "reverse") return "⇄";
      if (card.type === "draw2") return "+2";
      if (card.type === "wild") return "★";
      if (card.type === "wild4") return "+4";
      if (card.type === "draw5") return "+5";
      if (card.type === "wild_draw5") return "+5★";
      return "?";
    }
  
    function styleUnoCardEl(el, card, clickable) {
      el.style.width = "58px"; el.style.height = "86px"; el.style.flexShrink = "0";
      el.style.display = "flex"; el.style.alignItems = "center"; el.style.justifyContent = "center";
      el.style.borderRadius = "8px"; el.style.border = "3px solid #fff";
      el.style.fontWeight = "900"; el.style.fontSize = "1.4rem"; el.style.color = "#fff";
      el.style.textShadow = "0 1px 2px rgba(0,0,0,0.3)"; el.style.boxSizing = "border-box";
      if (isWildCard(card)) el.style.background = "linear-gradient(135deg,#f56565 0%,#ecc94b 33%,#68d391 66%,#63b3ed 100%)";
      else el.style.background = colorHex(card.color);
      if (clickable) {
        el.style.boxShadow = "0 0 0 3px rgba(52,211,153,0.65), 0 5px 12px rgba(0,0,0,0.2)";
        el.style.cursor = "pointer"; el.style.transform = "translateY(-3px)"; el.style.filter = "none";
      } else {
        el.style.boxShadow = "0 4px 10px rgba(0,0,0,0.18)"; el.style.cursor = "default";
        el.style.transform = "translateY(0)"; el.style.filter = "grayscale(0.65) brightness(0.85)";
      }
    }
  
    function buildOpponentCardHtml(p, idx, isAlly) {
      const maxVisible = Math.min(p.hand.length, 10);
      let miniCardsHtml = "";
      for (let i = 0; i < maxVisible; i++) miniCardsHtml += `<div class="opp-card-back"></div>`;
      if (p.hand.length > 10) miniCardsHtml += `<div class="opp-card-more">+${p.hand.length - 10}</div>`;
      const activeClass = unoState.turn === idx ? " active-turn" : "";
      const allyClass = isAlly ? " is-ally" : "";
      return `
        <div class="uno-opponent-name">${escapeHtml(p.name)}${p.isBot ? " 🤖" : ""}${isAlly ? " 💚" : ""}</div>
        <div class="opp-hand-preview">${miniCardsHtml}</div>
        <div class="uno-opponent-cards">${p.hand.length} carte${p.hand.length > 1 ? "s" : ""}</div>
      `;
    }
  
    function renderUnoOpponents() {
      const soloZone = document.getElementById("uno-opponents-zone");
      const teamTop = document.getElementById("uno-team-top");
      const teamLeft = document.getElementById("uno-team-left");
      const teamRight = document.getElementById("uno-team-right");
      const midRow = document.querySelector(".uno-mid-row");
      const centerZone = document.querySelector(".uno-center-zone");
  
      if (!soloZone || !unoState) return;
  
      if (unoState.mode === "team" && unoState.players.length === 4) {
        // Mode équipe : carré
        soloZone.classList.add("hidden");
        if (teamTop) teamTop.classList.remove("hidden");
        if (teamLeft) teamLeft.classList.remove("hidden");
        if (teamRight) teamRight.classList.remove("hidden");
        // On cache la zone centrale dans mid-row et on la place au centre
        if (centerZone && midRow) {
          // Le center-zone est déjà dans mid-row dans le HTML
        }
  
        const myTeam = unoState.players[unoMyIndex].team;
        // Trouver les positions relatives à moi
        // Joueur en face = (myIndex + 2) % 4
        // Joueur à droite = (myIndex + direction * 1 + 4) % 4 (sens horaire)
        // Joueur à gauche = (myIndex - direction * 1 + 4) % 4
        const dir = unoState.direction || 1;
        const n = unoState.players.length;
        const topIdx = (unoMyIndex + 2 * dir + n * 2) % n;
        const rightIdx = (unoMyIndex + 1 * dir + n) % n;
        const leftIdx = (unoMyIndex - 1 * dir + n * 2) % n;
  
        const makeCard = (idx) => {
          const p = unoState.players[idx];
          if (!p) return "";
          const card = document.createElement("div");
          card.className = "uno-opponent" + (unoState.turn === idx ? " active-turn" : "") + (p.team === myTeam ? " is-ally" : "");
          card.innerHTML = buildOpponentCardHtml(p, idx, p.team === myTeam);
          return card.outerHTML;
        };
        teamTop.innerHTML = makeCard(topIdx);
        teamLeft.innerHTML = makeCard(leftIdx);
        teamRight.innerHTML = makeCard(rightIdx);
      } else {
        // Mode solo : tout en haut
        soloZone.classList.remove("hidden");
        if (teamTop) teamTop.classList.add("hidden");
        if (teamLeft) teamLeft.classList.add("hidden");
        if (teamRight) teamRight.classList.add("hidden");
        soloZone.innerHTML = "";
        const myTeam = unoState.players[unoMyIndex].team;
        unoState.players.forEach((p, idx) => {
          if (idx === unoMyIndex) return;
          const card = document.createElement("div");
          card.className = "uno-opponent" + (unoState.turn === idx ? " active-turn" : "") + (myTeam && p.team === myTeam ? " is-ally" : "");
          card.innerHTML = buildOpponentCardHtml(p, idx, myTeam && p.team === myTeam);
          soloZone.appendChild(card);
        });
      }
    }
  
    function renderUnoHand() {
      const handEl = document.getElementById("uno-my-hand");
      if (!handEl || !unoState) return;
      handEl.innerHTML = "";
      handEl.style.display = "flex"; handEl.style.flexWrap = "nowrap"; handEl.style.overflowX = "auto";
      handEl.style.gap = "8px"; handEl.style.justifyContent = "center"; handEl.style.alignItems = "center";
      handEl.style.minHeight = "100px"; handEl.style.padding = "8px 4px"; handEl.style.width = "100%";
      const me = unoState.players[unoMyIndex];
      const myTurn = unoState.turn === unoMyIndex && unoState.phase === "playing";
      me.hand.forEach((card, cardIdx) => {
        let canPlay = myTurn && isCardPlayable(card, unoState.discardTop, unoState.currentColor, unoState.pendingDrawType, unoState.rules);
        if (canPlay && violatesNoSpecialFinish(card, me.hand.length, unoState.rules)) canPlay = false;
        const el = document.createElement("div");
        el.className = "uno-card uno-hand-card";
        el.textContent = cardLabel(card);
        styleUnoCardEl(el, card, canPlay);
        if (canPlay) el.addEventListener("click", () => onUnoPlayCard(cardIdx));
        handEl.appendChild(el);
      });
    }
  
    function renderUnoCenter() {
      const deckEl = document.getElementById("uno-deck");
      const discardEl = document.getElementById("uno-discard");
      const dirEl = document.getElementById("uno-direction");
      if (!deckEl || !discardEl || !unoState) return;
  
      deckEl.innerHTML = "";
      deckEl.className = "uno-card uno-deck-card back";
      deckEl.style.width = "58px"; deckEl.style.height = "86px"; deckEl.style.borderRadius = "8px";
      deckEl.style.border = "3px solid #fff"; deckEl.style.background = "#2d3748";
      deckEl.style.display = "flex"; deckEl.style.alignItems = "center"; deckEl.style.justifyContent = "center";
      deckEl.style.color = "#fff"; deckEl.style.fontSize = "1.7rem"; deckEl.style.fontWeight = "900";
      deckEl.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)"; deckEl.textContent = "Z";
      deckEl.style.cursor = "pointer"; deckEl.onclick = () => onUnoDrawCard();
  
      discardEl.innerHTML = ""; discardEl.className = "uno-card uno-discard-card";
      discardEl.style.width = "58px"; discardEl.style.height = "86px"; discardEl.style.borderRadius = "8px";
      discardEl.style.border = "3px solid #fff"; discardEl.style.display = "flex";
      discardEl.style.alignItems = "center"; discardEl.style.justifyContent = "center";
      discardEl.style.color = "#fff"; discardEl.style.fontSize = "1.5rem"; discardEl.style.fontWeight = "900";
      discardEl.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)"; discardEl.style.background = "transparent";
  
      if (unoState.discardTop) {
        const top = unoState.discardTop;
        if (isWildCard(top)) {
          discardEl.style.background = colorHex(unoState.currentColor);
          discardEl.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;line-height:1;">
              <span style="font-size:1.5rem;">${cardLabel(top)}</span>
              <span style="font-size:0.55rem;font-weight:800;letter-spacing:0.05em;margin-top:2px;opacity:0.9;">${unoState.currentColor.toUpperCase()}</span>
            </div>`;
        } else {
          discardEl.style.background = colorHex(unoState.currentColor);
          discardEl.textContent = cardLabel(top);
        }
        const discId = top.id || (top.val + top.color + top.type + unoState.currentColor);
        if (window._lastDiscardId !== discId) { window._lastDiscardId = discId; animateDiscard(); }
      } else {
        discardEl.style.background = "rgba(255,255,255,0.4)"; discardEl.textContent = "";
      }
      if (dirEl) dirEl.classList.toggle("reversed", unoState.direction === -1);
    }
  
    function renderUnoStatus() {
      const msgEl = document.getElementById("uno-message");
      const instrEl = document.getElementById("uno-instructions");
      const myPill = document.getElementById("uno-my-turn-pill");
      const myZone = document.getElementById("uno-player-zone");
      if (!unoState) return;
      const myTurn = unoState.turn === unoMyIndex && unoState.phase === "playing";
      if (msgEl) msgEl.textContent = myTurn ? "🎯 À TOI DE JOUER" : (unoState.message || "");
      if (myPill) myPill.classList.toggle("hidden", !myTurn);
      if (myZone) myZone.classList.toggle("active-turn", myTurn);
      const hasDrawn = unoState.pendingDrawn !== null && unoState.pendingDrawn !== false;
      if (instrEl) {
        if (unoState.phase !== "playing") instrEl.textContent = "Manche terminée !";
        else if (!myTurn) instrEl.textContent = `⏳ Au tour de ${unoState.players[unoState.turn].name}...`;
        else if (unoState.pendingDraw > 0) instrEl.textContent = `👉 Cumul en cours : +${unoState.pendingDraw}.`;
        else if (hasDrawn) instrEl.textContent = "👉 Tu as pioché : joue la carte piochée si elle est jouable, sinon clique sur « Passer ».";
        else instrEl.textContent = "👉 Clique sur une carte jouable (halo vert) ou sur la Pioche pour piocher.";
      }
      const btnPass = document.getElementById("btn-uno-pass");
      if (btnPass) btnPass.classList.toggle("hidden", !(unoState.phase === "playing" && myTurn && hasDrawn));
    }
  
    let unoBannerTimer = null;
    function showUnoBanner(text) {
      if (!text) return;
      let banner = document.getElementById("uno-action-banner");
      if (!banner) { banner = document.createElement("div"); banner.id = "uno-action-banner"; document.body.appendChild(banner); }
      banner.textContent = text; banner.classList.remove("show"); void banner.offsetWidth;
      banner.classList.add("show"); clearTimeout(unoBannerTimer);
      unoBannerTimer = setTimeout(() => banner.classList.remove("show"), 1800);
    }
    function animateDiscard() {
      const el = document.getElementById("uno-discard"); if (!el) return;
      el.classList.remove("uno-anim-play"); void el.offsetWidth; el.classList.add("uno-anim-play");
    }
    function animateMyHandShake() {
      const hand = document.getElementById("uno-my-hand"); if (!hand) return;
      hand.classList.remove("uno-anim-shake"); void hand.offsetWidth; hand.classList.add("uno-anim-shake");
    }
  
    function renderUnoGame() {
      if (!unoState) return;
      const myNameEl = document.getElementById("uno-my-name");
      const myScoreEl = document.getElementById("uno-my-score");
      const msgEl = document.getElementById("uno-message");
      if (myNameEl) myNameEl.textContent = unoState.players[unoMyIndex].name + " (Toi)";
      if (myScoreEl) myScoreEl.textContent = `${unoState.players[unoMyIndex].score} pts`;
      if (msgEl) msgEl.textContent = unoState.message || "À toi de jouer !";
      renderUnoOpponents(); renderUnoHand(); renderUnoCenter(); renderUnoStatus();
      renderUnoRoundOverlay(); maybeShowSayUnoButton(); scheduleUnoBotIfNeeded();
    }
  
    /* LOGIQUE */
    function nextPlayerIndex(state, fromIdx) { const n = state.players.length; return (fromIdx + state.direction + n) % n; }
    function advanceTurn(state, skipCount = 0) {
      let idx = state.turn; for (let i = 0; i <= skipCount; i++) idx = nextPlayerIndex(state, idx); state.turn = idx;
    }
    function drawCardsTo(state, playerIdx, count) {
      const player = state.players[playerIdx];
      for (let i = 0; i < count; i++) { if (state.deck.length === 0) break; player.hand.push(state.deck.pop()); }
    }
    function checkRoundEnd(state) {
      for (let i = 0; i < state.players.length; i++) {
        if (state.players[i].hand.length === 0) { finishUnoRound(state, i); return true; }
      }
      return false;
    }
    function cardPoints(card) {
      if (!card) return 0;
      if (card.type === "number") return card.value;
      if (card.type === "skip" || card.type === "reverse" || card.type === "draw2") return 20;
      if (card.type === "wild" || card.type === "wild4" || card.type === "draw5" || card.type === "wild_draw5") return 50;
      return 0;
    }
    function finishUnoRound(state, winnerIdx) {
      const mode = state.mode || "solo";
      if (mode === "team") {
        const winnerTeam = state.players[winnerIdx].team;
        state.players.forEach((p) => {
          p.roundScore = (p.team === winnerTeam) ? 275 : 0;
          p.score += p.roundScore;
        });
        state.players[winnerIdx].score += 50;
        state.players[winnerIdx].roundScore += 50;
      } else {
        state.players.forEach((p, i) => {
          if (i === winnerIdx) { p.roundScore = 0; return; }
          let pts = 0; p.hand.forEach((c) => { pts += cardPoints(c); });
          p.roundScore = pts; p.score += pts;
        });
      }
      state.phase = "finished"; state.winnerIdx = winnerIdx;
      state.message = `${state.players[winnerIdx].name} a gagné la manche !`;
    }
  
    // --- 7-0 avec choix manuel de la cible ---
    function applySevenZero(state, card, actorIdx, chosenTargetIdx = null) {
      if (!state.rules || !state.rules.sevenZero) return false;
      if (card.type !== "number") return false;
      if (card.value === 7) {
        const actor = state.players[actorIdx];
        let targetIdx = chosenTargetIdx;
        if (targetIdx === null || targetIdx === undefined || targetIdx === actorIdx) {
          // fallback : plus petite main
          let minLen = Infinity;
          state.players.forEach((p, i) => {
            if (i === actorIdx) return;
            if (p.hand.length < minLen) { minLen = p.hand.length; targetIdx = i; }
          });
        }
        if (targetIdx !== -1 && targetIdx !== null && targetIdx !== undefined) {
          const tmp = actor.hand;
          actor.hand = state.players[targetIdx].hand;
          state.players[targetIdx].hand = tmp;
          state.message = `${actor.name} a joué un 7 et échangé sa main avec ${state.players[targetIdx].name} !`;
          showUnoBanner(`7-0 ! ${actor.name} échange sa main`);
          return true;
        }
      }
      if (card.value === 0) {
        const hands = state.players.map((p) => p.hand);
        const n = state.players.length;
        for (let i = 0; i < n; i++) {
          const target = (i + state.direction + n) % n;
          state.players[target].hand = hands[i];
        }
        state.message = `0 ! Toutes les mains passent au voisin.`;
        showUnoBanner(`0 ! Les mains tournent`);
        return true;
      }
      return false;
    }
  
    function applyEffect(state, card, actorIdx, sevenTargetIdx = null) {
      if (!isWildCard(card)) state.currentColor = card.color;
      const sevenZeroApplied = applySevenZero(state, card, actorIdx, sevenTargetIdx);
  
      switch (card.type) {
        case "skip": advanceTurn(state, 1); state.message = `${state.players[state.turn].name} est passé !`; break;
        case "reverse":
          if (state.players.length === 2) { advanceTurn(state, 1); state.message = `Inversion — ${state.players[state.turn].name} rejoue !`; }
          else { state.direction *= -1; advanceTurn(state, 0); state.message = `Inversion ! Le sens change.`; }
          break;
        case "draw2":
          if (state.rules && state.rules.cumul === false) {
            const nextIdx = nextPlayerIndex(state, actorIdx);
            drawCardsTo(state, nextIdx, 2);
            advanceTurn(state, 1);
            state.message = `${state.players[nextIdx].name} pioche 2 et passe !`;
          } else {
            state.pendingDraw += 2; state.pendingDrawType = "light"; advanceTurn(state, 0);
            state.message = `+${state.pendingDraw} pour ${state.players[state.turn].name}`;
          }
          break;
        case "wild4":
          if (state.rules && state.rules.cumul === false) {
            const nextIdx = nextPlayerIndex(state, actorIdx);
            drawCardsTo(state, nextIdx, 4);
            advanceTurn(state, 1);
            state.message = `${state.players[nextIdx].name} pioche 4 et passe !`;
          } else {
            state.pendingDraw += 4; state.pendingDrawType = "heavy"; advanceTurn(state, 0);
            state.message = `+${state.pendingDraw} pour ${state.players[state.turn].name}`;
          }
          break;
        case "draw5": case "wild_draw5":
          if (state.rules && state.rules.cumul === false) {
            const nextIdx = nextPlayerIndex(state, actorIdx);
            drawCardsTo(state, nextIdx, 5);
            advanceTurn(state, 1);
            state.message = `${state.players[nextIdx].name} pioche 5 et passe !`;
          } else {
            state.pendingDraw += 5; state.pendingDrawType = "heavy"; advanceTurn(state, 0);
            state.message = `+${state.pendingDraw} pour ${state.players[state.turn].name}`;
          }
          break;
        default:
          if (!sevenZeroApplied) {
            advanceTurn(state, 0);
            state.message = `Au tour de ${state.players[state.turn].name}`;
          }
      }
    }
  
    /* MODALE CHOIX CIBLE 7 */
    let sevenTargetCallback = null;
    function openSevenTargetPicker(choices, cb) {
      const list = document.getElementById("seven-target-list");
      const overlay = document.getElementById("modal-seven-target");
      if (!list || !overlay) { cb(-1); return; }
      list.innerHTML = "";
      choices.forEach((c) => {
        const btn = document.createElement("button");
        btn.className = "seven-target-btn";
        btn.type = "button";
        btn.textContent = `${c.name} (${c.handCount} carte${c.handCount > 1 ? "s" : ""})`;
        btn.onclick = () => {
          overlay.classList.add("hidden");
          const cbRef = sevenTargetCallback;
          sevenTargetCallback = null;
          if (cbRef) cbRef(c.idx);
        };
        list.appendChild(btn);
      });
      sevenTargetCallback = cb;
      overlay.classList.remove("hidden");
    }
  
    function chooseSevenTargetForPlayer(actorIdx, cb) {
      const choices = [];
      unoState.players.forEach((p, i) => {
        if (i === actorIdx) return;
        choices.push({ idx: i, name: p.name, handCount: p.hand.length });
      });
      openSevenTargetPicker(choices, cb);
    }
  
    /* INTERACTIONS */
    function onUnoPlayCard(cardIdx) {
      if (!unoState || unoState.phase !== "playing") return;
      const myTurn = unoState.turn === unoMyIndex; if (!myTurn) return;
      const me = unoState.players[unoMyIndex]; const card = me.hand[cardIdx];
      if (!card) return;
      if (!isCardPlayable(card, unoState.discardTop, unoState.currentColor, unoState.pendingDrawType, unoState.rules)) return;
      if (violatesNoSpecialFinish(card, me.hand.length, unoState.rules)) return;
  
      // 7-0 : si c'est un 7, on demande la cible
      if (card.type === "number" && card.value === 7 && unoState.rules && unoState.rules.sevenZero) {
        chooseSevenTargetForPlayer(unoMyIndex, (targetIdx) => {
          me.hand.splice(cardIdx, 1); unoState.pendingDrawn = null; unoState.discardTop = card;
          if (me.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
          applyEffect(unoState, card, unoMyIndex, targetIdx); onAfterPlayCheckUno(unoMyIndex);
          showUnoBanner(`🧑 Tu as joué un 7`);
          unoSyncState(); renderUnoGame();
        });
        return;
      }
  
      if (isWildCard(card)) {
        openUnoColorPicker((chosenColor) => {
          me.hand.splice(cardIdx, 1); unoState.pendingDrawn = null;
          unoState.discardTop = card; unoState.currentColor = chosenColor;
          if (me.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
          applyEffect(unoState, card, unoMyIndex); onAfterPlayCheckUno(unoMyIndex);
          showUnoBanner(`🧑 Tu as joué un ${cardLabel(card)}`); unoSyncState(); renderUnoGame();
        });
        return;
      }
      me.hand.splice(cardIdx, 1); unoState.pendingDrawn = null; unoState.discardTop = card;
      if (me.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
      applyEffect(unoState, card, unoMyIndex); onAfterPlayCheckUno(unoMyIndex);
      showUnoBanner(`🧑 Tu as joué un ${cardLabel(card)}`); unoSyncState(); renderUnoGame();
    }
  
    function onUnoDrawCard() {
      if (!unoState || unoState.phase !== "playing") return;
      const myTurn = unoState.turn === unoMyIndex; if (!myTurn) return;
      if (unoState.pendingDrawn !== null && unoState.pendingDrawn !== false) return;
  
          // Garde-fou anti-course : si l'état n'est pas le mien, on ignore
    if (window.supabaseClient && unoCurrentRoom && !unoIsHost && unoState.turn !== unoMyIndex) return;

      if (unoState.pendingDraw > 0) {
        drawCardsTo(unoState, unoMyIndex, unoState.pendingDraw);
        const count = unoState.pendingDraw; const type = unoState.pendingDrawType;
        unoState.pendingDraw = 0; unoState.pendingDrawType = null;
        advanceTurn(unoState, type === "heavy" ? 1 : 0);
        unoState.message = `Tu as pioché ${count} cartes${type === "heavy" ? " et passé ton tour" : ""}.`;
        showUnoBanner(`🧑 Tu pioches ${count} cartes`); animateMyHandShake(); unoSyncState(); renderUnoGame();
        return;
      }
      if (unoState.deck.length === 0) { unoState.message = "Pioche vide !"; renderUnoGame(); return; }
  
      const rules = unoState.rules || {};
      let count = rules.doubleDraw ? 2 : 1;
      let foundPlayableIdx = -1;
      let attempts = 0;
  
      while (attempts < (rules.drawUntilPlayable ? 20 : 1)) {
        for (let k = 0; k < count; k++) {
          if (unoState.deck.length === 0) break;
          const c = unoState.deck.pop();
          unoState.players[unoMyIndex].hand.push(c);
          const idx = unoState.players[unoMyIndex].hand.length - 1;
          if (isCardPlayable(c, unoState.discardTop, unoState.currentColor, null, rules) &&
              !violatesNoSpecialFinish(c, unoState.players[unoMyIndex].hand.length, rules)) {
            if (foundPlayableIdx === -1) foundPlayableIdx = idx;
          }
        }
        if (foundPlayableIdx !== -1 || !rules.drawUntilPlayable) break;
        attempts++;
      }
      animateMyHandShake();
  
      if (foundPlayableIdx !== -1) {
        unoState.pendingDrawn = foundPlayableIdx;
        unoState.message = "Carte piochée : joue-la ou clique sur « Passer ».";
        showUnoBanner("🧑 Tu pioches");
      } else {
        unoState.pendingDrawn = null;
        advanceTurn(unoState, 0);
        unoState.message = "Aucune carte jouable : tour passé.";
        showUnoBanner("🧑 Tu pioches → tour passé");
      }
      unoSyncState(); renderUnoGame();
    }
  
    function onUnoPassClick() {
      if (!unoState || unoState.phase !== "playing") return;
      const myTurn = unoState.turn === unoMyIndex; if (!myTurn) return;
      if (unoState.pendingDrawn === null || unoState.pendingDrawn === false) return;
      unoState.pendingDrawn = null; advanceTurn(unoState, 0);
      unoState.message = "Tu passes ton tour."; showUnoBanner("🧑 Tu passes ton tour");
      unoSyncState(); renderUnoGame();
    }
  
    function openUnoColorPicker(cb) { unoColorCallback = cb; document.getElementById("uno-color-overlay").classList.remove("hidden"); }
    document.querySelectorAll(".uno-color-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        const color = btn.dataset.color; document.getElementById("uno-color-overlay").classList.add("hidden");
        if (unoColorCallback) { const cb = unoColorCallback; unoColorCallback = null; cb(color); }
      });
    });
  
    /* BOT */
    function isBotTurn(state) { return state.phase === "playing" && state.players[state.turn].isBot; }
    function scheduleUnoBotIfNeeded() {
      clearTimeout(unoBotTimer); if (!unoState || !isBotTurn(unoState)) return;
      if (window.supabaseClient && unoCurrentRoom && !unoIsHost) return;
      unoBotTimer = setTimeout(runUnoBotStep, 900);
          // Ne pas lancer le bot si un joueur humain a une carte piochée en attente
    if (unoState.pendingDrawn !== null && unoState.pendingDrawn !== false) {
        clearTimeout(unoBotTimer);
        unoBotTimer = setTimeout(scheduleUnoBotIfNeeded, 500);
        return;
      }
    }
  
    function runUnoBotStep() {
      if (!unoState || !isBotTurn(unoState)) return;
      const botIdx = unoState.turn; const bot = unoState.players[botIdx];
      const rules = unoState.rules || {};
          // 🔒 Garde-fou anti-course : on attend que le joueur humain ait fini son action
    if (unoState.pendingDrawn !== null && unoState.pendingDrawn !== false) {
        // Le joueur humain est en train de choisir (carte piochée en attente) → on repousse
        clearTimeout(unoBotTimer);
        unoBotTimer = setTimeout(runUnoBotStep, 600);
        return;
      }
  
      if (unoState.pendingDraw > 0) {
        const playable = bot.hand.findIndex((c) => isCardPlayable(c, unoState.discardTop, unoState.currentColor, unoState.pendingDrawType, rules));
        if (playable !== -1) {
          const card = bot.hand[playable]; bot.hand.splice(playable, 1); unoState.discardTop = card;
          if (isWildCard(card)) { const colors = ["red", "yellow", "green", "blue"]; unoState.currentColor = colors[Math.floor(Math.random() * colors.length)]; }
          else unoState.currentColor = card.color;
          if (bot.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
          applyEffect(unoState, card, botIdx); onAfterPlayCheckUno(botIdx);
          showUnoBanner(`🤖 ${bot.name} cumule !`); unoSyncState(); renderUnoGame(); return;
        }
        const count = unoState.pendingDraw; const type = unoState.pendingDrawType;
        drawCardsTo(unoState, botIdx, count); unoState.pendingDraw = 0; unoState.pendingDrawType = null;
        advanceTurn(unoState, type === "heavy" ? 1 : 0);
        showUnoBanner(`🤖 ${bot.name} pioche ${count} cartes`); unoSyncState(); renderUnoGame(); return;
      }
  
      let playable = -1;
      for (let i = 0; i < bot.hand.length; i++) {
        const c = bot.hand[i];
        if (!isCardPlayable(c, unoState.discardTop, unoState.currentColor, null, rules)) continue;
        if (violatesNoSpecialFinish(c, bot.hand.length, rules)) continue;
        playable = i; break;
      }
  
      if (playable !== -1) {
        const card = bot.hand[playable]; bot.hand.splice(playable, 1); unoState.discardTop = card;
        if (isWildCard(card)) { const colors = ["red", "yellow", "green", "blue"]; unoState.currentColor = colors[Math.floor(Math.random() * colors.length)]; }
        else unoState.currentColor = card.color;
        if (bot.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
        // Bot : 7-0 → il choisit automatiquement la plus petite main (ou au hasard)
        let sevenTarget = null;
        if (card.type === "number" && card.value === 7 && rules.sevenZero) {
          let minLen = Infinity; let minIdx = -1;
          unoState.players.forEach((p, i) => {
            if (i === botIdx) return;
            if (p.hand.length < minLen) { minLen = p.hand.length; minIdx = i; }
          });
          sevenTarget = minIdx;
        }
        applyEffect(unoState, card, botIdx, sevenTarget); onAfterPlayCheckUno(botIdx);
        showUnoBanner(`🤖 ${bot.name} a joué un ${cardLabel(card)}`); unoSyncState(); renderUnoGame(); return;
      }
  
      if (unoState.deck.length === 0) { advanceTurn(unoState, 0); unoState.message = `${bot.name} passe (pioche vide)`; unoSyncState(); renderUnoGame(); return; }
      let count = rules.doubleDraw ? 2 : 1;
      let foundIdx = -1;
      let attempts = 0;
      while (attempts < (rules.drawUntilPlayable ? 20 : 1)) {
        for (let k = 0; k < count; k++) {
          if (unoState.deck.length === 0) break;
          const c = unoState.deck.pop(); bot.hand.push(c);
          const idx = bot.hand.length - 1;
          if (isCardPlayable(c, unoState.discardTop, unoState.currentColor, null, rules) &&
              !violatesNoSpecialFinish(c, bot.hand.length, rules)) {
            if (foundIdx === -1) foundIdx = idx;
          }
        }
        if (foundIdx !== -1 || !rules.drawUntilPlayable) break;
        attempts++;
      }
  
      if (foundIdx !== -1) {
        const c2 = bot.hand[foundIdx]; bot.hand.splice(foundIdx, 1); unoState.discardTop = c2;
        if (isWildCard(c2)) { const colors = ["red", "yellow", "green", "blue"]; unoState.currentColor = colors[Math.floor(Math.random() * colors.length)]; }
        else unoState.currentColor = c2.color;
        if (bot.hand.length === 0) { checkRoundEnd(unoState); unoSyncState(); renderUnoGame(); return; }
        let sevenTarget = null;
        if (c2.type === "number" && c2.value === 7 && rules.sevenZero) {
          let minLen = Infinity; let minIdx = -1;
          unoState.players.forEach((p, i) => {
            if (i === botIdx) return;
            if (p.hand.length < minLen) { minLen = p.hand.length; minIdx = i; }
          });
          sevenTarget = minIdx;
        }
        applyEffect(unoState, c2, botIdx, sevenTarget); onAfterPlayCheckUno(botIdx);
        showUnoBanner(`🤖 ${bot.name} pioche et joue un ${cardLabel(c2)}`);
      } else {
        advanceTurn(unoState, 0); unoState.message = `${bot.name} pioche et passe`;
        showUnoBanner(`🤖 ${bot.name} pioche et passe`);
      }
      unoSyncState(); renderUnoGame();
    }
  
    /* Z-UNO */
    function clearUnoSayTimers() { clearTimeout(unoSayTimer); unoCounterTimers.forEach((t) => clearTimeout(t)); unoCounterTimers = []; }
    function maybeShowSayUnoButton() {
      const btn = document.getElementById("btn-say-uno"); if (!btn || !unoState) return;
      const me = unoState.players[unoMyIndex];
      const shouldShow = unoState.phase === "playing" && me.hand.length === 1 && !me.saidUno;
      btn.classList.toggle("hidden", !shouldShow);
    }
    function triggerUnoSituation(actorIdx) {
      const actor = unoState.players[actorIdx]; if (actor.hand.length !== 1) return;
      if (actorIdx === unoMyIndex) { actor.saidUno = false; maybeShowSayUnoButton(); scheduleBotCounters(actorIdx); }
      else {
        if (actor.isBot) { setTimeout(() => { if (unoState) actor.saidUno = true; }, 1000); }
        else scheduleHumanCounterOption(actorIdx);
      }
    }
    function scheduleBotCounters(faultyIdx) {
      unoState.players.forEach((p, idx) => {
        if (idx === faultyIdx || !p.isBot) return;
        const t = setTimeout(() => {
          if (!unoState || unoState.phase !== "playing") return;
          const faulty = unoState.players[faultyIdx];
          if (faulty.saidUno) return;
          if (unoState.turn !== nextPlayerIndex(unoState, faultyIdx) && unoState.turn !== faultyIdx) return;
          faulty.saidUno = true; drawCardsTo(unoState, faultyIdx, 2);
          unoState.message = `🤖 ${p.name} a contré Z-Uno ! ${faulty.name} pioche 2 cartes.`;
          showUnoBanner(`🤖 ${p.name} a contré Z-Uno ! +2`); animateMyHandShake(); unoSyncState(); renderUnoGame();
        }, 2000);
        unoCounterTimers.push(t);
      });
    }
    function scheduleHumanCounterOption(faultyIdx) {
      unoPendingCounter = { faultyIdx }; showHumanCounterButton(faultyIdx);
      const t = setTimeout(() => {
        if (unoPendingCounter && unoPendingCounter.faultyIdx === faultyIdx) { unoPendingCounter = null; hideHumanCounterButton(); }
      }, 8000);
      unoCounterTimers.push(t);
    }
    function showHumanCounterButton(faultyIdx) {
      let btn = document.getElementById("btn-counter-uno");
      if (!btn) { btn = document.createElement("button"); btn.id = "btn-counter-uno"; btn.className = "uno-counter-btn"; document.body.appendChild(btn); }
      const faulty = unoState.players[faultyIdx]; btn.textContent = `Contre Z-Uno ! (${faulty.name})`;
      btn.onclick = () => {
        if (!unoState || !unoPendingCounter) return;
        const idx = unoPendingCounter.faultyIdx; const f = unoState.players[idx];
        if (f.saidUno) { hideHumanCounterButton(); return; }
        f.saidUno = true; drawCardsTo(unoState, idx, 2);
        unoState.message = `🧑 Tu as contré Z-Uno ! ${f.name} pioche 2 cartes.`;
        showUnoBanner(`🧑 Tu contres Z-Uno ! +2`); unoPendingCounter = null; hideHumanCounterButton();
        unoSyncState(); renderUnoGame();
      };
      btn.classList.remove("hidden");
    }
    function hideHumanCounterButton() { const btn = document.getElementById("btn-counter-uno"); if (btn) btn.classList.add("hidden"); }
    function onSayUnoClick() {
      if (!unoState) return;
      const me = unoState.players[unoMyIndex];
      if (me.hand.length !== 1 || me.saidUno) return;
      me.saidUno = true; clearUnoSayTimers(); document.getElementById("btn-say-uno").classList.add("hidden");
      hideHumanCounterButton(); unoPendingCounter = null; showUnoKBoom(me.name);
      unoState.message = `${me.name} a dit Z-Uno !`; unoSyncState(); renderUnoGame();
    }
    function showUnoKBoom(playerName) {
      let el = document.getElementById("uno-kboom");
      if (!el) { el = document.createElement("div"); el.id = "uno-kboom"; el.className = "uno-kboom"; document.body.appendChild(el); }
      el.innerHTML = `<div class="kboom-burst">💥</div><div class="kboom-text">Z-Uno !</div><div class="kboom-from">De la part de ${escapeHtml(playerName)}</div>`;
      el.classList.remove("hidden"); el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
      setTimeout(() => { el.classList.remove("show"); el.classList.add("hidden"); }, 2200);
    }
    function onAfterPlayCheckUno(actorIdx) { const actor = unoState.players[actorIdx]; if (actor.hand.length === 1) triggerUnoSituation(actorIdx); }
  
    /* FIN DE MANCHE */
    function renderUnoRoundOverlay() {
      const overlay = document.getElementById("uno-round-overlay");
      const title = document.getElementById("uno-overlay-title");
      const content = document.getElementById("uno-overlay-content");
      const btn = document.getElementById("btn-uno-next-round");
      if (!overlay || !unoState) return;
      if (unoState.phase !== "finished") { overlay.classList.add("hidden"); return; }
      overlay.classList.remove("hidden");
      const winner = unoState.players[unoState.winnerIdx];
      const targetScore = (unoState.rules && unoState.rules.score) || 500;
      const isGameOver = unoState.players.some((p) => p.score >= targetScore);
      if (isGameOver) {
        const sorted = [...unoState.players].sort((a, b) => a.score - b.score);
        const champion = sorted[0];
        title.textContent = "Partie terminée ! 🏆";
        content.innerHTML = `
          <div class="round-overlay-content">
            ${unoState.players.map((p) => `
              <div class="round-score-row ${p.name === champion.name ? "winner" : ""}">
                <div class="row-name">${escapeHtml(p.name)}${p.name === champion.name ? " 🏆" : ""}</div>
                <div class="row-total">${p.score} pts</div>
              </div>`).join("")}
          </div>
          <div class="round-summary">Vainqueur : <span class="winner-name">${escapeHtml(champion.name)}</span></div>`;
        btn.textContent = "Retour au lobby";
        btn.onclick = () => exitUnoToLobby();
      } else {
        title.textContent = "Fin de la manche";
        content.innerHTML = `
          <div class="round-overlay-content">
            ${unoState.players.map((p) => `
              <div class="round-score-row ${p.name === winner.name ? "winner" : ""}">
                <div>
                  <div class="row-name">${escapeHtml(p.name)}</div>
                  <div class="row-detail">+${p.roundScore} pts${p.name === winner.name ? " (a fini !)" : ""}</div>
                </div>
                <div class="row-total">${p.score} pts</div>
              </div>`).join("")}
          </div>`;
        btn.textContent = "Manche suivante";
        btn.onclick = () => startUnoNextRound();
      }
    }
    function startUnoNextRound() {
      if (!unoState) return;
      const playersRaw = unoState.players.map((p) => ({ name: p.name, is_bot: p.isBot, is_host: p.isHost, team: p.team }));
      const prevScores = unoState.players.map((p) => p.score);
      unoState = createUnoInitialState(playersRaw, prevScores, unoState.rules, unoState.mode);
      unoSyncState(); renderUnoGame();
    }
    function exitUnoToLobby() {
      clearTimeout(unoBotTimer); clearUnoSayTimers();
      if (unoRoomChannel && window.supabaseClient) { window.supabaseClient.removeChannel(unoRoomChannel); unoRoomChannel = null; }
      document.getElementById("uno-round-overlay").classList.add("hidden");
      document.getElementById("uno-screen").classList.add("hidden");
      document.getElementById("uno-lobby-screen").classList.remove("hidden");
      updateUnoLobbyAvatar();
    }
  
    /* MULTI */
    function unoGenCode() {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = "";
      for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
      return `UNO-${s}`;
    }
    window.openUnoLobby = function () {
      document.getElementById("select-screen").classList.add("hidden");
      document.getElementById("uno-lobby-screen").classList.remove("hidden");
      buildUnoLobbyBackground(); updateUnoLobbyAvatar();
    };
    function buildUnoLobbyBackground() {
      const container = document.getElementById("uno-cards-bg"); if (!container) return;
      container.innerHTML = "";
      const colors = ["#f56565", "#ecc94b", "#68d391", "#63b3ed"];
      for (let i = 0; i < 22; i++) {
        const card = document.createElement("div"); card.className = "skyjo-bg-card";
        card.style.background = colors[Math.floor(Math.random() * colors.length)];
        card.dataset.val = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "+2", "⊘", "⇄"][Math.floor(Math.random() * 13)];
        card.style.setProperty("--rot", `${Math.random() * 84 - 42}deg`);
        card.style.setProperty("--scale", (0.7 + Math.random() * 0.55).toFixed(2));
        card.style.left = `${Math.random() * 92}%`; card.style.top = `${Math.random() * 90}%`;
        card.style.animationDuration = `${5.5 + Math.random() * 4.5}s`;
        card.style.animationDelay = `${Math.random() * 3.5}s`;
        container.appendChild(card);
      }
    }
    function updateUnoLobbyAvatar() {
      const el = document.getElementById("uno-lobby-avatar");
      if (el && window.renderAvatarSVG) el.innerHTML = window.renderAvatarSVG(window.playerAvatar || {});
    }
  
    async function unoCreateRoom(visibility, maxPlayers, bots, roomName, type, mode = "solo", rules = null) {
      if (!window.supabaseClient) { showToast("Supabase non chargé"); return; }
      const hostName = window.playerPseudo || "Joueur";
      const code = unoGenCode(); const name = roomName || `Salon de ${hostName}`;
      const { data: room, error } = await window.supabaseClient
        .from("rooms")
        .insert([{ name, code, host: hostName, type, is_private: visibility === "private", max_players: maxPlayers, status: "waiting", uno_mode: mode, uno_rules: rules || { score: 500 } }])
        .select().single();
      if (error) { showToast("Erreur : " + error.message); return; }
  
      const playersToInsert = [{ room_id: room.id, name: hostName, is_bot: false, is_host: true, avatar: window.playerAvatar || {}, team: mode === "team" ? "A" : null }];
      const shuffled = [...BOT_NAMES].sort(() => Math.random() - 0.5);
      for (let i = 0; i < bots; i++) {
        playersToInsert.push({ room_id: room.id, name: shuffled[i % shuffled.length], is_bot: true, is_host: false, avatar: {}, team: mode === "team" ? (i === 0 ? "A" : "B") : null });
      }
      const { error: pErr } = await window.supabaseClient.from("room_players").insert(playersToInsert);
      if (pErr) { showToast("Erreur joueurs : " + pErr.message); return; }
  
      unoCurrentRoom = { ...room, game_kind: "uno" }; unoIsHost = true; openUnoWaitingRoom(unoCurrentRoom);
    }
  
    async function unoJoinRoom(room) {
      if (!window.supabaseClient) { showToast("Supabase non chargé"); return; }
      const pseudo = window.playerPseudo || "Joueur";
      const alreadyIn = (room.players || []).some((p) => !p.is_bot && p.name === pseudo);
      if (!alreadyIn) {
        const { error } = await window.supabaseClient.from("room_players").insert([{
          room_id: room.id, name: pseudo, is_bot: false, is_host: false, avatar: window.playerAvatar || {},
        }]);
        if (error) { showToast("Erreur : " + error.message); return; }
      }
      unoCurrentRoom = { ...room, game_kind: "uno" }; unoIsHost = false; openUnoWaitingRoom(unoCurrentRoom);
    }
  
    function openUnoWaitingRoom(room) {
      const screen = document.getElementById("uno-waiting-screen");
      const lobby = document.getElementById("uno-lobby-screen");
      document.getElementById("uno-waiting-room-name").textContent = room.name;
      document.getElementById("uno-waiting-room-type").textContent = room.type;
      document.getElementById("uno-waiting-room-code").textContent = room.code || "";
      document.getElementById("uno-waiting-code-row").classList.toggle("hidden", !room.is_private);
      unoRefreshWaitingPlayers(); unoUpdateWaitingControls(); unoSubscribeWaitingRoom(room);
      if (lobby) lobby.classList.add("hidden"); if (screen) screen.classList.remove("hidden");
      unoWatchRoomForGameStart(room);
    }
  
    async function unoRefreshWaitingPlayers() {
      if (!unoCurrentRoom || !window.supabaseClient) return;
      const { data, error } = await window.supabaseClient.from("room_players").select("*").eq("room_id", unoCurrentRoom.id).order("created_at", { ascending: true });
      if (!error && data) {
        unoCurrentRoom.players = data.map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host, avatar: p.avatar || {}, team: p.team || null, id: p.id }));
      }
      unoRenderWaitingSlots();
    }
    function unoSubscribeWaitingRoom(room) {
      if (unoWaitingChannel && window.supabaseClient) window.supabaseClient.removeChannel(unoWaitingChannel);
      if (!window.supabaseClient) return;
      unoWaitingChannel = window.supabaseClient.channel(`uno-room-players-${room.id}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
          () => unoRefreshWaitingPlayers()).subscribe();
    }
  
    function unoRenderWaitingSlots() {
      const slots = document.getElementById("uno-waiting-slots"); if (!slots || !unoCurrentRoom) return;
      slots.innerHTML = "";
      const myPseudo = window.playerPseudo || "Joueur";
      const isTeamMode = unoCurrentRoom.uno_mode === "team";
  
      for (let i = 0; i < unoCurrentRoom.max_players; i++) {
        const p = (unoCurrentRoom.players || [])[i];
        if (!p) { const empty = document.createElement("div"); empty.className = "slot-card empty"; empty.textContent = "En attente d'un joueur..."; slots.appendChild(empty); continue; }
        const card = document.createElement("div"); card.className = "slot-card";
        const avatarSvg = window.renderAvatarSVG ? window.renderAvatarSVG(p.is_bot ? {} : (p.avatar || {})) : "";
        let roleLabel = p.is_bot ? "Bot" : "Joueur"; let roleClass = p.is_bot ? "bot" : "";
        if (p.is_host) { roleLabel = "Hôte"; roleClass = "host"; }
        let teamBadge = "";
        if (isTeamMode && p.team) teamBadge = `<div class="slot-team">Équipe ${p.team}</div>`;
  
        let allyBtn = "";
        // Bouton "Dans mon équipe" (hôte uniquement, mode équipe, pas soi-même, pas déjà allié)
        if (isTeamMode && unoIsHost && p.name !== myPseudo) {
          const hostPlayer = (unoCurrentRoom.players || []).find((pp) => pp.name === myPseudo);
          const hostTeam = hostPlayer?.team || "A";
          if (p.team !== hostTeam) {
            allyBtn = `<button class="slot-choose-ally-btn" type="button" data-player-id="${p.id || ""}" data-player-name="${escapeHtml(p.name)}">Dans mon équipe</button>`;
          }
        }
  
        card.innerHTML = `
          <div class="slot-emoji">${p.is_bot ? "🤖" : "🧑"}</div>
          <div class="slot-buddy">${avatarSvg}</div>
          <div class="slot-name">${escapeHtml(p.name)}</div>
          <div class="slot-role ${roleClass}">${roleLabel}</div>
          ${teamBadge}
          ${allyBtn}`;
        slots.appendChild(card);
      }
  
      // Bind des boutons "Dans mon équipe"
      slots.querySelectorAll(".slot-choose-ally-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!unoCurrentRoom || !window.supabaseClient) return;
          const targetName = btn.dataset.playerName;
          const hostPseudo = window.playerPseudo || "Joueur";
          const hostP = (unoCurrentRoom.players || []).find((pp) => pp.name === hostPseudo);
          const hostTeam = hostP?.team || "A";
          const otherTeam = hostTeam === "A" ? "B" : "A";
          // On prend le joueur cible dans l'équipe de l'hôte, et son coéquipier actuel passe dans l'autre équipe
          const targetP = (unoCurrentRoom.players || []).find((pp) => pp.name === targetName);
          if (!targetP) return;
          // Trouver un autre joueur qui était dans hostTeam (autre que l'hôte) pour l'échanger
          const otherAlly = (unoCurrentRoom.players || []).find((pp) => pp.team === hostTeam && pp.name !== hostPseudo && pp.name !== targetName);
          if (otherAlly) {
            await window.supabaseClient.from("room_players").update({ team: hostTeam }).eq("room_id", unoCurrentRoom.id).eq("name", targetName);
            await window.supabaseClient.from("room_players").update({ team: otherTeam }).eq("room_id", unoCurrentRoom.id).eq("name", otherAlly.name);
          } else {
            await window.supabaseClient.from("room_players").update({ team: hostTeam }).eq("room_id", unoCurrentRoom.id).eq("name", targetName);
          }
          await unoRefreshWaitingPlayers();
        });
      });
    }
  
    function unoUpdateWaitingControls() {
      const btn = document.getElementById("btn-uno-launch-game"); const note = document.getElementById("uno-waiting-host-note");
      if (!btn || !note) return;
      if (unoIsHost) { btn.classList.remove("hidden"); note.classList.add("hidden"); }
      else { btn.classList.add("hidden"); note.classList.remove("hidden"); }
    }
  
    window.startUnoMultiGame = async function () {
      if (!unoCurrentRoom || !window.supabaseClient) return;
      if (!unoIsHost) { showToast("Seul l'hôte peut lancer !"); return; }
      const { data: playersData } = await window.supabaseClient.from("room_players").select("*").eq("room_id", unoCurrentRoom.id).order("created_at", { ascending: true });
      const playersRaw = (playersData || []).map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host, team: p.team || null }));
      const initialState = createUnoInitialState(playersRaw, null, unoCurrentRoom.uno_rules || { score: 500 }, unoCurrentRoom.uno_mode || "solo");
      unoMyIndex = initialState.players.findIndex((p) => p.name === (window.playerPseudo || ""));
      if (unoMyIndex === -1) unoMyIndex = 0;
      const { error } = await window.supabaseClient.from("rooms").update({ uno_state: initialState, status: "playing" }).eq("id", unoCurrentRoom.id);
      if (error) { showToast("Erreur lancement : " + error.message); return; }
      enterUnoGameScreen(initialState);
    };
  
    function enterUnoGameScreen(state) {
      unoState = state;
      document.getElementById("uno-waiting-screen").classList.add("hidden");
      document.getElementById("uno-lobby-screen").classList.add("hidden");
      document.getElementById("uno-screen").classList.remove("hidden");
      renderUnoGame(); unoSubscribeGameRoom(unoCurrentRoom.id);
    }
    function unoSubscribeGameRoom(roomId) {
      if (unoRoomChannel && window.supabaseClient) { window.supabaseClient.removeChannel(unoRoomChannel); unoRoomChannel = null; }
      if (!window.supabaseClient || !roomId) return;
      unoRoomChannel = window.supabaseClient.channel("uno-game-" + roomId)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
          (payload) => {
            const row = payload.new;
            if (row && row.uno_state && row.status === "playing") {
              const state = structuredClone(row.uno_state);
              const idx = state.players.findIndex((p) => p.name === (window.playerPseudo || ""));
              if (idx !== -1) unoMyIndex = idx;
              const screen = document.getElementById("uno-screen");
              if (screen.classList.contains("hidden")) enterUnoGameScreen(state);
              else {
                // Si j'ai une carte piochée en attente de décision, je n'écrase PAS mon état local
                const myPending = unoState && unoState.pendingDrawn !== null && unoState.pendingDrawn !== false;
                if (myPending && state.turn !== unoMyIndex) {
                  // L'état reçu vient d'un autre joueur pendant que je choisissais
                  // On garde notre état local, on affiche juste le message de l'autre
                  if (unoState) unoState.message = state.message || unoState.message;
                  renderUnoGame();
                } else {
                  unoState = state; renderUnoGame();
                }
              }
            }
          }).subscribe();
    }
    window.unoWatchRoomForGameStart = function (room) {
      if (!window.supabaseClient || !room) return;
      if (unoRoomChannel) window.supabaseClient.removeChannel(unoRoomChannel);
      unoRoomChannel = window.supabaseClient.channel("uno-game-" + room.id)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${room.id}` },
          (payload) => {
            const row = payload.new;
            if (row && row.uno_state && row.status === "playing") {
              const state = structuredClone(row.uno_state);
              const idx = state.players.findIndex((p) => p.name === (window.playerPseudo || ""));
              if (idx !== -1) unoMyIndex = idx;
              if (unoCurrentRoom) unoCurrentRoom.id = room.id;
              enterUnoGameScreen(state);
            }
          }).subscribe();
    };
    async function unoSyncState() {
      if (!window.supabaseClient || !unoCurrentRoom || !unoState) return;
      if (!unoIsHost && unoState.turn !== unoMyIndex) return;
      unoState.updatedAt = Date.now();
      const { error } = await window.supabaseClient.from("rooms").update({ uno_state: unoState }).eq("id", unoCurrentRoom.id);
      if (error) console.error("Erreur sync uno_state:", error);
    }
  
    window.startUnoTest = function () {
      const players = [
        { name: window.playerPseudo || "Toi", is_bot: false, is_host: true },
        { name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)], is_bot: true, is_host: false },
      ];
      unoState = createUnoInitialState(players); unoMyIndex = 0; unoCurrentRoom = null;
      document.getElementById("uno-screen").classList.remove("hidden"); renderUnoGame();
    };
  
    document.addEventListener("DOMContentLoaded", () => {
      const btnLeave = document.getElementById("btn-leave-uno"); if (btnLeave) btnLeave.addEventListener("click", exitUnoToLobby);
      const btnRules = document.getElementById("btn-uno-rules");
      const rulesModal = document.getElementById("uno-rules-modal");
      const btnCloseRules = document.getElementById("btn-close-uno-rules");
      if (btnRules && rulesModal) btnRules.addEventListener("click", () => rulesModal.classList.remove("hidden"));
      if (btnCloseRules && rulesModal) btnCloseRules.addEventListener("click", () => rulesModal.classList.add("hidden"));
      const btnSay = document.getElementById("btn-say-uno"); if (btnSay) btnSay.addEventListener("click", onSayUnoClick);
      const btnPass = document.getElementById("btn-uno-pass"); if (btnPass) btnPass.addEventListener("click", onUnoPassClick);
      const btnCancelSeven = document.getElementById("btn-cancel-seven");
      if (btnCancelSeven) btnCancelSeven.addEventListener("click", () => {
        document.getElementById("modal-seven-target").classList.add("hidden");
        sevenTargetCallback = null;
      });
      const btnBack = document.getElementById("btn-back-uno-lobby");
      if (btnBack) btnBack.addEventListener("click", () => {
        document.getElementById("uno-lobby-screen").classList.add("hidden");
        document.getElementById("select-screen").classList.remove("hidden");
      });
      const btnLeaveRoom = document.getElementById("btn-leave-uno-room");
      if (btnLeaveRoom) btnLeaveRoom.addEventListener("click", () => {
        if (unoWaitingChannel && window.supabaseClient) { window.supabaseClient.removeChannel(unoWaitingChannel); unoWaitingChannel = null; }
        unoCurrentRoom = null;
        document.getElementById("uno-waiting-screen").classList.add("hidden");
        document.getElementById("uno-lobby-screen").classList.remove("hidden");
        updateUnoLobbyAvatar();
      });
      const btnCopy = document.getElementById("btn-uno-copy-code");
      if (btnCopy) btnCopy.addEventListener("click", async () => {
        if (!unoCurrentRoom) return;
        try { await navigator.clipboard.writeText(unoCurrentRoom.code); showToast("Code copié !"); }
        catch { showToast(`Code : ${unoCurrentRoom.code}`); }
      });
      const btnLaunch = document.getElementById("btn-uno-launch-game");
      if (btnLaunch) btnLaunch.addEventListener("click", () => window.startUnoMultiGame());
      document.querySelectorAll("[data-uno-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.unoAction;
          if (action === "create") { if (window.openUnoCreateModal) window.openUnoCreateModal(); }
          else if (action === "join") { if (window.openUnoJoinModal) window.openUnoJoinModal(); }
        });
      });
    });
  
    window.UnoLobby = { createRoom: unoCreateRoom, joinRoom: unoJoinRoom };
    window.ZUno = { UNO_COLORS, UNO_COLOR_HEX, buildUnoDeck, shuffleUno, isCardPlayable, createUnoInitialState };
  })();