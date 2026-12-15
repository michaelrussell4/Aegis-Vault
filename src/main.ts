import './ui/styles.css';
import { BIOME_PALETTES } from './assets/textures';
import { AegisGame } from './engine/game';
import { CAMPAIGN_LEVELS } from './levels/campaign';
import type { Difficulty, GameMode, MusicMode, WeaponId } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

function formatTime(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const stage = byId<HTMLElement>('viewport-stage');
const worldCanvas = byId<HTMLCanvasElement>('world-canvas');
const hudCanvas = byId<HTMLCanvasElement>('hud-canvas');
const scanlineLayer = byId<HTMLElement>('scanline-layer');
const msgBanner = byId<HTMLElement>('msg-banner');

const overlayTitle = byId<HTMLElement>('overlay-title');
const overlaySectors = byId<HTMLElement>('overlay-sectors');
const overlayPause = byId<HTMLElement>('overlay-pause');
const overlaySettings = byId<HTMLElement>('overlay-settings');
const overlayResult = byId<HTMLElement>('overlay-result');

let msgTimer: number | null = null;
let settingsReturnTo: 'title' | 'pause' = 'title';

function showBanner(text: string, tone: 'info' | 'warn' | 'good' = 'info'): void {
  msgBanner.textContent = text;
  msgBanner.dataset.tone = tone;
  msgBanner.style.opacity = '1';
  if (msgTimer) clearTimeout(msgTimer);
  msgTimer = window.setTimeout(() => {
    msgBanner.style.opacity = '0';
  }, 2400);
}

function syncOverlays(mode: GameMode): void {
  overlayTitle.hidden = mode !== 'title';
  overlayPause.hidden = mode !== 'paused';
  overlayResult.hidden =
    mode !== 'intermission' && mode !== 'victory' && mode !== 'gameover';
  if (mode === 'playing') {
    overlaySectors.hidden = true;
    overlaySettings.hidden = true;
  }
}

const game = new AegisGame(worldCanvas, hudCanvas, {
  onMessage: showBanner,
  onModeChange: (mode, payload) => {
    syncOverlays(mode);

    if (mode === 'paused' && payload) {
      byId<HTMLElement>('pause-sector-name').textContent = payload.level.name;
    }

    if (
      (mode === 'intermission' || mode === 'victory' || mode === 'gameover') &&
      payload
    ) {
      const kicker = byId<HTMLElement>('result-kicker');
      const title = byId<HTMLElement>('result-title');
      const rankEl = byId<HTMLElement>('result-rank');
      const desc = byId<HTMLElement>('result-desc');
      const statsGrid = byId<HTMLElement>('result-stats');
      const btnPrimary = byId<HTMLButtonElement>('btn-result-primary');
      const btnSecondary = byId<HTMLButtonElement>('btn-result-secondary');

      const { level, nextLevel, stats, rank } = payload;
      const killPct =
        level.enemyCount > 0
          ? Math.round((stats.kills / level.enemyCount) * 100)
          : 100;
      const secretPct =
        level.secretCount > 0
          ? Math.round((stats.secretsFound / level.secretCount) * 100)
          : 100;
      const acc =
        stats.shotsFired > 0
          ? Math.round((stats.shotsHit / stats.shotsFired) * 100)
          : 100;

      if (mode === 'gameover') {
        kicker.textContent = 'CHASSIS CRITICAL // SIGNAL LOST';
        title.textContent = `${level.code} FAILURE`;
        rankEl.textContent = '--';
        rankEl.style.borderColor = '#ff2e63';
        rankEl.style.color = '#ff2e63';
        desc.textContent = `Shield integrity collapsed inside ${level.name}. Re-deploy to clear this sector.`;
        btnPrimary.textContent = `RETRY ${level.code}`;
        btnPrimary.onclick = () => game.startCampaign(level.id, false);
        btnSecondary.hidden = true;
      } else if (mode === 'victory') {
        kicker.textContent = 'CAMPAIGN COMPLETE // GRID RESTORED';
        title.textContent = 'ALL 12 SECTORS SECURED';
        rankEl.textContent = rank ?? 'S';
        rankEl.style.borderColor = '#fbbf24';
        rankEl.style.color = '#fbbf24';
        desc.textContent =
          'Aegis Overlord shut down! Every security vault, reactor foundry, cryo lab, and obsidian bastion is back online.';
        btnPrimary.textContent = 'REPLAY FROM SECTOR 01';
        btnPrimary.onclick = () => game.startCampaign(0, false);
        btnSecondary.hidden = false;
        btnSecondary.textContent = 'REPLAY APEX THRONE';
        btnSecondary.onclick = () => game.startCampaign(level.id, false);
      } else {
        kicker.textContent = `${level.code} SECURED`;
        title.textContent = `${level.name.toUpperCase()} CLEARED`;
        rankEl.textContent = rank ?? 'A';
        rankEl.style.borderColor = '#00f5d4';
        rankEl.style.color = '#00f5d4';
        desc.textContent = nextLevel
          ? `Elevator ascending to ${nextLevel.name}. +40% Shield Matrix & +20 EMP Cells.`
          : 'Sector cleared cleanly.';
        btnPrimary.textContent = nextLevel
          ? `DEPLOY TO ${nextLevel.code}`
          : 'CONTINUE';
        btnPrimary.onclick = () => {
          if (nextLevel) game.startCampaign(nextLevel.id, true);
          else game.returnToTitle();
        };
        btnSecondary.hidden = false;
        btnSecondary.textContent = `REPLAY ${level.code}`;
        btnSecondary.onclick = () => game.startCampaign(level.id, false);
      }

      statsGrid.innerHTML = `
        <div class="stat-card"><div class="stat-label">HOSTILES CLEARED</div><div class="stat-value">${stats.kills} / ${level.enemyCount} (${killPct}%)</div></div>
        <div class="stat-card"><div class="stat-label">SECRETS FOUND</div><div class="stat-value">${stats.secretsFound} / ${level.secretCount} (${secretPct}%)</div></div>
        <div class="stat-card"><div class="stat-label">CLEAR TIME (PAR ${formatTime(level.parTimeSec)})</div><div class="stat-value">${formatTime(stats.elapsedSec)}</div></div>
        <div class="stat-card"><div class="stat-label">SHOT ACCURACY</div><div class="stat-value">${acc}%</div></div>
      `;
    }
  },
  onHudUpdate: ({ level, player, stats, remainingHostiles, musicActive, musicMode }) => {
    const hpEl = byId<HTMLElement>('hud-hp-val');
    const hpBar = byId<HTMLElement>('hud-hp-bar');
    hpEl.textContent = `${player.hp}%`;
    hpEl.className =
      'hud-val ' +
      (player.hp > 60
        ? 'accent-cyan'
        : player.hp > 30
          ? 'accent-amber'
          : 'accent-rose');
    hpBar.style.width = `${Math.max(0, Math.min(100, player.hp))}%`;
    hpBar.className =
      'bar-fill ' +
      (player.hp > 60
        ? 'fill-cyan'
        : player.hp > 30
          ? 'fill-amber'
          : 'fill-rose');

    byId<HTMLElement>('hud-armor-val').textContent = String(player.armor);
    byId<HTMLElement>('hud-dash-val').textContent =
      player.dashCooldown <= 0 && player.stamina >= 35
        ? 'READY'
        : `${Math.floor(player.stamina)}%`;
    byId<HTMLElement>('hud-ammo-val').textContent = String(player.ammo);
    byId<HTMLElement>('hud-sector-code').textContent =
      `${level.code} / ${String(CAMPAIGN_LEVELS.length).padStart(2, '0')}`;
    byId<HTMLElement>('hud-enemies-val').textContent = String(remainingHostiles);
    byId<HTMLElement>('hud-secrets-val').textContent =
      `${stats.secretsFound}/${level.secretCount}`;
    byId<HTMLElement>('hud-time-val').textContent = formatTime(stats.elapsedSec);

    byId<HTMLElement>('hud-key-gold').className =
      'key-pill' + (player.keys.gold ? ' has-gold' : '');
    byId<HTMLElement>('hud-key-cyan').className =
      'key-pill' + (player.keys.cyan ? ' has-cyan' : '');

    document.querySelectorAll<HTMLButtonElement>('.weap-slot').forEach((btn) => {
      const wid = Number(btn.dataset.weapon) as WeaponId;
      btn.classList.toggle('active', player.weapon === wid);
      btn.classList.toggle('locked', !player.unlockedWeapons[wid]);
    });

    byId<HTMLElement>('hud-btn-music').textContent = musicActive
      ? 'BGM: ON'
      : 'BGM: OFF';
    const trackNames: Record<MusicMode, string> = {
      metal: 'METAL',
      cheerful: 'CHEERFUL',
      synth: 'SYNTH',
      custom: 'CUSTOM',
    };
    byId<HTMLElement>('hud-btn-track').textContent = trackNames[musicMode];
    syncTrackButtons(musicMode);
  },
});

function renderSectorSelect(): void {
  const grid = byId<HTMLElement>('sectors-grid');
  grid.innerHTML = '';

  const episodes = [1, 2, 3, 4];
  for (const ep of episodes) {
    const epLevels = CAMPAIGN_LEVELS.filter((l) => l.episode === ep);
    const pal = BIOME_PALETTES[epLevels[0].biome];

    const col = document.createElement('div');
    col.className = 'episode-col';

    const head = document.createElement('div');
    head.className = 'ep-header';
    head.style.color = pal.accentHex;
    head.textContent = pal.label;
    col.appendChild(head);

    for (const lvl of epLevels) {
      const rec = game.save.records[lvl.id];
      const card = document.createElement('button');
      card.className = 'sector-card';
      card.innerHTML = `
        <div class="sc-top">
          <span>${lvl.code}</span>
          ${
            rec
              ? `<span class="sc-rank">${rec.bestRank}</span>`
              : lvl.hasBoss
                ? '<span class="sc-boss">BOSS</span>'
                : '<span>PAR ' + formatTime(lvl.parTimeSec) + '</span>'
          }
        </div>
        <div class="sc-name">${lvl.name.replace(/^Sector \d+:\s*/, '')}</div>
        <div class="sc-meta">
          <span>${lvl.enemyCount} Hostiles</span>
          <span>${rec ? formatTime(rec.bestTimeSec) : `${lvl.secretCount} Secrets`}</span>
        </div>
      `;
      card.onclick = () => {
        overlaySectors.hidden = true;
        game.startCampaign(lvl.id, false);
      };
      col.appendChild(card);
    }

    grid.appendChild(col);
  }
}

function syncTrackButtons(mode: MusicMode): void {
  document.querySelectorAll<HTMLButtonElement>('.track-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.track === mode);
  });
}

