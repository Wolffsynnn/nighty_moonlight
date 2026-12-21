/* ==========================================
   LA SOIRÉE DES MENTEURS — ZERA EDITION
========================================== */
(function () {
    const SYMBOLS = ["lune", "soleil", "eclipse", "lune_rouge", "joker"];
    const SYMBOL_LABELS = {
      lune: { icon: "🌙", label: "Lune" },
      soleil: { icon: "☀️", label: "Soleil" },
      eclipse: { icon: "🌑", label: "Éclipse" },
      lune_rouge: { icon: "🔴", label: "Lune rouge" },
      joker: { icon: "🃏", label: "Joker" },
    };
    const BOT_NAMES = ["Bot Moonlight", "Bot Moon", "Bot Sun", "Bot Hira", "Bot Luna"];
  
    /* DECK */
    function buildMenteurDeck() {
      const deck = [];
      let id = 0;
      for (const sym of SYMBOLS) {
        for (let i = 0; i < 6; i++) deck.push({ id: id++, symbol: sym });
      }
      return deck;
    }
    function shuffleMenteur(deck) {
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      return deck;
    }
  
    function createMenteurInitialState(playersRaw, prevScores = null) {
      const deck = shuffleMenteur(buildMenteurDeck());
      const handSize = 5;
      const players = playersRaw.map((p, idx) => {
        const hand = [];
        for (let i = 0; i < handSize; i++) if (deck.length) hand.push(deck.pop());
        return {
          name: p.name || `Joueur ${idx + 1}`,
          isBot: !!p.is_bot || !!p.isBot,
          isHost: !!p.is_host || !!p.isHost,
          hand,
          score: prevScores ? (prevScores[idx] || 0) : 0,
          roundScore: 0,
          passed: false,
        };
      });
      return {
        phase: "playing",
        turn: 0,
        deck,
        tas: [],          // cartes posées face cachée (avec leur symbol réel)
        annonce: null,    // { count, symbol } annoncés par le dernier poseur
        lastActorIdx: null,
        canAccuse: false,
        passStreak: 0,
        players,
        message: "À toi de jouer !",
        updatedAt: Date.now(),
      };
    }
  
    /* ÉTAT GLOBAL */
    let mState = null;
    let mMyIndex = 0;
    let mBotTimer = null;
    let mRoomChannel = null;
    let mCurrentRoom = null;
    let mIsHost = false;
    let mWaitingChannel = null;
    let mSelectedCards = [];
    let mSelectedSymbol = null;
  
    /* ==========================================
       RENDU
    ========================================== */
    function symbolCardClass(sym) { return `ment-card-${sym}`; }
  
    function renderMenteurOpponents() {
      const zone = document.getElementById("menteur-opponents-zone");
      if (!zone || !mState) return;
      zone.innerHTML = "";
      mState.players.forEach((p, idx) => {
        if (idx === mMyIndex) return;
        const card = document.createElement("div");
        card.className = "menteur-opponent" + (mState.turn === idx ? " active-turn" : "");
        const maxVisible = Math.min(p.hand.length, 10);
        let miniCardsHtml = "";
        for (let i = 0; i < maxVisible; i++) miniCardsHtml += `<div class="ment-card-back-mini"></div>`;
        if (p.hand.length > 10) miniCardsHtml += `<div class="ment-card-more">+${p.hand.length - 10}</div>`;
        card.innerHTML = `
          <div class="menteur-opponent-name">${escapeHtml(p.name)}${p.isBot ? " 🤖" : ""}</div>
          <div class="ment-hand-preview">${miniCardsHtml}</div>
          <div class="menteur-opponent-cards">${p.hand.length} carte${p.hand.length > 1 ? "s" : ""}</div>
        `;
        zone.appendChild(card);
      });
    }
  
    function renderMenteurHand() {
      const handEl = document.getElementById("menteur-my-hand");
      if (!handEl || !mState) return;
      handEl.innerHTML = "";
      const me = mState.players[mMyIndex];
      const myTurn = mState.turn === mMyIndex && mState.phase === "playing";
  
      me.hand.forEach((card, cardIdx) => {
        const el = document.createElement("div");
        el.className = "ment-hand-card " + symbolCardClass(card.symbol);
        el.textContent = SYMBOL_LABELS[card.symbol]?.icon || "?";
        if (myTurn) {
          if (mSelectedCards.includes(cardIdx)) el.classList.add("selected");
          el.addEventListener("click", () => {
            const i = mSelectedCards.indexOf(cardIdx);
            if (i >= 0) mSelectedCards.splice(i, 1);
            else {
              if (mSelectedCards.length < 3) mSelectedCards.push(cardIdx);
              else showToast("Max 3 cartes par tour !");
            }
            renderMenteurHand();
            updateMenteurAnnonceControls();
          });
        } else {
          el.classList.add("disabled");
        }
        handEl.appendChild(el);
      });
    }
  
    function renderMenteurCenter() {
      const tasEl = document.getElementById("menteur-tas");
      const annonceEl = document.getElementById("menteur-annonce");
      if (!tasEl || !mState) return;
  
      tasEl.className = mState.tas.length ? "menteur-tas" : "menteur-tas-empty";
      tasEl.innerHTML = "";
      if (!mState.tas.length) {
        tasEl.textContent = "vide";
      } else {
        // Affiche une pile de cartes face cachée
        const visible = Math.min(mState.tas.length, 5);
        for (let i = 0; i < visible; i++) {
          const el = document.createElement("div");
          el.className = "menteur-card ment-card-back ment-tas-card";
          el.innerHTML = "<span>Z</span>";
          el.style.transform = `rotate(${(i - 2) * 4}deg) translateY(${i * -2}px)`;
          tasEl.appendChild(el);
        }
      }
  
      if (annonceEl) {
        if (mState.annonce) {
          const s = SYMBOL_LABELS[mState.annonce.symbol];
          annonceEl.textContent = `${mState.annonce.count} × ${s.icon} ${s.label}`;
        } else {
          annonceEl.textContent = "";
        }
      }
  
      // Boutons Accuser / Passer
      const btnAccuse = document.getElementById("btn-menteur-accuse");
      const btnPass = document.getElementById("btn-menteur-pass");
      const myTurn = mState.turn === mMyIndex && mState.phase === "playing";
      if (btnAccuse) {
        const canAccuse = mState.canAccuse && mState.lastActorIdx !== null && mState.lastActorIdx !== mMyIndex;
        btnAccuse.classList.toggle("hidden", !canAccuse);
      }
      if (btnPass) {
        btnPass.classList.toggle("hidden", !myTurn);
      }
    }
  
    function renderMenteurStatus() {
      const msgEl = document.getElementById("menteur-message");
      const instrEl = document.getElementById("menteur-instructions");
      const myPill = document.getElementById("menteur-my-turn-pill");
      const myZone = document.getElementById("menteur-player-zone");
      if (!mState) return;
      const myTurn = mState.turn === mMyIndex && mState.phase === "playing";
      if (msgEl) msgEl.textContent = myTurn ? "🎯 À TOI DE JOUER" : (mState.message || "");
      if (myPill) myPill.classList.toggle("hidden", !myTurn);
      if (myZone) myZone.classList.toggle("active-turn", myTurn);
  
      if (instrEl) {
        if (mState.phase !== "playing") instrEl.textContent = "Manche terminée !";
        else if (!myTurn) instrEl.textContent = `⏳ Au tour de ${mState.players[mState.turn].name}...`;
        else if (mSelectedCards.length > 0) instrEl.textContent = "👉 Choisis un symbole à annoncer, puis Annonce (ou annule pour changer tes cartes).";
        else instrEl.textContent = "👉 Sélectionne 1 à 3 cartes à poser, ou clique sur Passer.";
      }
    }
  
    function renderMenteurGame() {
      if (!mState) return;
      const myNameEl = document.getElementById("menteur-my-name");
      const myScoreEl = document.getElementById("menteur-my-score");
      const msgEl = document.getElementById("menteur-message");
      if (myNameEl) myNameEl.textContent = mState.players[mMyIndex].name + " (Toi)";
      if (myScoreEl) myScoreEl.textContent = `${mState.players[mMyIndex].score} pts`;
      if (msgEl) msgEl.textContent = mState.message || "À toi de jouer !";
      renderMenteurOpponents();
      renderMenteurHand();
      renderMenteurCenter();
      renderMenteurStatus();
      renderMenteurRoundOverlay();
      updateMenteurAnnonceControls();
      scheduleMenteurBotIfNeeded();
    }
  
    function updateMenteurAnnonceControls() {
      const controls = document.getElementById("menteur-annonce-controls");
      if (!controls || !mState) return;
      const myTurn = mState.turn === mMyIndex && mState.phase === "playing";
      const show = myTurn && mSelectedCards.length > 0;
      controls.classList.toggle("hidden", !show);
      document.querySelectorAll(".ment-symbol-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.symbol === mSelectedSymbol);
      });
    }
  
    /* ==========================================
       LOGIQUE
    ========================================== */
    function nextPlayerIndex(state, fromIdx) {
      const n = state.players.length;
      return (fromIdx + 1 + n) % n;
    }
  
    function cardPoints(card) {
      if (!card) return 0;
      return card.symbol === "joker" ? 3 : 1;
    }
  
    function finishMenteurRound(state, winnerIdx) {
      state.players.forEach((p, i) => {
        if (i === winnerIdx) { p.roundScore = 0; return; }
        let pts = 0;
        p.hand.forEach((c) => { pts += cardPoints(c); });
        p.roundScore = pts;
        p.score += pts;
      });
      state.phase = "finished";
      state.winnerIdx = winnerIdx;
      state.message = `${state.players[winnerIdx].name} a vidé sa main !`;
    }
  
    function checkMenteurRoundEnd(state) {
      for (let i = 0; i < state.players.length; i++) {
        if (state.players[i].hand.length === 0) {
          finishMenteurRound(state, i);
          return true;
        }
      }
      return false;
    }
  
    function canAccuse(state, accuserIdx) {
      if (!state.canAccuse) return false;
      if (state.lastActorIdx === null) return false;
      if (state.lastActorIdx === accuserIdx) return false;
      return true;
    }
  
    function handleAccuse(state, accuserId) {
      const actor = state.players[state.lastActorIdx];
      const ann = state.annonce;
      const tas = state.tas;
  
      // Vérifie si TOUTES les cartes posées correspondent à l'annonce (ou sont des jokers)
      const allMatch = tas.every((c) => c.symbol === ann.symbol || c.symbol === "joker");
      const wasLie = !allMatch;
  
      let loserIdx;
      if (wasLie) loserIdx = state.lastActorIdx;
      else loserIdx = accuserId;
  
      // Le perdant ramasse tout le tas
      state.players[loserIdx].hand.push(...tas);
      state.tas = [];
      state.annonce = null;
      state.canAccuse = false;
      state.lastActorIdx = null;
      state.passStreak = 0;
  
      const accName = state.players[accuserId].name;
      const actorName = state.players[state.lastActorIdx || 0]?.name || "?";
  
      if (wasLie) {
        state.message = `🎯 ${accName} a démasqué ${actor.name} ! ${actor.name} ramasse ${tas.length} carte${tas.length > 1 ? "s" : ""}.`;
      } else {
        state.message = `❌ ${accName} s'est trompé ! ${accName} ramasse ${tas.length} carte${tas.length > 1 ? "s" : ""}.`;
      }
  
      // Tour suivant après l'accusation (le joueur suivant le poseur initial)
      state.turn = nextPlayerIndex(state, state.lastActorIdx ?? accuserId);
      // Si c'est au tour du joueur qui a ramassé, tant pis, il joue quand même
      return state;
    }
  
    function onMenteurAccuseClick() {
      if (!mState || mState.phase !== "playing") return;
      if (!canAccuse(mState, mMyIndex)) return;
      const newState = structuredClone(mState);
      handleAccuse(newState, mMyIndex);
      mState = newState;
      mSelectedCards = []; mSelectedSymbol = null;
      mSyncState();
      renderMenteurGame();
    }
  
    function onMenteurPassClick() {
      if (!mState || mState.phase !== "playing") return;
      if (mState.turn !== mMyIndex) return;
      const newState = structuredClone(mState);
      newState.passStreak = (newState.passStreak || 0) + 1;
      // Anti-boucle : si 3 joueurs passent d'affilée, on force le tour (déjà le cas, on avance juste)
      newState.canAccuse = false;
      newState.lastActorIdx = null;
      newState.turn = nextPlayerIndex(newState, newState.turn);
      newState.message = `${newState.players[mMyIndex].name} passe son tour`;
      mState = newState;
      mSelectedCards = []; mSelectedSymbol = null;
      mSyncState();
      renderMenteurGame();
    }
  
    function onMenteurValidateAnnonce() {
      if (!mState || mState.phase !== "playing") return;
      if (mState.turn !== mMyIndex) return;
      if (mSelectedCards.length === 0) { showToast("Sélectionne au moins 1 carte"); return; }
      if (!mSelectedSymbol) { showToast("Choisis un symbole à annoncer"); return; }
  
      const newState = structuredClone(mState);
      const me = newState.players[mMyIndex];
  
      // Récupère les cartes sélectionnées
      const cardsToPlay = mSelectedCards
        .slice()
        .sort((a, b) => a - b)
        .map((idx) => me.hand[idx])
        .filter(Boolean);
  
      // Retire les cartes de la main (en partant de la fin pour éviter les décalages)
      const sortedIdx = mSelectedCards.slice().sort((a, b) => b - a);
      sortedIdx.forEach((idx) => me.hand.splice(idx, 1));
  
      // Ajoute au tas
      newState.tas.push(...cardsToPlay);
      newState.annonce = { count: cardsToPlay.length, symbol: mSelectedSymbol };
      newState.lastActorIdx = mMyIndex;
      newState.canAccuse = true;
      newState.passStreak = 0;
  
      // Vérifier fin de manche (main vide)
      if (me.hand.length === 0) {
        checkMenteurRoundEnd(newState);
        mState = newState;
        mSelectedCards = []; mSelectedSymbol = null;
        mSyncState();
        renderMenteurGame();
        return;
      }
  
      // Tour suivant
      newState.turn = nextPlayerIndex(newState, mMyIndex);
      newState.message = `${me.name} annonce ${cardsToPlay.length} × ${SYMBOL_LABELS[mSelectedSymbol].label}`;
  
      mState = newState;
      mSelectedCards = []; mSelectedSymbol = null;
      mSyncState();
      renderMenteurGame();
    }
  
    /* ==========================================
       BOT INTELLIGENT
    ========================================== */
    function isBotTurn(state) {
      return state.phase === "playing" && state.players[state.turn].isBot;
    }
  
    function scheduleMenteurBotIfNeeded() {
      clearTimeout(mBotTimer);
      if (!mState || !isBotTurn(mState)) return;
      if (window.supabaseClient && mCurrentRoom && !mIsHost) return;
      mBotTimer = setTimeout(runMenteurBotStep, 1100);
    }
  
    // Bot : décide s'il accuse
    function botShouldAccuse(state, botIdx) {
      if (!canAccuse(state, botIdx)) return false;
      const ann = state.annonce;
      if (!ann) return false;
      const actor = state.players[state.lastActorIdx];
      const tas = state.tas;
  
      // Compte combien de cartes du symbole annoncé sont encore possibles (hors jokers)
      // On estime : si l'annonce est très improbable (beaucoup de cartes d'un symbole annoncées mais peu de cartes restantes), on accuse
      const totalOfSym = 6;
      const botHasOfSym = state.players[botIdx].hand.filter((c) => c.symbol === ann.symbol).length;
      const annoncesCount = ann.count;
      // Calcul simplifié de probabilité de mensonge
      // Si l'annonce dépasse 3 cartes d'un coup = suspect
      if (annoncesCount >= 3) return Math.random() < 0.7;
      // Si le bot a bcp de cartes du symbole annoncé, c'est suspect (l'autre en a moins)
      if (botHasOfSym >= 3) return Math.random() < 0.55;
      if (botHasOfSym === 2) return Math.random() < 0.35;
      // Sinon, accusation rare
      return Math.random() < 0.15;
    }
  
    function runMenteurBotStep() {
      if (!mState || !isBotTurn(mState)) return;
      const botIdx = mState.turn;
      const bot = mState.players[botIdx];
  
      // 1) Si le bot peut accuser (il est le joueur suivant le poseur), décide
      if (canAccuse(mState, botIdx) && botShouldAccuse(mState, botIdx)) {
        const newState = structuredClone(mState);
        handleAccuse(newState, botIdx);
        mState = newState;
        mSyncState();
        renderMenteurGame();
        return;
      }
  
      // 2) Sinon, le bot choisit 1-3 cartes à poser et un symbole à annoncer
      const hand = bot.hand;
      if (hand.length === 0) return;
  
      // Stratégie : le bot essaie de se débarrasser des cartes où il a beaucoup de doublons
      // Il compte par symbole
      const countBySym = {};
      hand.forEach((c) => { countBySym[c.symbol] = (countBySym[c.symbol] || 0) + 1; });
      // Trie les symboles par nombre décroissant
      const symbolsSorted = Object.entries(countBySym).sort((a, b) => b[1] - a[1]);
      const bestSym = symbolsSorted[0][0];
      const bestCount = symbolsSorted[0][1];
  
      // Choisit de poser entre 1 et min(3, bestCount) cartes du même symbole
      const cardsToPlay = [];
      let countToPlay = Math.min(3, bestCount);
      // Si le bot est en fin de main (≤ 3 cartes), il pose tout
      if (hand.length <= 3) countToPlay = hand.length;
  
      // Il annonce généralement la vérité mais parfois bluffe
      let announcedSymbol = bestSym;
      let actualCards = [];
  
      // Mode "bluff" si le bot a peu de cartes ou veut surprendre
      if (Math.random() < 0.25 && hand.length > 3) {
        // Il choisit 1-2 cartes au hasard et annonce un autre symbole
        const randomCount = Math.min(2, hand.length);
        for (let i = 0; i < randomCount; i++) {
          actualCards.push(hand[Math.floor(Math.random() * hand.length)]);
        }
        // Évite les doublons
        actualCards = actualCards.filter((c, idx, arr) => arr.findIndex((x) => x.id === c.id) === idx);
        // Annonce un symbole qui n'est PAS celui des cartes (pour vraiment bluffer)
        const otherSymbols = SYMBOLS.filter((s) => !actualCards.some((c) => c.symbol === s));
        if (otherSymbols.length) {
          announcedSymbol = otherSymbols[Math.floor(Math.random() * otherSymbols.length)];
        } else {
          announcedSymbol = bestSym;
        }
      } else {
        // Joue "vrai" : prend les cartes du symbole le plus fréquent
        actualCards = hand.filter((c) => c.symbol === bestSym).slice(0, countToPlay);
        announcedSymbol = bestSym;
      }
  
      if (actualCards.length === 0) {
        // Fallback : joue une carte au hasard
        actualCards = [hand[0]];
        announcedSymbol = hand[0].symbol;
      }
  
      // Retire les cartes de la main
      const indices = actualCards.map((c) => hand.findIndex((h) => h.id === c.id)).sort((a, b) => b - a);
      indices.forEach((i) => { if (i >= 0) hand.splice(i, 1); });
  
      // Ajoute au tas
      const newState = structuredClone(mState);
      // On applique sur le nouveau state (clone) pour ne pas désync
      const newBot = newState.players[botIdx];
      // Recalcule la main dans le clone : on retire les mêmes cartes
      const idsToRemove = actualCards.map((c) => c.id);
      newBot.hand = newBot.hand.filter((c) => !idsToRemove.includes(c.id));
  
      newState.tas.push(...actualCards);
      newState.annonce = { count: actualCards.length, symbol: announcedSymbol };
      newState.lastActorIdx = botIdx;
      newState.canAccuse = true;
      newState.passStreak = 0;
  
      if (newBot.hand.length === 0) {
        checkMenteurRoundEnd(newState);
        mState = newState;
        mSyncState();
        renderMenteurGame();
        return;
      }
  
      newState.turn = nextPlayerIndex(newState, botIdx);
      newState.message = `${bot.name} annonce ${actualCards.length} × ${SYMBOL_LABELS[announcedSymbol].label}`;
      mState = newState;
      mSyncState();
      renderMenteurGame();
    }
  
    /* ==========================================
       FIN DE MANCHE / PARTIE
    ========================================== */
    function renderMenteurRoundOverlay() {
      const overlay = document.getElementById("menteur-round-overlay");
      const title = document.getElementById("menteur-overlay-title");
      const content = document.getElementById("menteur-overlay-content");
      const btn = document.getElementById("btn-menteur-next-round");
      if (!overlay || !mState) return;
      if (mState.phase !== "finished") { overlay.classList.add("hidden"); return; }
      overlay.classList.remove("hidden");
      const winner = mState.players[mState.winnerIdx];
      const targetScore = 500;
      const isGameOver = mState.players.some((p) => p.score >= targetScore);
      if (isGameOver) {
        const sorted = [...mState.players].sort((a, b) => a.score - b.score);
        const champion = sorted[0];
        title.textContent = "Partie terminée ! 🏆";
        content.innerHTML = `
          <div class="round-overlay-content">
            ${mState.players.map((p) => `
              <div class="round-score-row ${p.name === champion.name ? "winner" : ""}">
                <div class="row-name">${escapeHtml(p.name)}${p.name === champion.name ? " 🏆" : ""}</div>
                <div class="row-total">${p.score} pts</div>
              </div>`).join("")}
          </div>
          <div class="round-summary">Vainqueur : <span class="winner-name">${escapeHtml(champion.name)}</span></div>`;
        btn.textContent = "Retour au lobby";
        btn.onclick = () => exitMenteurToLobby();
      } else {
        title.textContent = "Fin de la manche";
        content.innerHTML = `
          <div class="round-overlay-content">
            ${mState.players.map((p) => `
              <div class="round-score-row ${p.name === winner.name ? "winner" : ""}">
                <div>
                  <div class="row-name">${escapeHtml(p.name)}</div>
                  <div class="row-detail">+${p.roundScore} pts${p.name === winner.name ? " (a vidé !)" : ""}</div>
                </div>
                <div class="row-total">${p.score} pts</div>
              </div>`).join("")}
          </div>`;
        btn.textContent = "Manche suivante";
        btn.onclick = () => startMenteurNextRound();
      }
    }
  
    function startMenteurNextRound() {
      if (!mState) return;
      const playersRaw = mState.players.map((p) => ({ name: p.name, is_bot: p.isBot, is_host: p.isHost }));
      const prevScores = mState.players.map((p) => p.score);
      mState = createMenteurInitialState(playersRaw, prevScores);
      mSelectedCards = []; mSelectedSymbol = null;
      mSyncState();
      renderMenteurGame();
    }
  
    function exitMenteurToLobby() {
      clearTimeout(mBotTimer);
      if (mRoomChannel && window.supabaseClient) { window.supabaseClient.removeChannel(mRoomChannel); mRoomChannel = null; }
      document.getElementById("menteur-round-overlay").classList.add("hidden");
      document.getElementById("menteur-screen").classList.add("hidden");
      document.getElementById("menteur-lobby-screen").classList.remove("hidden");
      updateMenteurLobbyAvatar();
    }
  
    /* ==========================================
       MULTI
    ========================================== */
    function mGenCode() {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let s = "";
      for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
      return `MEN-${s}`;
    }
  
    window.openMenteurLobby = function () {
      document.getElementById("select-screen").classList.add("hidden");
      document.getElementById("menteur-lobby-screen").classList.remove("hidden");
      buildMenteurLobbyBackground();
      updateMenteurLobbyAvatar();
    };
  
    function buildMenteurLobbyBackground() {
      const container = document.getElementById("menteur-cards-bg");
      if (!container) return;
      container.innerHTML = "";
      for (let i = 0; i < 22; i++) {
        const card = document.createElement("div");
        card.className = "skyjo-bg-card";
        const sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        card.style.background = sym === "joker"
          ? "linear-gradient(135deg, #9f7aea 0%, #63b3ed 33%, #68d391 66%, #f6e05e 100%)"
          : sym === "lune" ? "#a0aec0"
          : sym === "soleil" ? "#d69e2e"
          : sym === "eclipse" ? "#2d3748"
          : "#9b2c2c";
        card.dataset.val = SYMBOL_LABELS[sym].icon;
        card.textContent = SYMBOL_LABELS[sym].icon;
        card.style.fontSize = "1.5rem";
        card.style.color = "#ffffff";
        card.style.setProperty("--rot", `${Math.random() * 84 - 42}deg`);
        card.style.setProperty("--scale", (0.7 + Math.random() * 0.55).toFixed(2));
        card.style.left = `${Math.random() * 92}%`;
        card.style.top = `${Math.random() * 90}%`;
        card.style.animationDuration = `${5.5 + Math.random() * 4.5}s`;
        card.style.animationDelay = `${Math.random() * 3.5}s`;
        container.appendChild(card);
      }
    }
  
    function updateMenteurLobbyAvatar() {
      const el = document.getElementById("menteur-lobby-avatar");
      if (el && window.renderAvatarSVG) el.innerHTML = window.renderAvatarSVG(window.playerAvatar || {});
    }
  
    async function menteurCreateRoom(visibility, maxPlayers, bots, roomName, type) {
      if (!window.supabaseClient) { showToast("Supabase non chargé"); return; }
      const hostName = window.playerPseudo || "Joueur";
      const code = mGenCode();
      const name = roomName || `Salon de ${hostName}`;
  
      const { data: room, error } = await window.supabaseClient
        .from("rooms")
        .insert([{
          name, code, host: hostName, type,
          is_private: visibility === "private",
          max_players: maxPlayers,
          status: "waiting",
          menteur_mode: "solo",
        }])
        .select().single();
      if (error) { showToast("Erreur : " + error.message); return; }
  
      const playersToInsert = [{
        room_id: room.id, name: hostName, is_bot: false, is_host: true,
        avatar: window.playerAvatar || {},
      }];
      const shuffled = [...BOT_NAMES].sort(() => Math.random() - 0.5);
      for (let i = 0; i < bots; i++) {
        playersToInsert.push({
          room_id: room.id, name: shuffled[i % shuffled.length], is_bot: true, is_host: false, avatar: {},
        });
      }
      const { error: pErr } = await window.supabaseClient.from("room_players").insert(playersToInsert);
      if (pErr) { showToast("Erreur joueurs : " + pErr.message); return; }
  
      mCurrentRoom = { ...room, game_kind: "menteur" };
      mIsHost = true;
      openMenteurWaitingRoom(mCurrentRoom);
    }
  
    async function menteurJoinRoom(room) {
      if (!window.supabaseClient) { showToast("Supabase non chargé"); return; }
      const pseudo = window.playerPseudo || "Joueur";
      const alreadyIn = (room.players || []).some((p) => !p.is_bot && p.name === pseudo);
      if (!alreadyIn) {
        const { error } = await window.supabaseClient.from("room_players").insert([{
          room_id: room.id, name: pseudo, is_bot: false, is_host: false,
          avatar: window.playerAvatar || {},
        }]);
        if (error) { showToast("Erreur : " + error.message); return; }
      }
      mCurrentRoom = { ...room, game_kind: "menteur" };
      mIsHost = false;
      openMenteurWaitingRoom(mCurrentRoom);
    }
  
    function openMenteurWaitingRoom(room) {
      const screen = document.getElementById("menteur-waiting-screen");
      const lobby = document.getElementById("menteur-lobby-screen");
      document.getElementById("menteur-waiting-room-name").textContent = room.name;
      document.getElementById("menteur-waiting-room-type").textContent = room.type;
      document.getElementById("menteur-waiting-room-code").textContent = room.code || "";
      document.getElementById("menteur-waiting-code-row").classList.toggle("hidden", !room.is_private);
      menteurRefreshWaitingPlayers();
      menteurUpdateWaitingControls();
      menteurSubscribeWaitingRoom(room);
      if (lobby) lobby.classList.add("hidden");
      if (screen) screen.classList.remove("hidden");
      menteurWatchRoomForGameStart(room);
    }
  
    async function menteurRefreshWaitingPlayers() {
      if (!mCurrentRoom || !window.supabaseClient) return;
      const { data, error } = await window.supabaseClient
        .from("room_players").select("*").eq("room_id", mCurrentRoom.id)
        .order("created_at", { ascending: true });
      if (!error && data) {
        mCurrentRoom.players = data.map((p) => ({
          name: p.name, is_bot: p.is_bot, is_host: p.is_host, avatar: p.avatar || {},
        }));
      }
      menteurRenderWaitingSlots();
    }
  
    function menteurSubscribeWaitingRoom(room) {
      if (mWaitingChannel && window.supabaseClient) window.supabaseClient.removeChannel(mWaitingChannel);
      if (!window.supabaseClient) return;
      mWaitingChannel = window.supabaseClient
        .channel(`menteur-room-players-${room.id}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "room_players", filter: `room_id=eq.${room.id}` },
          () => menteurRefreshWaitingPlayers())
        .subscribe();
    }
  
    function menteurRenderWaitingSlots() {
      const slots = document.getElementById("menteur-waiting-slots");
      if (!slots || !mCurrentRoom) return;
      slots.innerHTML = "";
      for (let i = 0; i < mCurrentRoom.max_players; i++) {
        const p = (mCurrentRoom.players || [])[i];
        if (!p) {
          const empty = document.createElement("div");
          empty.className = "slot-card empty";
          empty.textContent = "En attente d'un joueur...";
          slots.appendChild(empty);
          continue;
        }
        const card = document.createElement("div");
        card.className = "slot-card";
        const avatarSvg = window.renderAvatarSVG ? window.renderAvatarSVG(p.is_bot ? {} : (p.avatar || {})) : "";
        let roleLabel = p.is_bot ? "Bot" : "Joueur";
        let roleClass = p.is_bot ? "bot" : "";
        if (p.is_host) { roleLabel = "Hôte"; roleClass = "host"; }
        card.innerHTML = `
          <div class="slot-emoji">${p.is_bot ? "🤖" : "🧑"}</div>
          <div class="slot-buddy">${avatarSvg}</div>
          <div class="slot-name">${escapeHtml(p.name)}</div>
          <div class="slot-role ${roleClass}">${roleLabel}</div>
        `;
        slots.appendChild(card);
      }
    }
  
    function menteurUpdateWaitingControls() {
      const btn = document.getElementById("btn-menteur-launch-game");
      const note = document.getElementById("menteur-waiting-host-note");
      if (!btn || !note) return;
      if (mIsHost) { btn.classList.remove("hidden"); note.classList.add("hidden"); }
      else { btn.classList.add("hidden"); note.classList.remove("hidden"); }
    }
  
    window.startMenteurMultiGame = async function () {
      if (!mCurrentRoom || !window.supabaseClient) return;
      if (!mIsHost) { showToast("Seul l'hôte peut lancer !"); return; }
      const { data: playersData } = await window.supabaseClient
        .from("room_players").select("*").eq("room_id", mCurrentRoom.id)
        .order("created_at", { ascending: true });
      const playersRaw = (playersData || []).map((p) => ({ name: p.name, is_bot: p.is_bot, is_host: p.is_host }));
      const initialState = createMenteurInitialState(playersRaw, null);
      mMyIndex = initialState.players.findIndex((p) => p.name === (window.playerPseudo || ""));
      if (mMyIndex === -1) mMyIndex = 0;
      const { error } = await window.supabaseClient
        .from("rooms").update({ menteur_state: initialState, status: "playing" }).eq("id", mCurrentRoom.id);
      if (error) { showToast("Erreur lancement : " + error.message); return; }
      enterMenteurGameScreen(initialState);
    };
  
    function enterMenteurGameScreen(state) {
      mState = state;
      document.getElementById("menteur-waiting-screen").classList.add("hidden");
      document.getElementById("menteur-lobby-screen").classList.add("hidden");
      document.getElementById("menteur-screen").classList.remove("hidden");
      renderMenteurGame();
      menteurSubscribeGameRoom(mCurrentRoom.id);
    }
  
    function menteurSubscribeGameRoom(roomId) {
      if (mRoomChannel && window.supabaseClient) { window.supabaseClient.removeChannel(mRoomChannel); mRoomChannel = null; }
      if (!window.supabaseClient || !roomId) return;
      mRoomChannel = window.supabaseClient
        .channel("menteur-game-" + roomId)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
          (payload) => {
            const row = payload.new;
            if (row && row.menteur_state && row.status === "playing") {
              const state = structuredClone(row.menteur_state);
              const idx = state.players.findIndex((p) => p.name === (window.playerPseudo || ""));
              if (idx !== -1) mMyIndex = idx;
              const screen = document.getElementById("menteur-screen");
              if (screen.classList.contains("hidden")) enterMenteurGameScreen(state);
              else { mState = state; renderMenteurGame(); }
            }
          }).subscribe();
    }
  
    window.menteurWatchRoomForGameStart = function (room) {
      if (!window.supabaseClient || !room) return;
      if (mRoomChannel) window.supabaseClient.removeChannel(mRoomChannel);
      mRoomChannel = window.supabaseClient
        .channel("menteur-game-" + room.id)
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${room.id}` },
          (payload) => {
            const row = payload.new;
            if (row && row.menteur_state && row.status === "playing") {
              const state = structuredClone(row.menteur_state);
              const idx = state.players.findIndex((p) => p.name === (window.playerPseudo || ""));
              if (idx !== -1) mMyIndex = idx;
              if (mCurrentRoom) mCurrentRoom.id = room.id;
              enterMenteurGameScreen(state);
            }
          }).subscribe();
    };
  
    async function mSyncState() {
      if (!window.supabaseClient || !mCurrentRoom || !mState) return;
      if (!mIsHost && mState.turn !== mMyIndex) return;
      mState.updatedAt = Date.now();
      const { error } = await window.supabaseClient
        .from("rooms").update({ menteur_state: mState }).eq("id", mCurrentRoom.id);
      if (error) console.error("Erreur sync menteur_state:", error);
    }
  
    /* ==========================================
       POINT D'ENTRÉE TEST
    ========================================== */
    window.startMenteurTest = function () {
      const players = [
        { name: window.playerPseudo || "Toi", is_bot: false, is_host: true },
        { name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)], is_bot: true, is_host: false },
      ];
      mState = createMenteurInitialState(players, null);
      mMyIndex = 0;
      mCurrentRoom = null;
      document.getElementById("menteur-screen").classList.remove("hidden");
      renderMenteurGame();
    };
  
    /* ==========================================
       DOM READY
    ========================================== */
    document.addEventListener("DOMContentLoaded", () => {
      const btnLeave = document.getElementById("btn-leave-menteur");
      if (btnLeave) btnLeave.addEventListener("click", exitMenteurToLobby);
  
      const btnRules = document.getElementById("btn-menteur-rules");
      const rulesModal = document.getElementById("menteur-rules-modal");
      const btnCloseRules = document.getElementById("btn-close-menteur-rules");
      if (btnRules && rulesModal) btnRules.addEventListener("click", () => rulesModal.classList.remove("hidden"));
      if (btnCloseRules && rulesModal) btnCloseRules.addEventListener("click", () => rulesModal.classList.add("hidden"));
  
      const btnAccuse = document.getElementById("btn-menteur-accuse");
      if (btnAccuse) btnAccuse.addEventListener("click", onMenteurAccuseClick);
  
      const btnPass = document.getElementById("btn-menteur-pass");
      if (btnPass) btnPass.addEventListener("click", onMenteurPassClick);
  
      const btnCancelAnnonce = document.getElementById("btn-menteur-cancel-annonce");
      if (btnCancelAnnonce) btnCancelAnnonce.addEventListener("click", () => {
        mSelectedCards = []; mSelectedSymbol = null;
        renderMenteurHand(); updateMenteurAnnonceControls();
      });
  
      const btnValidateAnnonce = document.getElementById("btn-menteur-validate-annonce");
      if (btnValidateAnnonce) btnValidateAnnonce.addEventListener("click", onMenteurValidateAnnonce);
  
      document.querySelectorAll(".ment-symbol-btn").forEach((b) => {
        b.addEventListener("click", () => {
          mSelectedSymbol = b.dataset.symbol;
          updateMenteurAnnonceControls();
        });
      });
  
      const btnBack = document.getElementById("btn-back-menteur-lobby");
      if (btnBack) btnBack.addEventListener("click", () => {
        document.getElementById("menteur-lobby-screen").classList.add("hidden");
        document.getElementById("select-screen").classList.remove("hidden");
      });
  
      const btnLeaveRoom = document.getElementById("btn-leave-menteur-room");
      if (btnLeaveRoom) btnLeaveRoom.addEventListener("click", () => {
        if (mWaitingChannel && window.supabaseClient) {
          window.supabaseClient.removeChannel(mWaitingChannel);
          mWaitingChannel = null;
        }
        mCurrentRoom = null;
        document.getElementById("menteur-waiting-screen").classList.add("hidden");
        document.getElementById("menteur-lobby-screen").classList.remove("hidden");
        updateMenteurLobbyAvatar();
      });
  
      const btnCopy = document.getElementById("btn-menteur-copy-code");
      if (btnCopy) btnCopy.addEventListener("click", async () => {
        if (!mCurrentRoom) return;
        try { await navigator.clipboard.writeText(mCurrentRoom.code); showToast("Code copié !"); }
        catch { showToast(`Code : ${mCurrentRoom.code}`); }
      });
  
      const btnLaunch = document.getElementById("btn-menteur-launch-game");
      if (btnLaunch) btnLaunch.addEventListener("click", () => window.startMenteurMultiGame());
  
      document.querySelectorAll("[data-menteur-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.menteurAction;
          if (action === "create") { if (window.openMenteurCreateModal) window.openMenteurCreateModal(); }
          else if (action === "join") { if (window.openMenteurJoinModal) window.openMenteurJoinModal(); }
        });
      });
    });
  
    window.MenteurLobby = { createRoom: menteurCreateRoom, joinRoom: menteurJoinRoom };
    window.ZMenteur = { createMenteurInitialState };
  })();