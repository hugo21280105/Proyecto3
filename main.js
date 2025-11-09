// main.js - Starter Phase 1
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let MAP = null;
let tilesetImg = new Image();
tilesetImg.src = 'img/tileset.png';

let playerImg = new Image();
playerImg.src = 'img/player.png';

const state = {
  tileSize: 32,
  mapOffsetX: 0,
  mapOffsetY: 0,
  player: { x: 100, y: 100, w: 24, h: 32, speed: 2.4 },
  keys: {}
};

window.addEventListener('keydown', e => state.keys[e.key] = true);
window.addEventListener('keyup', e => state.keys[e.key] = false);

canvas.addEventListener('click', (e) => {
  // center camera on click position
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  state.mapOffsetX = state.player.x - canvas.width/2 + state.player.w/2;
  state.mapOffsetY = state.player.y - canvas.height/2 + state.player.h/2;
});

// load map JSON
fetch('maps/farm.json').then(r => r.json()).then(m => {
  MAP = m;
  state.tileSize = m.tileSize || state.tileSize;
  // start player on center of map if not changed
  state.player.x = Math.floor(m.width/2) * state.tileSize;
  state.player.y = Math.floor(m.height/2) * state.tileSize;
  requestAnimationFrame(loop);
}).catch(err => {
  console.error('Error cargando mapa', err);
});

function update(dt){ 
  // movement (arrow keys and WASD) 
  const p = state.player; 
  let dx = 0, dy = 0; 
  if (state.keys['ArrowUp'] || state.keys['w'] || 
  state.keys['W']) dy -= p.speed; 
  if (state.keys['ArrowDown'] || state.keys['s'] || 
  state.keys['S']) dy += p.speed; 
  if (state.keys['ArrowLeft'] || state.keys['a'] || 
  state.keys['A']) dx -= p.speed; 
  if (state.keys['ArrowRight'] || state.keys['d'] || 
    state.keys['D']) dx += p.speed; 
    // normalize diagonal 
    if (dx !==0 && dy !==0) { dx *= 0.7071; dy *= 
    0.7071; } p.x += dx; p.y += dy; 
    
    // clamp to map 
    if (MAP){ 
      const maxW = MAP.width * state.tileSize - 
      p.w;
      const maxH = MAP.height * state.tileSize - 
      p.h; 
      p.x = Math.max(0, Math.min(p.x, maxW)); 
      p.y = Math.max(0, Math.min(p.y, maxH)); 
      // camera centered on player 
      state.mapOffsetX = p.x - canvas.width/2 + 
      p.w/2; 
      state.mapOffsetY = p.y - canvas.height/2 + 
      p.h/2; 
    } 
  }


function draw(){
  // clear
  ctx.clearRect(0,0,canvas.width,canvas.height);

  if (!MAP) {
    ctx.fillStyle = '#000';
    ctx.fillText('Cargando mapa...', 20, 20);
    return;
  }

  // draw tilemap
  const ts = state.tileSize;
  const cols = MAP.width;
  const rows = MAP.height;
  // compute visible tiles
  const startCol = Math.floor(state.mapOffsetX / ts);
  const endCol = Math.ceil((state.mapOffsetX + canvas.width) / ts);
  const startRow = Math.floor(state.mapOffsetY / ts);
  const endRow = Math.ceil((state.mapOffsetY + canvas.height) / ts);

  for (let y = startRow; y < endRow; y++){
    for (let x = startCol; x < endCol; x++){
      if (y < 0 || y >= rows || x < 0 || x >= cols) continue;
      const type = MAP.tiles[y][x]; // 0 dirt,1 grass,2 water
      const sx = type * ts;
      const sy = 0;
      const dx = x*ts - state.mapOffsetX;
      const dy = y*ts - state.mapOffsetY;
      ctx.drawImage(tilesetImg, sx, sy, ts, ts, Math.round(dx), Math.round(dy), ts, ts);
    }
  }

  // draw player
  const px = state.player.x - state.mapOffsetX;
  const py = state.player.y - state.mapOffsetY;
  ctx.drawImage(playerImg, Math.round(px), Math.round(py), state.player.w, state.player.h);

  // HUD: mini text
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(8,8,220,46);
  ctx.fillStyle = '#fff';
  ctx.font = '13px system-ui, Arial';
  ctx.fillText('Pos: ' + Math.round(state.player.x) + ',' + Math.round(state.player.y), 14, 26);
  ctx.fillText('Mapa: ' + MAP.name + '  Tilesize: ' + ts, 14, 44);
}

let last = performance.now();
function loop(t){
  const dt = (t-last)/1000;
  last = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
