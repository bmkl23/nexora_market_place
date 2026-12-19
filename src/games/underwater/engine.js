// Port of shooting_game.py (pygame) to plain JavaScript + Canvas 2D.
// The engine is framework-agnostic: React only creates it, feeds it input and calls draw().

export const WIDTH = 1200;
export const HEIGHT = 700;
export const MID = WIDTH / 2;

const COLORS = {
  OCEAN: "rgb(5,35,75)",
  OCEAN_LIGHT: "rgb(8,65,105)",
  WHITE: "rgb(240,248,255)",
  CYAN: "rgb(50,220,240)",
  GREEN: "rgb(65,240,135)",
  RED: "rgb(255,85,85)",
  ORANGE: "rgb(255,165,55)",
  PURPLE: "rgb(190,100,255)",
  DARK: "rgb(2,18,40)",
  YELLOW: "rgb(255,225,70)",
};

// Shooting intervals (seconds)
const PLAYER_BULLET_INTERVAL = 1 / 5;
const PLAYER_MORTAR_INTERVAL = 5.0;
const FISH_BULLET_INTERVAL = 1 / 3;
const OCTOPUS_BULLET_INTERVAL = 1 / 3;
const OCTOPUS_MORTAR_INTERVAL = 3.0;

// Damage thresholds
const PLAYER_MAX_MARKS = -130;
const FISH_MAX_MARKS = -15;
const OCTOPUS_MAX_MARKS = -100;

// Speeds and sizes
const PLAYER_SPEED = 300;
const BULLET_SPEED = 520;
const MORTAR_SPEED = 350;
const PLAYER_RADIUS = 25;
const FISH_RADIUS = 19;
const OCTOPUS_RADIUS = 38;

// Spawning
const MAX_FISH = 5;
const FISH_SPAWN_INTERVAL = 10.0;
const OCTOPUS_SPAWN_DELAY = 30.0;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rand = (a, b) => a + Math.random() * (b - a);

export class Game {
  constructor() {
    // Input state. Keyboard and gestures both write here.
    this.input = { left: false, right: false, up: false, down: false };
    this.mortarRequested = false;
    this.restart();
  }

  restart() {
    this.time = 0; // game clock in seconds
    this.player = {
      x: 140,
      y: HEIGHT / 2,
      marks: 0,
      lastBullet: 0,
      lastMortar: -PLAYER_MORTAR_INTERVAL, // first mortar ready immediately
      alive: true,
    };
    this.enemies = [];
    this.projectiles = [];
    this.fishSpawned = 0;
    this.octopusSpawned = false;
    this.gameOver = false;
    this.result = "";
    this.lastFishSpawn = 0;
    this.allFishSpawnedTime = null;
    this.notice = null; // short on-screen message (e.g. gesture feedback)
  }

  // ---------- helpers ----------
  livingFish() {
    return this.enemies.filter((e) => e.kind === "fish" && e.alive).length;
  }

  mortarRemaining() {
    return Math.max(0, PLAYER_MORTAR_INTERVAL - (this.time - this.player.lastMortar));
  }

  // ---------- spawning ----------
  createFish(index) {
    return {
      name: `Fish ${index + 1}`,
      kind: "fish",
      x: rand(MID + 100, WIDTH - 70),
      y: rand(100, HEIGHT - 130),
      marks: 0,
      lastBullet: this.time,
      alive: true,
      phase: rand(0, Math.PI * 2),
      speed: rand(65, 105),
      index,
    };
  }

  createOctopus() {
    return {
      name: "Octopus Boss",
      kind: "octopus",
      x: WIDTH - 125,
      y: HEIGHT / 2,
      marks: 0,
      lastBullet: this.time,
      lastMortar: this.time,
      alive: true,
      phase: 0,
    };
  }

  spawnNextFish() {
    if (this.fishSpawned >= MAX_FISH) return;
    this.enemies.push(this.createFish(this.fishSpawned));
    this.fishSpawned += 1;
    this.lastFishSpawn = this.time;
    if (this.fishSpawned === MAX_FISH) this.allFishSpawnedTime = this.time;
  }

  updateSpawning() {
    const now = this.time;
    if (this.fishSpawned < MAX_FISH) {
      const living = this.livingFish();
      if (this.fishSpawned === 0 || living === 0) this.spawnNextFish();
      else if (now - this.lastFishSpawn >= FISH_SPAWN_INTERVAL) this.spawnNextFish();
    }

    if (this.fishSpawned === MAX_FISH && !this.octopusSpawned) {
      const allDestroyed = this.livingFish() === 0;
      const delayDone =
        this.allFishSpawnedTime !== null &&
        now - this.allFishSpawnedTime >= OCTOPUS_SPAWN_DELAY;
      if (allDestroyed || delayDone) {
        this.enemies.push(this.createOctopus());
        this.octopusSpawned = true;
      }
    }
  }

