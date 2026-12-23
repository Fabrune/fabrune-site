let sdk = null;

async function startSdk() {
  try {
    await window.CrazyGames.SDK.init();
    const found = window.CrazyGames.SDK;
    if (found.environment !== "disabled") sdk = found;
  } catch (error) {
    // Blocked or offline: the game runs without the SDK
  }
}

function roundStarts() { if (sdk) sdk.game.gameplayStart(); }
function roundStops()  { if (sdk) sdk.game.gameplayStop(); }
