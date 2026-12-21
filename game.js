/* ==========================================
   Z-SKYJO — Plateau 1v1 + Supabase + Animations
========================================== */
(function () {
    const SKYJO_DECK_COUNTS = {
      "-2": 5, "-1": 10, "0": 15,
      "1": 10, "2": 10, "3": 10, "4": 10,
      "5": 10, "6": 10, "7": 10, "8": 10,
      "9": 10, "10": 10, "11": 10, "12": 10,
    };
  
    const BOT_NAMES = ["Bot Moonlight", "Bot Moon", "Bot Sun", "Bot Hira", "Bot Luna"];
  
    function skyjoColor(val) {
      if (val < 0) return "#9f7aea";
      if (val === 0) return "#63b3ed";
      if (val <= 4) return "#68d391";
      if (val <= 8) return "#ecc94b";
      return "#f56565";
    }
  
    function buildDeck() {
      const deck = [];
      for (const [k, count] of Object.entries(SKYJO_DECK_COUNTS)) {
        const val = parseInt(k, 10);
        for (let i = 0; i < count; i++) deck.push({ val, color: skyjoColor(val) });
      }
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      return deck;
    }
  
    function makeCard(val) {
      return { val, color: skyjoColor(val), revealed: false, removed: false };
    }
  
    function countRevealed(player) {
      return player.cards.filter((c) => c.revealed && !c.removed).length;
    }
  
    function createInitialState(playersRaw, roundStarter = 0, prevScores = null) {
      const deck = buildDeck();
      const players = playersRaw.slice(0, 2).map((p, idx) => {
        const cards = [];
        for (let i = 0; i < 12; i++) cards.push(makeCard(deck.pop().val));
        return {
          name: p.name || (idx === 0 ? "Joueur 1" : "Adversaire"),
          isBot: !!p.is_bot || !!p.isBot,
          isHost: !!p.is_host || !!p.isHost,
          score: prevScores ? (prevScores[idx] || 0) : 0,
          roundScore: 0,
          doubled: false,
          revealedCount: 0,
          cards,
        };
      });
  
      while (players.length < 2) {
        const idx = players.length;
        const cards = [];
        for (let i = 0; i < 12; i++) cards.push(makeCard(deck.pop().val));
        players.push({
          name: idx === 1 ? BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)] : "Joueur",
          isBot: idx === 1,
          isHost: false,
          score: 0,
          roundScore: 0,
          doubled: false,
          revealedCount: 0,
          cards,
        });
      }
  
      const firstDiscard = deck.pop();
  
      return {
        phase: "reveal",
        turn: roundStarter,
        roundStarter,
        endingPlayer: null,
        hasDrawn: false,
        drawnFrom: null,
        mustRevealAfterDiscard: false,
        drawnCard: null,
        deck,
        discardTop: { val: firstDiscard.val, color: firstDiscard.color },
        players,
        message: "Choisis 2 cartes à retourner",
        updatedAt: Date.now(),
      };
    }
  
    function checkColumnsCleared(player) {
      const cards = player.cards;
      for (let col = 0; col < 4; col++) {
        const c0 = cards[col];
        const c1 = cards[col + 4];
        const c2 = cards[col + 8];
        if (!c0 || !c1 || !c2) continue;
        if (c0.removed && c1.removed && c2.removed) continue;
        if (c0.revealed && c1.revealed && c2.revealed &&
            c0.val === c1.val && c1.val === c2.val) {
          c0.removed = true;
          c1.removed = true;
          c2.removed = true;
        }
      }
    }
  
    function computeRoundScore(player) {
      return player.cards.reduce((sum, c) => c.removed ? sum : sum + c.val, 0);
    }
  
    function allRevealed(player) {
      return player.cards.every((c) => c.removed || c.revealed);
    }
  
    let gameChannel = null;
    let gameChannelRoomId = null;
    let currentRoomId = null;
    let gameState = null;
    let myIndex = 0;
    let botTimer = null;
    let coinsAwardedKey = null;
    let bannerTimer = null;
    let revealEndTimer = null;
  
    function isMyTurn() {
      return gameState && gameState.phase !== "finished" && gameState.phase !== "reveal_end" && gameState.turn === myIndex;
    }
  
    function showActionBanner(text) {
      if (!text) return;
      let banner = document.getElementById("game-action-banner");
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "game-action-banner";
        document.body.appendChild(banner);
      }
      banner.textContent = text;
      banner.classList.add("show");
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => banner.classList.remove("show"), 2200);
    }
  
    function drawCardFromDeck(newState) {
      if (!newState.deck || newState.deck.length === 0) {
        const fresh = buildDeck();
        newState.deck = fresh;
        newState.message = "Pioche recyclée !";
      }
      return newState.deck.pop();
    }
  
    function describeOpponentAction(prev, next, oppIdx) {
      if (!prev || !next || !prev.players || !next.players) return null;
      const pOpp = prev.players[oppIdx];
      const nOpp = next.players[oppIdx];
      if (!pOpp || !nOpp) return null;
      const prefix = nOpp.isBot ? "🤖" : "🧑";
  
      const prevRev = countRevealed(pOpp);
      const nextRev = countRevealed(nOpp);
      if (prevRev < nextRev && next.phase === "reveal") {
        return `${prefix} ${nOpp.name} a retourné une carte`;
      }
      if (prev.phase === "reveal" && next.phase !== "reveal") {
        return `Les 2 cartes sont retournées — c'est parti !`;
      }
  
      if (next.phase === "reveal_end" && prev.phase !== "reveal_end") {
        return `👀 Toutes les cartes sont révélées !`;
      }
      if (next.phase === "finished" && prev.phase !== "finished") {
        return `🏁 Manche terminée !`;
      }
  
      if (!prev.hasDrawn && next.hasDrawn && next.turn === oppIdx) {
        if (next.drawnFrom === "discard") return `${prefix} ${nOpp.name} a pris la défausse`;
        return `${prefix} ${nOpp.name} a pioché une carte`;
      }
  
      if (prev.hasDrawn && !next.hasDrawn && prev.turn === oppIdx) {
        let valueChanged = false;
        for (let i = 0; i < 12; i++) {
          if (pOpp.cards[i].val !== nOpp.cards[i].val) {
            valueChanged = true;
            break;
          }
        }
        if (valueChanged) return `${prefix} ${nOpp.name} a remplacé une carte`;
        if (prevRev < nextRev) return `${prefix} ${nOpp.name} a jeté puis retourné une carte`;
        return `${prefix} ${nOpp.name} a joué`;
      }
  
      return null;
    }
  
    async function pushState(newState) {
      const prev = gameState;
      gameState = newState;
      newState.updatedAt = Date.now();
      renderGame(prev);
      if (!window.supabaseClient || !currentRoomId) return;
  
      const { error } = await window.supabaseClient
        .from("rooms")
        .update({ game_state: newState })
        .eq("id", currentRoomId);
  
      if (error) console.error("Erreur sync game_state:", error);
      maybeAwardCoins();
    }
  
    function cardEl(card, options = {}) {
      const el = document.createElement("div");
      el.className = "skyjo-card";
  
      if (card.removed) {
        el.classList.add("card-removed");
      } else if (!card.revealed) {
        el.classList.add("card-back-face");
      } else {
        el.style.background = card.color || skyjoColor(card.val);
        el.textContent = card.val;
      }
  
      if (options.extraClasses) options.extraClasses.forEach((c) => el.classList.add(c));
  
      if (options.clickable) {
        el.classList.add("clickable");
        el.addEventListener("click", options.onClick);
      }
      return el;
    }
  
    function renderGrid(container, player, isMyGrid, prevPlayer) {
      container.innerHTML = "";
      const revCount = countRevealed(player);
      const lockedPhase = gameState.phase === "reveal_end" || gameState.phase === "finished";
  
      player.cards.forEach((card, idx) => {
        let clickable = false;
        let glow = false;
  
        if (isMyGrid && !card.removed && !lockedPhase) {
          if (gameState.phase === "reveal") {
            clickable = !card.revealed && revCount < 2;
            glow = clickable;
          } else if ((gameState.phase === "playing" || gameState.phase === "last_turn") && isMyTurn()) {
            if (gameState.mustRevealAfterDiscard) {
              clickable = !card.revealed;
              glow = clickable;
            } else if (gameState.hasDrawn) {
              clickable = true;
              glow = true;
            }
          }
        }
  
        const extraClasses = [];
        if (glow) extraClasses.push("playable-glow");
  
        const prevCard = prevPlayer && prevPlayer.cards ? prevPlayer.cards[idx] : null;
        if (prevCard) {
          if (!prevCard.removed && card.removed) extraClasses.push("anim-remove");
          else if (!prevCard.revealed && card.revealed) extraClasses.push("anim-reveal");
          else if (prevCard.revealed && card.revealed && prevCard.val !== card.val) extraClasses.push("anim-replace");
        }
  
        const el = cardEl(card, {
          clickable,
          extraClasses,
          onClick: () => onMyCardClick(idx),
        });
        container.appendChild(el);
      });
    }
  
    function getWrittenInstruction() {
      if (!gameState) return "Chargement de la partie...";
  
      if (gameState.phase === "reveal_end") {
        const remaining = Math.max(0, Math.ceil(((gameState.revealEndAt || 0) - Date.now()) / 1000));
        return `👀 Toutes les cartes sont révélées ! Décompte dans ${remaining}s...`;
      }
      if (gameState.phase === "finished") {
        return "Manche terminée ! Regarde les scores et clique sur « Manche suivante ».";
      }
  
      const me = gameState.players[myIndex];
      const oppIdx = myIndex === 0 ? 1 : 0;
      const opp = gameState.players[oppIdx];
  
      if (gameState.phase === "reveal") {
        const myRev = countRevealed(me);
        if (myRev < 2) return `👉 Clique sur ${2 - myRev} de tes cartes cachées pour les retourner.`;
        if (countRevealed(opp) < 2) return `⏳ En attente que ${opp.name} retourne ses 2 cartes...`;
      }
  
      if (gameState.phase === "playing" || gameState.phase === "last_turn") {
        if (!isMyTurn()) return `⏳ Au tour de ${opp.name}...`;
        if (gameState.mustRevealAfterDiscard) {
          return "👉 Tu as jeté la carte : clique sur une de tes cartes cachées (halo vert) pour la retourner.";
        }
        if (gameState.hasDrawn && gameState.drawnCard) {
          return `👉 Carte prise : ${gameState.drawnCard.val}. Clique sur une de tes cartes pour la remplacer, ou sur « Jeter » (en rouge).`;
        }
        return "👉 À toi : clique sur la Pioche (halo bleu) ou prends la carte de la Défausse.";
      }
      return "";
    }
  
    function renderGame(prevState = null) {
      const screen = document.getElementById("game-screen");
      if (!screen || !gameState) return;
  
      const msgEl = document.getElementById("game-message");
      const statusBar = document.getElementById("game-status-bar");
      const instructionsEl = document.getElementById("game-instructions");
      const oppZone = document.getElementById("game-opponent-zone");
      const myZone = document.getElementById("game-player-zone");
      const oppPill = document.getElementById("opponent-turn-pill");
      const myPill = document.getElementById("my-turn-pill");
      const centerZone = document.querySelector(".game-center-zone");
  
      const oppIdx = myIndex === 0 ? 1 : 0;
      const me = gameState.players[myIndex];
      const opp = gameState.players[oppIdx];
  
      const myTurnNow = gameState.phase !== "finished" && gameState.phase !== "reveal_end" && gameState.turn === myIndex;
  
      if (prevState) {
        const oppAction = describeOpponentAction(prevState, gameState, oppIdx);
        if (oppAction) showActionBanner(oppAction);
      }
  
      if (msgEl) {
        msgEl.textContent = myTurnNow && gameState.phase !== "reveal"
          ? "🎯 À TOI DE JOUER"
          : (gameState.message || "");
      }
  
      if (statusBar) {
        statusBar.classList.toggle("my-turn", myTurnNow && gameState.phase !== "reveal");
        statusBar.classList.toggle("opp-turn", !myTurnNow && gameState.phase !== "finished");
      }
  
      if (instructionsEl) instructionsEl.textContent = getWrittenInstruction();
  
      document.getElementById("opponent-name").textContent = opp.name + (opp.isBot ? " 🤖" : "");
      document.getElementById("opponent-score").textContent = `${opp.score} pts`;
      document.getElementById("my-game-name").textContent = me.name + " (Toi)";
      document.getElementById("my-game-score").textContent = `${me.score} pts`;
  
      if (oppPill) oppPill.classList.toggle("hidden", !(gameState.turn === oppIdx && gameState.phase !== "finished" && gameState.phase !== "reveal_end"));
      if (myPill) myPill.classList.toggle("hidden", !(gameState.turn === myIndex && gameState.phase !== "finished" && gameState.phase !== "reveal_end"));
  
      oppZone.classList.toggle("active-turn", gameState.turn === oppIdx && gameState.phase !== "finished" && gameState.phase !== "reveal_end");
      myZone.classList.toggle("active-turn", gameState.turn === myIndex && gameState.phase !== "finished" && gameState.phase !== "reveal_end");
  
      const prevOpp = prevState ? prevState.players[oppIdx] : null;
      const prevMe = prevState ? prevState.players[myIndex] : null;
  
      renderGrid(document.getElementById("opponent-grid"), opp, false, prevOpp);
      renderGrid(document.getElementById("my-grid"), me, true, prevMe);
  
      const lockPiles = gameState.phase === "reveal_end" || gameState.phase === "finished";
  
      // Pioche
      const deckEl = document.getElementById("game-deck");
      deckEl.className = "skyjo-card deck-card card-back-face";
      const canDraw = !lockPiles && isMyTurn() && !gameState.hasDrawn && !gameState.mustRevealAfterDiscard &&
        (gameState.phase === "playing" || gameState.phase === "last_turn");
      if (!canDraw) deckEl.classList.add("disabled");
      if (canDraw) deckEl.classList.add("playable-pulse");
      deckEl.onclick = () => { if (canDraw) onDrawDeck(); };
  
      // Défausse
      const discardEl = document.getElementById("game-discard");
      discardEl.innerHTML = "";
      discardEl.className = "skyjo-card discard-card";
      if (gameState.discardTop) {
        discardEl.style.background = gameState.discardTop.color;
        discardEl.textContent = gameState.discardTop.val;
        const canTakeDiscard = !lockPiles && isMyTurn() && !gameState.hasDrawn && !gameState.mustRevealAfterDiscard &&
          (gameState.phase === "playing" || gameState.phase === "last_turn");
        discardEl.classList.toggle("clickable", canTakeDiscard);
        if (canTakeDiscard) discardEl.classList.add("playable-pulse");
        discardEl.onclick = () => { if (canTakeDiscard) onTakeDiscard(); };
      } else {
        discardEl.classList.add("empty-pile");
        discardEl.onclick = null;
      }
  
      if (centerZone) {
        centerZone.classList.toggle("my-action", !lockPiles && isMyTurn() && !gameState.hasDrawn &&
          (gameState.phase === "playing" || gameState.phase === "last_turn"));
      }
  
      // Carte piochée au centre + bouton Jeter
      const drawnEl = document.getElementById("game-drawn-card");
      const drawnZone = document.querySelector(".center-drawn-zone");
      const btnDiscardDrawn = document.getElementById("btn-discard-drawn");
      const hasDrawnCard = !lockPiles && !!(gameState.hasDrawn && gameState.drawnCard);
  
      if (hasDrawnCard) {
        drawnEl.classList.remove("hidden");
        drawnEl.style.background = gameState.drawnCard.color;
        drawnEl.textContent = gameState.drawnCard.val;
      } else {
        drawnEl.classList.add("hidden");
      }
      if (drawnZone) drawnZone.classList.toggle("hidden", !hasDrawnCard);
  
      const canDiscardDrawn = !lockPiles && isMyTurn() && gameState.hasDrawn && gameState.drawnFrom === "deck" &&
        gameState.drawnCard && !gameState.mustRevealAfterDiscard;
  
      if (canDiscardDrawn) {
        btnDiscardDrawn.classList.remove("hidden");
        btnDiscardDrawn.classList.add("pulse-btn");
      } else {
        btnDiscardDrawn.classList.add("hidden");
        btnDiscardDrawn.classList.remove("pulse-btn");
      }
  
      renderRoundOverlay();
      handleRevealEndTimer();
      scheduleBotIfNeeded();
      maybeAwardCoins();
    }
  
    function handleRevealEndTimer() {
      clearTimeout(revealEndTimer);
      if (!gameState || gameState.phase !== "reveal_end") return;
  
      const myName = window.playerPseudo || "";
      const isPilot = gameState.players[0].name === myName;
  
      const remaining = Math.max(0, (gameState.revealEndAt || 0) - Date.now());
  
      revealEndTimer = setTimeout(() => {
        if (!gameState || gameState.phase !== "reveal_end") return;
        if (!isPilot) return;
        const newState = structuredClone(gameState);
        finalizeRound(newState);
        pushState(newState);
      }, remaining + 80);
    }
  
    function finalizeRound(newState) {
      newState.players.forEach((p) => {
        checkColumnsCleared(p);
        p.roundScore = computeRoundScore(p);
        p.doubled = false;
      });
  
      const endingPlayer = newState.players[newState.endingPlayer];
      const otherPlayer = newState.players[newState.endingPlayer === 0 ? 1 : 0];
  
      if (endingPlayer.roundScore >= otherPlayer.roundScore) {
        endingPlayer.roundScore *= 2;
        endingPlayer.doubled = true;
      }
  
      newState.players.forEach((p) => { p.score += p.roundScore; });
      newState.phase = "finished";
      newState.message = "Manche terminée !";
      return newState;
    }
  
    function renderRoundOverlay() {
      const overlay = document.getElementById("game-round-overlay");
      const title = document.getElementById("round-overlay-title");
      const content = document.getElementById("round-overlay-content");
      const btn = document.getElementById("btn-next-round");
      if (!overlay || !gameState) return;
  
      if (gameState.phase === "reveal_end") {
        overlay.classList.add("hidden");
        return;
      }
  
      if (gameState.phase === "finished") {
        overlay.classList.remove("hidden");
        const sorted = [...gameState.players].sort((a, b) => a.score - b.score);
        const winner = sorted[0];
        const isGameOver = gameState.players.some((p) => p.score >= 100);
  
        if (isGameOver) {
          title.textContent = "Partie terminée ! 🏆";
          content.innerHTML = `
            <div class="round-overlay-content">
              ${gameState.players.map((p) => `
                <div class="round-score-row ${p.name === winner.name ? "winner" : ""}">
                  <div class="row-name">${escapeHtml(p.name)}${p.name === winner.name ? " 🏆" : ""}</div>
                  <div class="row-total">${p.score} pts</div>
                </div>
              `).join("")}
            </div>
            <div class="round-summary">
              Vainqueur : <span class="winner-name">${escapeHtml(winner.name)}</span><br>
              Gain : +15 🪙 (vainqueur) / +5 🪙 (participant)
            </div>
          `;
          btn.textContent = "Retour au lobby";
          btn.onclick = () => exitGameToLobby();
        } else {
          title.textContent = "Fin de la manche";
          content.innerHTML = `
            <div class="round-overlay-content">
              ${gameState.players.map((p) => `
                <div class="round-score-row ${p.doubled ? "winner" : ""}">
                  <div>
                    <div class="row-name">${escapeHtml(p.name)}</div>
                    <div class="row-detail">+${p.roundScore} pts${p.doubled ? " (doublé ⚠️)" : ""}</div>
                  </div>
                  <div class="row-total">${p.score} pts</div>
                </div>
              `).join("")}
            </div>
          `;
          const nextStarter = gameState.roundStarter === 0 ? 1 : 0;
          btn.textContent = "Manche suivante";
          btn.onclick = () => startNextRound(nextStarter);
        }
      } else {
        overlay.classList.add("hidden");
      }
    }
  
    function endTurnAndCheckRound(newState, actorIdx) {
      const actor = newState.players[actorIdx];
      checkColumnsCleared(actor);
  
      if (allRevealed(actor)) {
        if (newState.endingPlayer === null) {
          newState.endingPlayer = actorIdx;
          newState.phase = "last_turn";
          newState.message = `${actor.name} a retourné toutes ses cartes ! Dernier tour pour l'autre joueur.`;
        }
      }
  
      const otherIdx = actorIdx === 0 ? 1 : 0;
  
      if (newState.endingPlayer !== null && actorIdx !== newState.endingPlayer) {
        // Révéler toutes les cartes cachées de tout le monde
        newState.players.forEach((p) => {
          p.cards.forEach((c) => { if (!c.removed) c.revealed = true; });
          checkColumnsCleared(p);
          p.revealedCount = countRevealed(p);
        });
  
        // Phase reveal_end : 5 secondes d'observation avant le décompte
        newState.phase = "reveal_end";
        newState.revealEndAt = Date.now() + 5000;
        newState.message = "Toutes les cartes sont révélées !";
        return newState;
      }
  
      const other = newState.players[otherIdx];
      newState.turn = otherIdx;
      newState.hasDrawn = false;
      newState.drawnFrom = null;
      newState.mustRevealAfterDiscard = false;
      newState.drawnCard = null;
      newState.message = `Au tour de ${other.name}`;
      return newState;
    }
  
    function onDrawDeck() {
      if (!isMyTurn() || gameState.hasDrawn || gameState.mustRevealAfterDiscard) return;
      const newState = structuredClone(gameState);
      const card = drawCardFromDeck(newState);
      if (!card) return;
      newState.drawnCard = { val: card.val, color: card.color };
      newState.drawnFrom = "deck";
      newState.hasDrawn = true;
      newState.message = "Remplace une de tes cartes, ou clique sur « Jeter ».";
      pushState(newState);
    }
  
    function onTakeDiscard() {
      if (!isMyTurn() || gameState.hasDrawn || gameState.mustRevealAfterDiscard || !gameState.discardTop) return;
      const newState = structuredClone(gameState);
      newState.drawnCard = { ...newState.discardTop };
      newState.drawnFrom = "discard";
      newState.discardTop = null;
      newState.hasDrawn = true;
      newState.message = "Remplace obligatoirement une de tes cartes avec celle-ci.";
      pushState(newState);
    }
  
    function onDiscardDrawnClick() {
      if (!isMyTurn() || !gameState.hasDrawn || gameState.drawnFrom !== "deck" || !gameState.drawnCard) return;
      const newState = structuredClone(gameState);
      newState.discardTop = { ...newState.drawnCard };
      newState.drawnCard = null;
      newState.hasDrawn = false;
      newState.drawnFrom = null;
      newState.mustRevealAfterDiscard = true;
      newState.message = "Carte jetée : choisis une carte cachée à retourner.";
      pushState(newState);
    }
  
    function onMyCardClick(cardIndex) {
      if (!gameState) return;
  
      if (gameState.phase === "reveal") {
        const newState = structuredClone(gameState);
        const me = newState.players[myIndex];
        const card = me.cards[cardIndex];
        if (!card || card.revealed || card.removed || countRevealed(me) >= 2) return;
  
        card.revealed = true;
        me.revealedCount = countRevealed(me);
  
        if (newState.players.every((p) => countRevealed(p) >= 2)) {
          newState.phase = "playing";
          newState.message = `Au tour de ${newState.players[newState.turn].name}`;
        } else {
          newState.message = `Choisis encore ${2 - me.revealedCount} carte(s)`;
        }
        pushState(newState);
        return;
      }
  
      if ((gameState.phase === "playing" || gameState.phase === "last_turn") && isMyTurn() && gameState.mustRevealAfterDiscard) {
        const newState = structuredClone(gameState);
        const me = newState.players[myIndex];
        const card = me.cards[cardIndex];
        if (!card || card.revealed || card.removed) return;
  
        card.revealed = true;
        me.revealedCount = countRevealed(me);
        newState.mustRevealAfterDiscard = false;
  
        endTurnAndCheckRound(newState, myIndex);
        pushState(newState);
        return;
      }
  
      if ((gameState.phase === "playing" || gameState.phase === "last_turn") && isMyTurn() && gameState.hasDrawn && gameState.drawnCard) {
        const newState = structuredClone(gameState);
        const me = newState.players[myIndex];
        const oldCard = me.cards[cardIndex];
        if (!oldCard || oldCard.removed) return;
  
        const oldVal = oldCard.val;
        oldCard.val = newState.drawnCard.val;
        oldCard.color = newState.drawnCard.color;
        oldCard.revealed = true;
        me.revealedCount = countRevealed(me);
  
        newState.discardTop = { val: oldVal, color: skyjoColor(oldVal) };
        newState.hasDrawn = false;
        newState.drawnFrom = null;
        newState.drawnCard = null;
  
        endTurnAndCheckRound(newState, myIndex);
        pushState(newState);
      }
    }
  
    function findWorstCardIndex(player) {
      let worstIdx = -1;
      let worstVal = -Infinity;
      player.cards.forEach((c, i) => {
        if (!c.removed && c.revealed && c.val > worstVal) {
          worstVal = c.val;
          worstIdx = i;
        }
      });
      if (worstIdx === -1) {
        player.cards.forEach((c, i) => {
          if (!c.removed && c.val > worstVal) {
            worstVal = c.val;
            worstIdx = i;
          }
        });
      }
      return worstIdx;
    }
  
    function findSmallestHiddenIndex(player) {
      const hidden = player.cards
        .map((c, i) => ({ c, i }))
        .filter((x) => !x.c.revealed && !x.c.removed)
        .sort((a, z) => a.c.val - z.c.val);
      return hidden.length ? hidden[0].i : -1;
    }
  
    function runBotStep() {
      if (!gameState) return;
      const botIdx = gameState.players.findIndex((p) => p.isBot);
      if (botIdx === -1) return;
  
      const myName = window.playerPseudo || "";
      const pilot = gameState.players.find((p) => !p.isBot && (p.isHost || p.name === myName));
      if (!pilot || pilot.name !== myName) return;
  
      const bot = gameState.players[botIdx];
  
      if (gameState.phase === "reveal" && countRevealed(bot) < 2) {
        const newState = structuredClone(gameState);
        const b = newState.players[botIdx];
        const unrevealed = b.cards
          .map((c, i) => ({ c, i }))
          .filter((x) => !x.c.revealed && !x.c.removed)
          .sort((a, z) => a.c.val - z.c.val);
  
        for (let k = 0; k < 2 - countRevealed(b) && unrevealed.length > 0; k++) {
          const chosen = unrevealed.shift();
          b.cards[chosen.i].revealed = true;
        }
        b.revealedCount = countRevealed(b);
  
        if (newState.players.every((p) => countRevealed(p) >= 2)) {
          newState.phase = "playing";
          newState.message = `Au tour de ${newState.players[newState.turn].name}`;
        }
        pushState(newState);
        return;
      }
  
      if ((gameState.phase === "playing" || gameState.phase === "last_turn") && gameState.turn === botIdx) {
        const newState = structuredClone(gameState);
        const b = newState.players[botIdx];
        const worstIdx = findWorstCardIndex(b);
        const worstCard = worstIdx >= 0 ? b.cards[worstIdx] : null;
  
        if (!newState.hasDrawn) {
          if (newState.discardTop && worstCard && newState.discardTop.val < worstCard.val) {
            newState.drawnCard = { ...newState.discardTop };
            newState.drawnFrom = "discard";
            newState.discardTop = null;
            newState.hasDrawn = true;
            pushState(newState);
            return;
          } else {
            const card = drawCardFromDeck(newState);
            if (!card) return;
            newState.drawnCard = { val: card.val, color: card.color };
            newState.drawnFrom = "deck";
            newState.hasDrawn = true;
            pushState(newState);
            return;
          }
        } else if (newState.hasDrawn && newState.drawnCard) {
          if (worstCard && newState.drawnCard.val < worstCard.val) {
            const oldVal = worstCard.val;
            worstCard.val = newState.drawnCard.val;
            worstCard.color = newState.drawnCard.color;
            worstCard.revealed = true;
            newState.discardTop = { val: oldVal, color: skyjoColor(oldVal) };
            b.revealedCount = countRevealed(b);
  
            newState.hasDrawn = false;
            newState.drawnFrom = null;
            newState.drawnCard = null;
            endTurnAndCheckRound(newState, botIdx);
            pushState(newState);
            return;
          } else {
            newState.discardTop = { ...newState.drawnCard };
            newState.hasDrawn = false;
            newState.drawnFrom = null;
            newState.drawnCard = null;
  
            const smallestHidden = findSmallestHiddenIndex(b);
            if (smallestHidden >= 0) b.cards[smallestHidden].revealed = true;
            b.revealedCount = countRevealed(b);
  
            endTurnAndCheckRound(newState, botIdx);
            pushState(newState);
            return;
          }
        }
      }
    }
  
    function scheduleBotIfNeeded() {
      clearTimeout(botTimer);
      if (!gameState) return;
      if (gameState.phase === "reveal_end" || gameState.phase === "finished") return;
  
      const bot = gameState.players.find((p) => p.isBot);
      if (!bot) return;
  
      const needReveal = gameState.phase === "reveal" && countRevealed(bot) < 2;
      const botTurn = (gameState.phase === "playing" || gameState.phase === "last_turn") &&
        gameState.turn === gameState.players.indexOf(bot);
  
      if (needReveal || botTurn) {
        botTimer = setTimeout(() => runBotStep(), 850);
      }
    }
  
    function startNextRound(nextStarter) {
      if (!gameState) return;
      const prevScores = gameState.players.map((p) => p.score);
      const playersRaw = gameState.players.map((p) => ({
        name: p.name,
        is_bot: p.isBot,
        is_host: p.isHost,
      }));
      const newState = createInitialState(playersRaw, nextStarter, prevScores);
      newState.message = "Nouvelle manche : choisis 2 cartes à retourner";
      pushState(newState);
    }
  
    async function maybeAwardCoins() {
      if (!gameState || gameState.phase !== "finished") return;
      const isGameOver = gameState.players.some((p) => p.score >= 100);
      if (!isGameOver) return;
      if (!window.currentUser || !window.supabaseClient || !currentRoomId) return;
  
      const key = `${currentRoomId}-${gameState.roundStarter}-${gameState.players.map(p=>p.score).join("-")}`;
      if (coinsAwardedKey === key) return;
      coinsAwardedKey = key;
  
      const sorted = [...gameState.players].sort((a, b) => a.score - b.score);
      const winnerName = sorted[0].name;
      const myName = window.playerPseudo || "";
      const gained = winnerName === myName ? 15 : 5;
  
      window.playerCoins = (window.playerCoins ?? 50) + gained;
  
      await window.supabaseClient
        .from("profiles")
        .update({ coins: window.playerCoins })
        .eq("id", window.currentUser.id);
  
      window.showToast(`+${gained} 🪙 gagnés !`);
    }
  
    window.startSkyjoGame = async function (room) {
      if (!room || !window.supabaseClient) return;
      currentRoomId = room.id;
      coinsAwardedKey = null;
  
      const { data: playersData } = await window.supabaseClient
        .from("room_players")
        .select("*")
        .eq("room_id", room.id)
        .order("created_at", { ascending: true });
  
      const playersRaw = (playersData || []).map((p) => ({
        name: p.name,
        is_bot: p.is_bot,
        is_host: p.is_host,
      }));
  
      const initialState = createInitialState(playersRaw, 0, null);
      myIndex = initialState.players[0].name === (window.playerPseudo || "") ? 0 : 1;
  
      const { error } = await window.supabaseClient
        .from("rooms")
        .update({ game_state: initialState, status: "playing" })
        .eq("id", room.id);
  
      if (error) {
        console.error("Erreur lancement partie:", error);
        window.showToast("Erreur lancement : " + error.message);
        return;
      }
  
      enterGameScreen(initialState);
    };
  
    function enterGameScreen(state) {
      gameState = state;
      document.getElementById("waiting-room-screen").classList.add("hidden");
      document.getElementById("skyjo-lobby-screen").classList.add("hidden");
      document.getElementById("game-screen").classList.remove("hidden");
      renderGame(null);
      subscribeToGameRoom(currentRoomId);
    }
  
    function subscribeToGameRoom(roomId) {
      if (!window.supabaseClient || !roomId) return;
      if (gameChannel && gameChannelRoomId === roomId) return;
      if (gameChannel && window.supabaseClient) {
        window.supabaseClient.removeChannel(gameChannel);
        gameChannel = null;
      }
  
      gameChannelRoomId = roomId;
      gameChannel = window.supabaseClient
        .channel("skyjo-game-" + roomId)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
          (payload) => {
            const row = payload.new;
            if (row && row.game_state && row.status === "playing") {
              const screen = document.getElementById("game-screen");
              if (screen.classList.contains("hidden")) {
                myIndex = row.game_state.players[0].name === (window.playerPseudo || "") ? 0 : 1;
                enterGameScreen(structuredClone(row.game_state));
              } else {
                const prev = gameState;
                gameState = structuredClone(row.game_state);
                renderGame(prev);
                maybeAwardCoins();
              }
            }
          }
        )
        .subscribe();
    }
  
    function exitGameToLobby() {
      if (gameChannel && window.supabaseClient) {
        window.supabaseClient.removeChannel(gameChannel);
        gameChannel = null;
        gameChannelRoomId = null;
      }
      clearTimeout(revealEndTimer);
      document.getElementById("game-round-overlay").classList.add("hidden");
      document.getElementById("game-screen").classList.add("hidden");
      document.getElementById("skyjo-lobby-screen").classList.remove("hidden");
    }
  
    document.addEventListener("DOMContentLoaded", () => {
      const btnDiscardDrawn = document.getElementById("btn-discard-drawn");
      if (btnDiscardDrawn) btnDiscardDrawn.addEventListener("click", onDiscardDrawnClick);
  
      const btnLeaveGame = document.getElementById("btn-leave-game");
      if (btnLeaveGame) btnLeaveGame.addEventListener("click", exitGameToLobby);
  
      const btnRules = document.getElementById("btn-game-rules");
      const rulesModal = document.getElementById("game-rules-modal");
      const btnCloseRules = document.getElementById("btn-close-rules");
      if (btnRules && rulesModal) {
        btnRules.addEventListener("click", () => rulesModal.classList.remove("hidden"));
      }
      if (btnCloseRules && rulesModal) {
        btnCloseRules.addEventListener("click", () => rulesModal.classList.add("hidden"));
      }
    });
  
    window.watchRoomForGameStart = function (room) {
      currentRoomId = room.id;
      subscribeToGameRoom(room.id);
    };
  })();