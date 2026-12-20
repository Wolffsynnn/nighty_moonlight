/* ==========================================
   Z-SKYJO — Plateau de jeu 1v1 + Supabase
========================================== */
(function () {
    const SKYJO_DECK_COUNTS = {
      "-2": 5, "-1": 10, "0": 15,
      "1": 10, "2": 10, "3": 10, "4": 10,
      "5": 10, "6": 10, "7": 10, "8": 10,
      "9": 10, "10": 10, "11": 10, "12": 10,
    };
  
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
        for (let i = 0; i < count; i++) {
          deck.push({ val, color: skyjoColor(val) });
        }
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
  
    function createInitialState(playersRaw, roundStarter = 0, prevScores = null) {
      const deck = buildDeck();
      const players = playersRaw.slice(0, 2).map((p, idx) => {
        const cards = [];
        for (let i = 0; i < 12; i++) {
          const c = deck.pop();
          cards.push(makeCard(c.val));
        }
        return {
          name: p.name || (idx === 0 ? "Joueur 1" : "Adversaire"),
          isBot: !!p.is_bot || !!p.isBot,
          isHost: !!p.is_host || !!p.isHost,
          score: prevScores ? (prevScores[idx] || 0) : 0,
          roundScore: 0,
          revealedCount: 0,
          cards,
        };
      });
  
      while (players.length < 2) {
        const idx = players.length;
        const cards = [];
        for (let i = 0; i < 12; i++) cards.push(makeCard(deck.pop().val));
        players.push({
          name: idx === 1 ? "Bot Skyjo" : "Joueur",
          isBot: idx === 1,
          isHost: false,
          score: 0,
          roundScore: 0,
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
    let currentRoomId = null;
    let gameState = null;
    let myIndex = 0;
    let botTimer = null;
    let roundOverlayVisible = false;
  
    function isMyTurn() {
      return gameState && gameState.phase !== "finished" && gameState.turn === myIndex;
    }
  
    async function pushState(newState) {
      gameState = newState;
      newState.updatedAt = Date.now();
      renderGame();
      if (!window.supabaseClient || !currentRoomId) return;
  
      const { error } = await window.supabaseClient
        .from("rooms")
        .update({ game_state: newState })
        .eq("id", currentRoomId);
  
      if (error) console.error("Erreur sync game_state:", error);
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
  
      if (options.clickable) {
        el.classList.add("clickable");
        el.addEventListener("click", options.onClick);
      }
      return el;
    }
  
    function renderGrid(container, player, isMyGrid) {
      container.innerHTML = "";
      player.cards.forEach((card, idx) => {
        const clickable =
          isMyGrid &&
          ((gameState.phase === "reveal" && !card.revealed && !card.removed && player.revealedCount < 2) ||
           ((gameState.phase === "playing" || gameState.phase === "last_turn") &&
            isMyTurn() && gameState.hasDrawn && !card.removed));
  
        const el = cardEl(card, {
          clickable,
          onClick: () => onMyCardClick(idx),
        });
        container.appendChild(el);
      });
    }
  
    function renderGame() {
      const screen = document.getElementById("game-screen");
      if (!screen || !gameState) return;
  
      const msgEl = document.getElementById("game-message");
      const oppZone = document.getElementById("game-opponent-zone");
      const myZone = document.getElementById("game-player-zone");
  
      const oppIdx = myIndex === 0 ? 1 : 0;
      const me = gameState.players[myIndex];
      const opp = gameState.players[oppIdx];
  
      if (msgEl) msgEl.textContent = gameState.message || "";
  
      document.getElementById("opponent-name").textContent = opp.name + (opp.isBot ? " 🤖" : "");
      document.getElementById("opponent-score").textContent = `${opp.score} pts`;
      document.getElementById("my-game-name").textContent = me.name + " (Toi)";
      document.getElementById("my-game-score").textContent = `${me.score} pts`;
  
      oppZone.classList.toggle("active-turn", gameState.turn === oppIdx && gameState.phase !== "finished");
      myZone.classList.toggle("active-turn", gameState.turn === myIndex && gameState.phase !== "finished");
  
      renderGrid(document.getElementById("opponent-grid"), opp, false);
      renderGrid(document.getElementById("my-grid"), me, true);
  
      // Pioche
      const deckEl = document.getElementById("game-deck");
      deckEl.className = "skyjo-card deck-card card-back-face";
      const canDraw = isMyTurn() && !gameState.hasDrawn && (gameState.phase === "playing" || gameState.phase === "last_turn");
      if (!canDraw) deckEl.classList.add("disabled");
      deckEl.onclick = () => {
        if (!canDraw) return;
        onDrawDeck();
      };
  
      // Défausse
      const discardEl = document.getElementById("game-discard");
      discardEl.innerHTML = "";
      discardEl.className = "skyjo-card discard-card";
      if (gameState.discardTop) {
        discardEl.style.background = gameState.discardTop.color;
        discardEl.textContent = gameState.discardTop.val;
        const canTakeDiscard = isMyTurn() && !gameState.hasDrawn && (gameState.phase === "playing" || gameState.phase === "last_turn");
        discardEl.classList.toggle("clickable", canTakeDiscard);
        discardEl.onclick = () => {
          if (!canTakeDiscard) return;
          onTakeDiscard();
        };
      } else {
        discardEl.classList.add("empty-pile");
        discardEl.onclick = null;
      }
  
      // Carte piochée au centre
      const drawnEl = document.getElementById("game-drawn-card");
      const btnDiscardDrawn = document.getElementById("btn-discard-drawn");
      if (gameState.hasDrawn && gameState.drawnCard) {
        drawnEl.classList.remove("hidden");
        drawnEl.style.background = gameState.drawnCard.color;
        drawnEl.textContent = gameState.drawnCard.val;
        btnDiscardDrawn.classList.remove("hidden");
        btnDiscardDrawn.disabled = false;
      } else {
        drawnEl.classList.add("hidden");
        btnDiscardDrawn.classList.add("hidden");
      }
  
      renderRoundOverlay();
  
      // Bot auto
      scheduleBotIfNeeded();
    }
  
    function renderRoundOverlay() {
      const overlay = document.getElementById("game-round-overlay");
      const title = document.getElementById("round-overlay-title");
      const content = document.getElementById("round-overlay-content");
      const btn = document.getElementById("btn-next-round");
      if (!overlay || !gameState) return;
  
      if (gameState.phase === "finished") {
        overlay.classList.remove("hidden");
        const sorted = [...gameState.players].sort((a, b) => a.score - b.score);
        const winner = sorted[0];
        const isGameOver = gameState.players.some((p) => p.score >= 100);
  
        if (isGameOver) {
          title.textContent = "Partie terminée ! 🏆";
          content.innerHTML = `
            <div>${gameState.players.map((p) => `<div>${p.name} : <b>${p.score} pts</b></div>`).join("")}</div>
            <div style="margin-top:8px">Vainqueur : <b>${winner.name}</b> (+10 🪙)</div>
            <div>Autres joueurs : +5 🪙</div>
          `;
          btn.textContent = "Retour au lobby";
          btn.onclick = () => exitGameToLobby();
        } else {
          title.textContent = "Fin de la manche";
          content.innerHTML = `
            <div>${gameState.players.map((p) => `<div>${p.name} : +${p.roundScore} pts (total ${p.score})</div>`).join("")}</div>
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
      const other = newState.players[otherIdx];
  
      if (newState.endingPlayer !== null && actorIdx !== newState.endingPlayer) {
        // L'autre joueur vient de finir son dernier tour -> fin de manche
        newState.phase = "finished";
        newState.players.forEach((p) => {
          checkColumnsCleared(p);
          p.roundScore = computeRoundScore(p);
        });
  
        const endingPlayer = newState.players[newState.endingPlayer];
        const otherPlayer = newState.players[newState.endingPlayer === 0 ? 1 : 0];
        if (endingPlayer.roundScore >= otherPlayer.roundScore) {
          endingPlayer.roundScore *= 2;
        }
  
        newState.players.forEach((p) => {
          p.score += p.roundScore;
        });
        newState.message = "Manche terminée !";
        return newState;
      }
  
      // Vérifier si le joueur qui vient de jouer avait déjà endingPlayer et phase last_turn
      if (newState.phase === "last_turn" && actorIdx === newState.endingPlayer) {
        // Il vient de rejouer ? Non, en last_turn seul l'autre joue.
      }
  
      newState.turn = otherIdx;
      newState.hasDrawn = false;
      newState.drawnCard = null;
      newState.message = `Au tour de ${other.name}`;
      return newState;
    }
  
    function onDrawDeck() {
      if (!isMyTurn() || gameState.hasDrawn) return;
      if (!gameState.deck || gameState.deck.length === 0) return;
  
      const newState = structuredClone(gameState);
      const card = newState.deck.pop();
      newState.drawnCard = { val: card.val, color: card.color };
      newState.hasDrawn = true;
      newState.message = "Clique sur une de tes cartes pour échanger, ou Jeter.";
      pushState(newState);
    }
  
    function onTakeDiscard() {
      if (!isMyTurn() || gameState.hasDrawn || !gameState.discardTop) return;
      const newState = structuredClone(gameState);
      newState.drawnCard = { ...newState.discardTop };
      newState.discardTop = newState.deck.length > 0 ? newState.deck.pop() : null;
      newState.hasDrawn = true;
      newState.message = "Remplace une de tes cartes avec la carte prise.";
      pushState(newState);
    }
  
    function onDiscardDrawnClick() {
      if (!isMyTurn() || !gameState.hasDrawn || !gameState.drawnCard) return;
      const newState = structuredClone(gameState);
      newState.discardTop = { ...newState.drawnCard };
      newState.hasDrawn = false;
      newState.drawnCard = null;
      endTurnAndCheckRound(newState, myIndex);
      pushState(newState);
    }
  
    function onMyCardClick(cardIndex) {
      if (!gameState) return;
  
      // Phase révélation initiale
      if (gameState.phase === "reveal") {
        const newState = structuredClone(gameState);
        const me = newState.players[myIndex];
        const card = me.cards[cardIndex];
        if (!card || card.revealed || card.removed || me.revealedCount >= 2) return;
        card.revealed = true;
        me.revealedCount += 1;
  
        if (newState.players.every((p) => p.revealedCount >= 2)) {
          newState.phase = "playing";
          newState.message = `Au tour de ${newState.players[newState.turn].name}`;
        } else {
          newState.message = `Choisis encore ${2 - me.revealedCount} carte(s)`;
        }
        pushState(newState);
        return;
      }
  
      // Phase jeu : remplacer une carte
      if ((gameState.phase === "playing" || gameState.phase === "last_turn") && isMyTurn() && gameState.hasDrawn) {
        const newState = structuredClone(gameState);
        const me = newState.players[myIndex];
        const oldCard = me.cards[cardIndex];
        if (!oldCard || oldCard.removed) return;
  
        const oldVal = oldCard.val;
        oldCard.val = newState.drawnCard.val;
        oldCard.color = newState.drawnCard.color;
        oldCard.revealed = true;
  
        newState.discardTop = { val: oldVal, color: skyjoColor(oldVal) };
        newState.hasDrawn = false;
        newState.drawnCard = null;
  
        endTurnAndCheckRound(newState, myIndex);
        pushState(newState);
      }
    }
  
    function runBotStep() {
      if (!gameState) return;
      const botIdx = gameState.players.findIndex((p) => p.isBot);
      if (botIdx === -1) return;
  
      // Seul le joueur humain principal (index 0 ou host) pilote le bot pour éviter double exécution
      const myName = window.playerPseudo || "";
      const pilot = gameState.players.find((p) => !p.isBot && (p.isHost || p.name === myName));
      if (!pilot || pilot.name !== myName) return;
  
      const bot = gameState.players[botIdx];
  
      // Révélation des 2 cartes du bot
      if (gameState.phase === "reveal" && bot.revealedCount < 2) {
        const newState = structuredClone(gameState);
        const b = newState.players[botIdx];
        const unrevealed = b.cards.map((c, i) => ({ c, i })).filter((x) => !x.c.revealed && !x.c.removed);
        for (let k = 0; k < 2 - b.revealedCount && unrevealed.length > 0; k++) {
          const pickIdx = Math.floor(Math.random() * unrevealed.length);
          const chosen = unrevealed.splice(pickIdx, 1)[0];
          b.cards[chosen.i].revealed = true;
          b.revealedCount += 1;
        }
        if (newState.players.every((p) => p.revealedCount >= 2)) {
          newState.phase = "playing";
          newState.message = `Au tour de ${newState.players[newState.turn].name}`;
        }
        pushState(newState);
        return;
      }
  
      if ((gameState.phase === "playing" || gameState.phase === "last_turn") && gameState.turn === botIdx) {
        const newState = structuredClone(gameState);
        const b = newState.players[botIdx];
  
        if (!newState.hasDrawn) {
          const worstCard = b.cards
            .map((c, i) => ({ c, i }))
            .filter((x) => !x.c.removed)
            .sort((a, z) => z.c.val - a.c.val)[0];
  
          if (newState.discardTop && worstCard && newState.discardTop.val < worstCard.c.val) {
            newState.drawnCard = { ...newState.discardTop };
            newState.discardTop = newState.deck.pop();
            newState.hasDrawn = true;
            pushState(newState);
            return;
          } else {
            const card = newState.deck.pop();
            newState.drawnCard = { val: card.val, color: card.color };
            newState.hasDrawn = true;
            pushState(newState);
            return;
          }
        } else if (newState.hasDrawn && newState.drawnCard) {
          const worstCard = b.cards
            .map((c, i) => ({ c, i }))
            .filter((x) => !x.c.removed)
            .sort((a, z) => z.c.val - a.c.val)[0];
  
          if (worstCard && newState.drawnCard.val < worstCard.c.val) {
            const oldVal = worstCard.c.val;
            worstCard.c.val = newState.drawnCard.val;
            worstCard.c.color = newState.drawnCard.color;
            worstCard.c.revealed = true;
            newState.discardTop = { val: oldVal, color: skyjoColor(oldVal) };
          } else {
            newState.discardTop = { ...newState.drawnCard };
          }
  
          newState.hasDrawn = false;
          newState.drawnCard = null;
          endTurnAndCheckRound(newState, botIdx);
          pushState(newState);
          return;
        }
      }
    }
  
    function scheduleBotIfNeeded() {
      clearTimeout(botTimer);
      if (!gameState) return;
      const bot = gameState.players.find((p) => p.isBot);
      if (!bot) return;
  
      const needReveal = gameState.phase === "reveal" && bot.revealedCount < 2;
      const botTurn = (gameState.phase === "playing" || gameState.phase === "last_turn") && gameState.turn === gameState.players.indexOf(bot);
  
      if (needReveal || botTurn) {
        botTimer = setTimeout(() => runBotStep(), 750);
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
  
    async function awardCoinsOnGameEnd() {
      if (!gameState || !window.currentUser || !window.supabaseClient) return;
      const sorted = [...gameState.players].sort((a, b) => a.score - b.score);
      const winnerName = sorted[0].name;
      const myName = window.playerPseudo || "";
      const gained = winnerName === myName ? 10 : 5;
      window.playerCoins = (window.playerCoins ?? 50) + gained;
  
      await window.supabaseClient
        .from("profiles")
        .update({ coins: window.playerCoins })
        .eq("id", window.currentUser.id);
    }
  
    window.startSkyjoGame = async function (room) {
      if (!room || !window.supabaseClient) return;
      currentRoomId = room.id;
      roundOverlayVisible = false;
  
      // Récupérer les joueurs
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
      renderGame();
      subscribeToGameRoom(currentRoomId);
    }
  
    function subscribeToGameRoom(roomId) {
      if (gameChannel && window.supabaseClient) {
        window.supabaseClient.removeChannel(gameChannel);
      }
      if (!window.supabaseClient || !roomId) return;
  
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
                enterGameScreen(row.game_state);
              } else {
                const wasFinished = gameState?.phase === "finished";
                gameState = row.game_state;
                renderGame();
                if (!wasFinished && gameState.phase === "finished") {
                  awardCoinsOnGameEnd();
                }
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
      }
      document.getElementById("game-round-overlay").classList.add("hidden");
      document.getElementById("game-screen").classList.add("hidden");
      document.getElementById("skyjo-lobby-screen").classList.remove("hidden");
    }
  
    document.addEventListener("DOMContentLoaded", () => {
      const btnDiscardDrawn = document.getElementById("btn-discard-drawn");
      if (btnDiscardDrawn) btnDiscardDrawn.addEventListener("click", onDiscardDrawnClick);
  
      const btnLeaveGame = document.getElementById("btn-leave-game");
      if (btnLeaveGame) btnLeaveGame.addEventListener("click", exitGameToLobby);
  
      const btnNextRound = document.getElementById("btn-next-round");
      if (btnNextRound) {
        btnNextRound.addEventListener("click", () => {
          if (!gameState) return;
          const isGameOver = gameState.players.some((p) => p.score >= 100);
          if (isGameOver) exitGameToLobby();
          else startNextRound(gameState.roundStarter === 0 ? 1 : 0);
        });
      }
    });
  
    window.watchRoomForGameStart = function (room) {
      currentRoomId = room.id;
      subscribeToGameRoom(room.id);
    };
  })();