function populateSettingsInputs(): void {
  const s = game.save.settings;
  const sens = byId<HTMLInputElement>('set-sens');
  const fov = byId<HTMLInputElement>('set-fov');
  const master = byId<HTMLInputElement>('set-master');
  const music = byId<HTMLInputElement>('set-music');
  const sfx = byId<HTMLInputElement>('set-sfx');
  const minimap = byId<HTMLInputElement>('set-minimap');
  const scanlines = byId<HTMLInputElement>('set-scanlines');

  sens.value = String(s.sensitivity);
  byId<HTMLElement>('val-sens').textContent = `${s.sensitivity.toFixed(1)}x`;
  fov.value = String(s.fovScale);
  byId<HTMLElement>('val-fov').textContent = `${Math.round(s.fovScale * 100)}°`;
  master.value = String(s.masterVolume);
  byId<HTMLElement>('val-master').textContent = `${Math.round(s.masterVolume * 100)}%`;
  music.value = String(s.musicVolume);
  byId<HTMLElement>('val-music').textContent = `${Math.round(s.musicVolume * 100)}%`;
  sfx.value = String(s.sfxVolume);
  byId<HTMLElement>('val-sfx').textContent = `${Math.round(s.sfxVolume * 100)}%`;
  minimap.checked = s.showMinimap;
  scanlines.checked = s.scanlines;
  scanlineLayer.classList.toggle('off', !s.scanlines);
  syncTrackButtons(s.musicMode);
}