  // ---------- projectiles ----------
  spawnBullet(owner, x, y) {
    this.projectiles.push({
      x, y,
      vx: (owner === "player" ? 1 : -1) * BULLET_SPEED,
      damage: -1,
      mortar: false,
      owner,
    });
  }

  spawnMortar(owner, x, y) {
    this.projectiles.push({
      x, y,
      vx: (owner === "player" ? 1 : -1) * MORTAR_SPEED,
      damage: -15,
      mortar: true,
      owner,
    });
  }

  fireMortar() {
    // Called by SPACE key or "fire" gesture. Ignored while reloading.
    if (this.gameOver || !this.player.alive) return false;
    if (this.time - this.player.lastMortar >= PLAYER_MORTAR_INTERVAL) {
      this.spawnMortar("player", this.player.x + 38, this.player.y);
      this.player.lastMortar = this.time;
      return true;
    }
    return false;
  }

  // ---------- player ----------
  updatePlayer(dt) {
    const p = this.player;
    if (!p.alive) return;

    let dx = 0, dy = 0;
    if (this.input.left) dx -= 1;
    if (this.input.right) dx += 1;
    if (this.input.up) dy -= 1;
    if (this.input.down) dy += 1;
    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }

    p.x += dx * PLAYER_SPEED * dt;
    p.y += dy * PLAYER_SPEED * dt;
    p.x = clamp(p.x, 45, MID - 45);
    p.y = clamp(p.y, 85, HEIGHT - 100);