// Soundtrack buttons (synchronized across Title + Settings)
document.querySelectorAll<HTMLButtonElement>('.track-btn').forEach((btn) => {
  const mode = btn.dataset.track as MusicMode;
  btn.onclick = () => {
    game.setMusicMode(mode);
    syncTrackButtons(mode);
    game.sfx.play('uiClick');
  };
});

// Difficulty buttons
document.querySelectorAll<HTMLButtonElement>('.diff-btn').forEach((btn) => {
  const d = btn.dataset.diff as Difficulty;
  btn.classList.toggle('active', d === game.save.settings.difficulty);
  btn.onclick = () => {
    game.updateSettings({ difficulty: d });
    document.querySelectorAll<HTMLButtonElement>('.diff-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    game.sfx.play('uiClick');
  };
});

// Title Actions
byId<HTMLButtonElement>('btn-launch').onclick = () => {
  game.startCampaign(game.save.unlockedLevelIdx || 0, false);
};

byId<HTMLButtonElement>('btn-sectors').onclick = () => {
  renderSectorSelect();
  overlayTitle.hidden = true;
  overlaySectors.hidden = false;
  game.sfx.play('uiClick');
};

byId<HTMLButtonElement>('btn-sectors-close').onclick = () => {
  overlaySectors.hidden = true;
  if (game.mode === 'title') overlayTitle.hidden = false;
  else if (game.mode === 'paused') overlayPause.hidden = false;
};

byId<HTMLButtonElement>('btn-title-settings').onclick = () => {
  settingsReturnTo = 'title';
  populateSettingsInputs();
  overlayTitle.hidden = true;
  overlaySettings.hidden = false;
  game.sfx.play('uiClick');
};

// Pause Actions
byId<HTMLButtonElement>('btn-resume').onclick = () => game.resumeGame();
byId<HTMLButtonElement>('btn-restart-sector').onclick = () =>
  game.startCampaign(game.currentLevelIdx, false);
byId<HTMLButtonElement>('btn-pause-settings').onclick = () => {
  settingsReturnTo = 'pause';
  populateSettingsInputs();
  overlayPause.hidden = true;
  overlaySettings.hidden = false;
  game.sfx.play('uiClick');
};
byId<HTMLButtonElement>('btn-pause-sectors').onclick = () => {
  renderSectorSelect();
  overlayPause.hidden = true;
  overlaySectors.hidden = false;
};
byId<HTMLButtonElement>('btn-abort-title').onclick = () => game.returnToTitle();

byId<HTMLButtonElement>('btn-settings-close').onclick = () => {
  overlaySettings.hidden = true;
  if (settingsReturnTo === 'pause') overlayPause.hidden = false;
  else overlayTitle.hidden = false;
};

byId<HTMLButtonElement>('btn-result-title').onclick = () => game.returnToTitle();

// Settings Listeners
byId<HTMLInputElement>('set-sens').oninput = (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  byId<HTMLElement>('val-sens').textContent = `${v.toFixed(1)}x`;
  game.updateSettings({ sensitivity: v });
};
byId<HTMLInputElement>('set-fov').oninput = (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  byId<HTMLElement>('val-fov').textContent = `${Math.round(v * 100)}°`;
  game.updateSettings({ fovScale: v });
};
byId<HTMLInputElement>('set-master').oninput = (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  byId<HTMLElement>('val-master').textContent = `${Math.round(v * 100)}%`;
  game.updateSettings({ masterVolume: v });
};
byId<HTMLInputElement>('set-music').oninput = (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  byId<HTMLElement>('val-music').textContent = `${Math.round(v * 100)}%`;
  game.updateSettings({ musicVolume: v });
};
byId<HTMLInputElement>('set-sfx').oninput = (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  byId<HTMLElement>('val-sfx').textContent = `${Math.round(v * 100)}%`;
  game.updateSettings({ sfxVolume: v });
};
byId<HTMLInputElement>('set-minimap').onchange = (e) => {
  game.updateSettings({ showMinimap: (e.target as HTMLInputElement).checked });
};
byId<HTMLInputElement>('set-scanlines').onchange = (e) => {
  const on = (e.target as HTMLInputElement).checked;
  scanlineLayer.classList.toggle('off', !on);
  game.updateSettings({ scanlines: on });
};
byId<HTMLInputElement>('set-custom-bgm').onchange = (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    game.sfx.loadCustomTrack(file);
    syncTrackButtons('custom');
    showBanner(`CUSTOM TRACK LOADED: ${file.name}`, 'good');
  }
};