    // Automatic bullets: 5 per second
    if (this.time - p.lastBullet >= PLAYER_BULLET_INTERVAL) {
      this.spawnBullet("player", p.x + 38, p.y);
      p.lastBullet = this.time;
    }
  }

  // ---------- enemies ----------
  updateEnemies(dt) {
    const now = this.time;
    const playerRatio = this.player.x / MID;

    for (const e of this.enemies) {
      if (!e.alive) continue;

      if (e.kind === "fish") {
        const targetX = MID + 75 + e.index * 45 + playerRatio * 30;
        const targetY = this.player.y + Math.sin(now * 2.2 + e.phase) * 65;

        e.x += (targetX - e.x) * Math.min(1, dt * 1.1);
        e.y += (targetY - e.y) * Math.min(1, dt * 1.8);
        e.y += Math.sin(now * 3.0 + e.phase) * e.speed * dt * 0.18;

        e.x = clamp(e.x, MID + 35, WIDTH - 40);
        e.y = clamp(e.y, 85, HEIGHT - 105);

        if (now - e.lastBullet >= FISH_BULLET_INTERVAL) {
          this.spawnBullet("enemy", e.x - 25, e.y);
          e.lastBullet = now;
        }
      } else if (e.kind === "octopus") {
        const targetX = WIDTH - 125 - playerRatio * 40;
        const targetY = this.player.y + Math.sin(now * 1.5) * 80;

        e.x += (targetX - e.x) * Math.min(1, dt * 0.8);
        e.y += (targetY - e.y) * Math.min(1, dt * 1.3);

        e.x = clamp(e.x, MID + 75, WIDTH - 65);
        e.y = clamp(e.y, 100, HEIGHT - 125);

        if (now - e.lastBullet >= OCTOPUS_BULLET_INTERVAL) {
          this.spawnBullet("enemy", e.x - 40, e.y);
          e.lastBullet = now;
        }
        if (now - e.lastMortar >= OCTOPUS_MORTAR_INTERVAL) {
          this.spawnMortar("enemy", e.x - 40, e.y);
          e.lastMortar = now;
        }
      }
    }
  }

  // ---------- collisions ----------
  updateProjectiles(dt) {
    const remaining = [];

    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      if (p.x < -30 || p.x > WIDTH + 30) continue;

      let hit = false;
      const projRadius = p.mortar ? 12 : 7;

      if (p.owner === "player") {
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const radius = e.kind === "octopus" ? OCTOPUS_RADIUS : FISH_RADIUS;
          if (Math.hypot(p.x - e.x, p.y - e.y) <= radius + projRadius) {
            e.marks += p.damage;
            hit = true;
            const threshold = e.kind === "octopus" ? OCTOPUS_MAX_MARKS : FISH_MAX_MARKS;
            if (e.marks <= threshold) e.alive = false;
            break;
          }
        }
      } else if (this.player.alive) {
        const pl = this.player;
        if (Math.hypot(p.x - pl.x, p.y - pl.y) <= PLAYER_RADIUS + projRadius) {
          pl.marks += p.damage;
          hit = true;
          if (pl.marks <= PLAYER_MAX_MARKS) pl.alive = false;
        }
      }

      if (!hit) remaining.push(p);
    }
    this.projectiles = remaining;

    if (!this.player.alive) {
      this.gameOver = true;
      this.result = "COMPUTER WINS!";
      return;
    }
    if (this.octopusSpawned && this.enemies.every((e) => !e.alive)) {
      this.gameOver = true;
      this.result = "PLAYER WINS!";
    }
  }

  // ---------- main update ----------
  update(dtRaw) {
    const dt = Math.min(dtRaw, 0.05);
    if (this.gameOver) return;
    this.time += dt;

    if (this.mortarRequested) {
      const fromGesture = this.mortarRequested === "gesture";
      this.mortarRequested = false;
      const fired = this.fireMortar();
      if (fromGesture) {
        this.notice = {
          text: fired ? "HAND GESTURE: MORTAR FIRED!" : "SHOOT gesture received, mortar is reloading",
          color: fired ? COLORS.GREEN : COLORS.ORANGE,
          until: this.time + 1.5,
        };
      }
    }

    this.updateSpawning();
    this.updatePlayer(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
  }

  // ============================================================
  // DRAWING
  // ============================================================

  draw(ctx, realTimeMs) {
    this.drawBackground(ctx, realTimeMs);

    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.kind === "fish") this.drawFish(ctx, e);
      else this.drawOctopus(ctx, e, realTimeMs);
    }
    if (this.player.alive) this.drawSubmarine(ctx, this.player);

    this.drawProjectiles(ctx);
    this.drawInterface(ctx);
    this.drawNotice(ctx);
    if (this.gameOver) this.drawGameOver(ctx);
  }

  drawNotice(ctx) {
    if (!this.notice || this.time > this.notice.until) return;
    this.text(ctx, this.notice.text, WIDTH / 2, 104, {
      size: 22,
      color: this.notice.color,
      align: "center",
    });
  }

  text(ctx, str, x, y, { size = 14, color = COLORS.WHITE, align = "left" } = {}) {
    ctx.font = `bold ${size}px monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillText(str, x, y);
  }

  drawBackground(ctx, ms) {
    ctx.fillStyle = COLORS.OCEAN;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = COLORS.OCEAN_LIGHT;
    ctx.fillRect(0, 0, WIDTH, 45);
    ctx.strokeStyle = COLORS.CYAN;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(WIDTH, 44); ctx.stroke();

    // Sea plants
    ctx.strokeStyle = "rgb(15,115,90)";
    for (let x = 20; x < WIDTH; x += 100) {
      const baseY = HEIGHT - 10;
      const h = 35 + (x % 4) * 10;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x + 8, baseY - h); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 8, baseY - h); ctx.lineTo(x + 15, baseY - h - 15); ctx.stroke();
    }

    // Bubbles
    const t = ms / 1000;
    ctx.strokeStyle = "rgb(55,130,175)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 22; i++) {
      const x = (i * 67 + 20) % WIDTH;
      const y = HEIGHT - ((t * 28 + i * 47) % HEIGHT);
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.stroke();
    }

    // Divider
    ctx.strokeStyle = COLORS.CYAN;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(MID, 45); ctx.lineTo(MID, HEIGHT - 15); ctx.stroke();

    this.text(ctx, "PLAYER ZONE", 20, 12, { size: 18, color: COLORS.GREEN });
    this.text(ctx, "ENEMY ZONE", MID + 20, 12, { size: 18, color: COLORS.RED });
  }

  drawHealthMarks(ctx, x, y, marks, maxDamage, color) {
    this.text(ctx, `Marks: ${marks}`, x, y + 34, { align: "center" });

    const damage = Math.min(1, Math.abs(marks) / Math.abs(maxDamage));
    const bw = 64, bh = 6;
    const bx = x - bw / 2, by = y + 52;

    ctx.fillStyle = "rgb(65,65,75)";
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 3); ctx.fill();
    if (damage > 0) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.roundRect(bx, by, Math.floor(bw * damage), bh, 3); ctx.fill();
    }
  }

  ellipse(ctx, x, y, w, h, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  circle(ctx, x, y, r, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  poly(ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  line(ctx, x1, y1, x2, y2, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  drawSubmarine(ctx, o) {
    const x = Math.round(o.x), y = Math.round(o.y);

    this.ellipse(ctx, x - 36, y - 18, 72, 36, "rgb(225,185,45)");
    this.ellipse(ctx, x - 36, y - 18, 72, 36, null, "rgb(120,100,30)", 2);

    this.circle(ctx, x + 17, y - 2, 9, COLORS.CYAN);
    this.circle(ctx, x + 17, y - 2, 9, null, COLORS.WHITE, 2);

    this.line(ctx, x - 8, y - 16, x - 8, y - 30, COLORS.WHITE, 4);
    this.line(ctx, x - 8, y - 30, x + 4, y - 30, COLORS.WHITE, 4);

    this.poly(ctx, [[x - 34, y - 5], [x - 47, y - 17], [x - 42, y + 1]], "rgb(200,155,30)");
    this.poly(ctx, [[x - 34, y + 5], [x - 47, y + 17], [x - 42, y - 1]], "rgb(200,155,30)");

    this.drawHealthMarks(ctx, x, y, o.marks, PLAYER_MAX_MARKS, COLORS.GREEN);
  }

  drawFish(ctx, o) {
    const x = Math.round(o.x), y = Math.round(o.y);

    this.ellipse(ctx, x - 20, y - 12, 40, 24, "rgb(245,105,85)");
    this.poly(ctx, [[x + 15, y], [x + 30, y - 12], [x + 30, y + 12]], "rgb(210,70,70)");
    this.circle(ctx, x - 10, y - 3, 4, COLORS.WHITE);
    this.circle(ctx, x - 11, y - 3, 2, COLORS.DARK);

    this.text(ctx, o.name, x, y - 32, { align: "center" });
    this.drawHealthMarks(ctx, x, y, o.marks, FISH_MAX_MARKS, COLORS.ORANGE);
  }

  drawOctopus(ctx, o, ms) {
    const x = Math.round(o.x), y = Math.round(o.y);

    for (let i = 0; i < 6; i++) {
      const sx = x - 25 + i * 10;
      const sy = y + 15;
      const sway = Math.trunc(Math.sin(ms / 180 + i) * 9);
      this.line(ctx, sx, sy, sx - 10 + sway, sy + 28, COLORS.PURPLE, 7);
      this.circle(ctx, sx - 10 + sway, sy + 28, 4, COLORS.PURPLE);
    }

    this.ellipse(ctx, x - 35, y - 35, 70, 58, "rgb(155,65,220)");
    this.circle(ctx, x - 13, y - 10, 9, COLORS.WHITE);
    this.circle(ctx, x + 13, y - 10, 9, COLORS.WHITE);
    this.circle(ctx, x - 11, y - 10, 4, COLORS.DARK);
    this.circle(ctx, x + 15, y - 10, 4, COLORS.DARK);

    this.text(ctx, "OCTOPUS BOSS", x, y - 58, { align: "center" });
    this.drawHealthMarks(ctx, x, y, o.marks, OCTOPUS_MAX_MARKS, COLORS.PURPLE);
  }

  drawProjectiles(ctx) {
    for (const p of this.projectiles) {
      const x = Math.round(p.x), y = Math.round(p.y);
      if (p.mortar) {
        const c = p.owner === "player" ? COLORS.YELLOW : COLORS.RED;
        this.text(ctx, "<", x, y - 22, { size: 44, color: c, align: "center" });
        this.circle(ctx, x, y, 11, null, c, 1);
      } else {
        const c = p.owner === "player" ? COLORS.GREEN : COLORS.RED;
        this.text(ctx, "-", x, y - 10, { size: 18, color: c, align: "center" });
      }
    }
  }

  drawInterface(ctx) {
    let status = `Fish spawned: ${this.fishSpawned}/${MAX_FISH} | Fish alive: ${this.livingFish()}`;
    if (!this.octopusSpawned) {
      if (this.fishSpawned < MAX_FISH) {
        const r = Math.max(0, FISH_SPAWN_INTERVAL - (this.time - this.lastFishSpawn));
        status += ` | Next fish: ${r.toFixed(1)}s`;
      } else if (this.allFishSpawnedTime !== null) {
        const r = Math.max(0, OCTOPUS_SPAWN_DELAY - (this.time - this.allFishSpawnedTime));
        status += ` | Octopus: ${r.toFixed(1)}s`;
      }
    }
    this.text(ctx, status, WIDTH / 2, 56, { align: "center" });

    const rem = this.mortarRemaining();
    if (rem <= 0) {
      this.text(ctx, "MORTAR: READY [SPACE / HAND GESTURE]", WIDTH / 2, 78, { align: "center", color: COLORS.YELLOW });
    } else {
      this.text(ctx, `MORTAR RELOADING: ${rem.toFixed(1)}s`, WIDTH / 2, 78, { align: "center", color: COLORS.ORANGE });
    }

    this.text(
      ctx,
      "ARROWS: Move | SPACE / HAND GESTURE: Fire mortar | Bullets: Automatic",
      WIDTH / 2, HEIGHT - 34, { align: "center" }
    );
  }

  drawGameOver(ctx) {
    ctx.fillStyle = "rgba(0,0,0,0.69)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const c = this.result === "PLAYER WINS!" ? COLORS.GREEN : COLORS.RED;
    this.text(ctx, this.result, WIDTH / 2, HEIGHT / 2 - 35, { size: 44, color: c, align: "center" });
    this.text(ctx, "Press R to restart", WIDTH / 2, HEIGHT / 2 + 30, { size: 18, align: "center" });
  }
}