// Bottom HUD buttons
document.querySelectorAll<HTMLButtonElement>('.weap-slot').forEach((btn) => {
  btn.onclick = () => game.selectWeapon(Number(btn.dataset.weapon) as WeaponId);
});
byId<HTMLButtonElement>('hud-btn-track').onclick = () => game.cycleMusicMode();
byId<HTMLButtonElement>('hud-btn-music').onclick = () => game.toggleMusic();
byId<HTMLButtonElement>('hud-btn-pause').onclick = () => {
  if (game.mode === 'playing') game.pauseGame();
  else if (game.mode === 'paused') game.resumeGame();
};

// Touch controls
document.querySelectorAll<HTMLButtonElement>('#touch-controls .tbtn[data-key]').forEach((btn) => {
  const code = btn.dataset.key!;
  const down = (e: Event) => {
    e.preventDefault();
    game.setVirtualInput(code, true);
  };
  const up = (e: Event) => {
    e.preventDefault();
    game.setVirtualInput(code, false);
  };
  btn.addEventListener('touchstart', down);
  btn.addEventListener('touchend', up);
  btn.addEventListener('touchcancel', up);
});
byId<HTMLButtonElement>('touch-fire').addEventListener('touchstart', (e) => {
  e.preventDefault();
  game.setVirtualInput('Space', true);
});
byId<HTMLButtonElement>('touch-fire').addEventListener('touchend', (e) => {
  e.preventDefault();
  game.setVirtualInput('Space', false);
});
byId<HTMLButtonElement>('touch-use').addEventListener('touchstart', (e) => {
  e.preventDefault();
  game.interactFront();
});

// Resize observer for crisp HUD canvas
const ro = new ResizeObserver(() => {
  game.resizeViewport(stage.clientWidth, stage.clientHeight);
});
ro.observe(stage);

populateSettingsInputs();
game.resizeViewport(stage.clientWidth, stage.clientHeight);
game.startLoop();
