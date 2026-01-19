import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import playerSheet from './assets/players/0.png'
import shiba00 from './assets/enemy/Shiba_Samurai_00.png'
import shiba01 from './assets/enemy/Shiba_Samurai_01.png'
import shiba02 from './assets/enemy/Shiba_Samurai_02.png'
import shiba03 from './assets/enemy/Shiba_Samurai_03.png'
import shiba04 from './assets/enemy/Shiba_Samurai_04.png'
import shiba05 from './assets/enemy/Shiba_Samurai_05.png'
import shiba06 from './assets/enemy/Shiba_Samurai_06.png'
import shiba07 from './assets/enemy/Shiba_Samurai_07.png'
import shiba08 from './assets/enemy/Shiba_Samurai_08.png'
import shiba09 from './assets/enemy/Shiba_Samurai_09.png'
import shiba10 from './assets/enemy/Shiba_Samurai_10.png'
import shiba11 from './assets/enemy/Shiba_Samurai_11.png'
import shiba12 from './assets/enemy/Shiba_Samurai_12.png'
import shiba13 from './assets/enemy/Shiba_Samurai_13.png'
import shiba14 from './assets/enemy/Shiba_Samurai_14.png'
import shiba15 from './assets/enemy/Shiba_Samurai_15.png'
import spiritBlue from './assets/enemy/Spirit_Blue.png'

const CANVAS_SIZE = { width: 960, height: 540 }
const MENU_ITEMS = ['Start', 'Options', 'Credits', 'Exit']
const PAUSE_ITEMS = ['Resume', 'Restart', 'Quit to Menu']
const GAMEOVER_ITEMS = ['Retry', 'Quit to Menu']
const ITEM_BAR = [
  { name: 'Pistol', effect: 'Basic weapon with steady fire.' },
  { name: 'Energy Orb', effect: 'Restores energy faster between shots.' },
  { name: 'Armor Plate', effect: 'Reduces incoming damage slightly.' },
]
const ITEM_BAR_HEIGHT =
  24 + 11 + ITEM_BAR.length * 28 + Math.max(0, ITEM_BAR.length - 1) * 8
const PLAYER_SHEET = {
  tile: 16,
  frames: 4,
  gapTiles: 1,
  blocks: [
    { bx: 0, by: 0 },
    { bx: 1, by: 0 },
    { bx: 2, by: 0 },
  ],
}
const ENEMY_SHEETS = {
  shibaFrames: [
    shiba00,
    shiba01,
    shiba02,
    shiba03,
    shiba04,
    shiba05,
    shiba06,
    shiba07,
    shiba08,
    shiba09,
    shiba10,
    shiba11,
    shiba12,
    shiba13,
    shiba14,
    shiba15,
  ],
  spirit: {
    src: spiritBlue,
    tile: 64,
    cols: 8,
    rows: 7,
  },
}
const CHARACTERS = [
  {
    name: 'Knight',
    color: '#4bb2ff',
    accent: '#d6f1ff',
    tagline: 'Balanced defender with steady fire.',
  },
  {
    name: 'Ranger',
    color: '#ff6b6b',
    accent: '#ffe1b3',
    tagline: 'Quick shooter with fast reactions.',
  },
  {
    name: 'Alchemist',
    color: '#7cde88',
    accent: '#e6ffe2',
    tagline: 'Control the room with odd mixtures.',
  },
]

const ROOM_OBSTACLES = [
  { x: 220, y: 150, w: 90, h: 70, type: 'crate' },
  { x: 650, y: 150, w: 90, h: 70, type: 'crate' },
  { x: 220, y: 330, w: 90, h: 70, type: 'crate' },
  { x: 650, y: 330, w: 90, h: 70, type: 'crate' },
  { x: 440, y: 230, w: 80, h: 80, type: 'pillar' },
]

const TILE_SIZE = 24
const ROOM_DIMENSIONS = { width: CANVAS_SIZE.width, height: CANVAS_SIZE.height }
const ROOM_GAP = 160
const CORRIDOR_WIDTH = 120
const DOOR_SIZE = CORRIDOR_WIDTH
const WALL_THICKNESS = 18
const TILE_PALETTE = {
  base: '#121725',
  baseAlt: '#1a2234',
  baseDark: '#0b0f1a',
  accent: '#212a3b',
}

const PIXEL_SPRITES = {
  playerFront: [
    '....XX....',
    '...XXXX...',
    '..XXXXXX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '.XX....XX.',
    '..X....X..',
  ],
  playerSide: [
    '....XX....',
    '...XXXX...',
    '..XXXXX...',
    '.XX.XX....',
    '.XXXXXX...',
    '.XX.XX....',
    '..XX......',
    '...X......',
  ],
  playerBack: [
    '....XX....',
    '...XXXX...',
    '..XXXXXX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '.X......X.',
  ],
  rangerFront: [
    '....XX....',
    '...X..X...',
    '..XXXXXX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX..XX...',
    '..XX..XX..',
    '.X......X.',
  ],
  rangerSide: [
    '....XX....',
    '...X..X...',
    '..XXXXX...',
    '.XX.XX....',
    '.XXXXXX...',
    '.XX..X....',
    '..XX......',
    '.X........',
  ],
  rangerBack: [
    '....XX....',
    '...X..X...',
    '..XXXXXX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX..XX...',
    '..XX..XX..',
    '..X....X..',
  ],
  alchemistFront: [
    '....XX....',
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...X..X...',
  ],
  alchemistSide: [
    '....XX....',
    '...XXXX...',
    '..XXX.....',
    '.XX.XX....',
    '.XXXXXX...',
    '.XX.XX....',
    '..XX......',
    '...X......',
  ],
  alchemistBack: [
    '....XX....',
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '..X....X..',
  ],
  runnerFront: [
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XX....XX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...X..X...',
    '..X....X..',
  ],
  runnerSide: [
    '...XXXX...',
    '..XX..X...',
    '.XX.XX....',
    '.XX....X..',
    '.XX.XX....',
    '..XX..X...',
    '...X......',
    '..X.......',
  ],
  runnerBack: [
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...X..X...',
    '..X....X..',
  ],
  shooterFront: [
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XXXX.XX..',
    '.XX.XXXX..',
    '..XX..XX..',
    '...X..X...',
    '..X....X..',
  ],
  shooterSide: [
    '...XXXX...',
    '..XX..X...',
    '.XX.XX....',
    '.XXXX.XX..',
    '.XX.XXX...',
    '..XX..X...',
    '...X......',
    '..X.......',
  ],
  shooterBack: [
    '...XXXX...',
    '..XX..XX..',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...X..X...',
    '..X....X..',
  ],
  bruteFront: [
    '..XXXXXX..',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '..X....X..',
  ],
  bruteSide: [
    '..XXXXXX..',
    '.XXXXXX...',
    '.XX.XX....',
    '.XXXXXX...',
    '.XX.XX....',
    '.XX.XX....',
    '..XX......',
    '..X.......',
  ],
  bruteBack: [
    '..XXXXXX..',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '..X....X..',
  ],
  slimeFront: [
    '..XXXXXX..',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX....XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...XXXX...',
  ],
  slimeSide: [
    '..XXXXXX..',
    '.XX.XXX...',
    '.XXXXXX...',
    '.XX..XX...',
    '.XXXXXX...',
    '.XX.XXX...',
    '..XX......',
    '...XXX....',
  ],
  slimeBack: [
    '..XXXXXX..',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '.XX.XX.XX.',
    '.XXXXXXXX.',
    '.XX.XX.XX.',
    '..XX..XX..',
    '...XXXX...',
  ],
  bossFront: [
    '..XXXXXXXX..',
    '.XX..XX..XX.',
    '.XXXXXXXXXX.',
    '.XX.XXXX.XX.',
    '.XX.XXXX.XX.',
    '.XXXXXXXXXX.',
    '.XX..XX..XX.',
    '..XX....XX..',
  ],
  bossSide: [
    '..XXXXXXXX..',
    '.XX..XX..XX.',
    '.XXXXXXX...',
    '.XX.XXXX...',
    '.XX.XXXX...',
    '.XXXXXXX...',
    '.XX..XX....',
    '..XX.......',
  ],
  bossBack: [
    '..XXXXXXXX..',
    '.XX..XX..XX.',
    '.XX.XXXX.XX.',
    '.XX.XXXX.XX.',
    '.XX.XXXX.XX.',
    '.XXXXXXXXXX.',
    '.XX..XX..XX.',
    '..XX....XX..',
  ],
}

const generateRandomLayout = (level) => {
  const baseRooms = 7 + level
  const roomCount = Math.min(12, Math.max(6, Math.floor(baseRooms + randomBetween(0, 4))))
  const directions = [
    { key: 'up', dx: 0, dy: -1 },
    { key: 'down', dx: 0, dy: 1 },
    { key: 'left', dx: -1, dy: 0 },
    { key: 'right', dx: 1, dy: 0 },
  ]

  const rooms = []
  const posToId = new Map()

  const addRoom = (gx, gy, type = 'normal') => {
    const id = `R${rooms.length}`
    rooms.push({ id, type, connections: {}, gx, gy })
    posToId.set(`${gx},${gy}`, id)
    return id
  }

  const startId = addRoom(0, 0, 'start')

  while (rooms.length < roomCount) {
    const base = rooms[Math.floor(Math.random() * rooms.length)]
    const dir = directions[Math.floor(Math.random() * directions.length)]
    const nx = base.gx + dir.dx
    const ny = base.gy + dir.dy
    const key = `${nx},${ny}`
    if (!posToId.has(key)) {
      addRoom(nx, ny)
    }
  }

  const getIdAt = (gx, gy) => posToId.get(`${gx},${gy}`)
  rooms.forEach((room) => {
    directions.forEach((dir) => {
      const neighbor = getIdAt(room.gx + dir.dx, room.gy + dir.dy)
      if (neighbor) {
        room.connections[dir.key] = neighbor
      }
    })
  })

  let bossId = startId
  let maxDist = -1
  rooms.forEach((room) => {
    const dist = Math.abs(room.gx) + Math.abs(room.gy)
    if (dist > maxDist) {
      maxDist = dist
      bossId = room.id
    }
  })
  rooms.forEach((room) => {
    if (room.id === bossId) room.type = 'boss'
  })

  return { start: startId, boss: bossId, rooms }
}

const createEnemyAt = (type, x, y) => {
  if (type === 'boss') {
    return {
      x,
      y,
      radius: 30,
      speed: 50,
      hp: 32,
      type: 'boss',
      shootTimer: randomBetween(0.6, 1.1),
      wobble: randomBetween(0, Math.PI * 2),
      facing: 'down',
      moveTimer: 0,
      isMoving: false,
      hitTimer: 0,
    }
  }
  const base = spawnEnemy()
  return { ...base, x, y }
}

const spawnRoomEnemies = (roomType, rect) => {
  if (roomType === 'start') return []
  if (roomType === 'boss') {
    return [createEnemyAt('boss', rect.x + rect.w / 2, rect.y + rect.h / 2 - 60)]
  }
  const count = Math.floor(randomBetween(4, 7))
  const enemies = []
  for (let i = 0; i < count; i += 1) {
    enemies.push(
      createEnemyAt(
        'normal',
        randomBetween(rect.x + 140, rect.x + rect.w - 140),
        randomBetween(rect.y + 140, rect.y + rect.h - 140),
      ),
    )
  }
  return enemies
}

const buildRoomWalls = (rect, connections) => {
  const walls = []
  const halfDoor = DOOR_SIZE / 2
  const topY = rect.y
  const bottomY = rect.y + rect.h - WALL_THICKNESS
  const leftX = rect.x
  const rightX = rect.x + rect.w - WALL_THICKNESS

  if (connections.up) {
    const gapLeft = rect.x + rect.w / 2 - halfDoor
    const gapRight = rect.x + rect.w / 2 + halfDoor
    walls.push({ x: leftX, y: topY, w: gapLeft - leftX, h: WALL_THICKNESS })
    walls.push({ x: gapRight, y: topY, w: rect.x + rect.w - gapRight, h: WALL_THICKNESS })
  } else {
    walls.push({ x: leftX, y: topY, w: rect.w, h: WALL_THICKNESS })
  }

  if (connections.down) {
    const gapLeft = rect.x + rect.w / 2 - halfDoor
    const gapRight = rect.x + rect.w / 2 + halfDoor
    walls.push({ x: leftX, y: bottomY, w: gapLeft - leftX, h: WALL_THICKNESS })
    walls.push({ x: gapRight, y: bottomY, w: rect.x + rect.w - gapRight, h: WALL_THICKNESS })
  } else {
    walls.push({ x: leftX, y: bottomY, w: rect.w, h: WALL_THICKNESS })
  }

  if (connections.left) {
    const gapTop = rect.y + rect.h / 2 - halfDoor
    const gapBottom = rect.y + rect.h / 2 + halfDoor
    walls.push({ x: leftX, y: rect.y, w: WALL_THICKNESS, h: gapTop - rect.y })
    walls.push({ x: leftX, y: gapBottom, w: WALL_THICKNESS, h: rect.y + rect.h - gapBottom })
  } else {
    walls.push({ x: leftX, y: rect.y, w: WALL_THICKNESS, h: rect.h })
  }

  if (connections.right) {
    const gapTop = rect.y + rect.h / 2 - halfDoor
    const gapBottom = rect.y + rect.h / 2 + halfDoor
    walls.push({ x: rightX, y: rect.y, w: WALL_THICKNESS, h: gapTop - rect.y })
    walls.push({ x: rightX, y: gapBottom, w: WALL_THICKNESS, h: rect.y + rect.h - gapBottom })
  } else {
    walls.push({ x: rightX, y: rect.y, w: WALL_THICKNESS, h: rect.h })
  }

  return walls.filter((wall) => wall.w > 0 && wall.h > 0)
}

const buildCorridorWalls = (corridor) => {
  const walls = []
  if (corridor.orientation === 'horizontal') {
    walls.push({
      x: corridor.x,
      y: corridor.y - WALL_THICKNESS,
      w: corridor.w,
      h: WALL_THICKNESS,
    })
    walls.push({
      x: corridor.x,
      y: corridor.y + corridor.h,
      w: corridor.w,
      h: WALL_THICKNESS,
    })
  } else {
    walls.push({
      x: corridor.x - WALL_THICKNESS,
      y: corridor.y,
      w: WALL_THICKNESS,
      h: corridor.h,
    })
    walls.push({
      x: corridor.x + corridor.w,
      y: corridor.y,
      w: WALL_THICKNESS,
      h: corridor.h,
    })
  }
  return walls
}

const buildFloor = (level) => {
  const layout = generateRandomLayout(level)
  const rooms = {}

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const corridors = []
  const corridorWalls = []

  layout.rooms.forEach((room) => {
    const grid = { gx: room.gx, gy: room.gy }
    const rect = {
      x: grid.gx * (ROOM_DIMENSIONS.width + ROOM_GAP),
      y: grid.gy * (ROOM_DIMENSIONS.height + ROOM_GAP),
      w: ROOM_DIMENSIONS.width,
      h: ROOM_DIMENSIONS.height,
    }
    minX = Math.min(minX, rect.x)
    minY = Math.min(minY, rect.y)
    maxX = Math.max(maxX, rect.x + rect.w)
    maxY = Math.max(maxY, rect.y + rect.h)

    rooms[room.id] = {
      ...room,
      grid,
      rect,
      obstacles: ROOM_OBSTACLES.map((obstacle) => ({
        ...obstacle,
        x: rect.x + obstacle.x,
        y: rect.y + obstacle.y,
      })),
      walls: buildRoomWalls(rect, room.connections),
      enemies: spawnRoomEnemies(room.type, rect),
      portalActive: false,
      portal: { x: rect.x + rect.w / 2, y: rect.y + 36 },
      active: false,
    }
  })

  layout.rooms.forEach((room) => {
    const rect = rooms[room.id].rect
    if (room.connections.right) {
      const next = rooms[room.connections.right]
      if (next && next.rect.x > rect.x) {
        const corridor = {
          orientation: 'horizontal',
          x: rect.x + rect.w,
          y: rect.y + rect.h / 2 - CORRIDOR_WIDTH / 2,
          w: next.rect.x - (rect.x + rect.w),
          h: CORRIDOR_WIDTH,
        }
        corridors.push(corridor)
        corridorWalls.push(...buildCorridorWalls(corridor))
      }
    }
    if (room.connections.down) {
      const next = rooms[room.connections.down]
      if (next && next.rect.y > rect.y) {
        const corridor = {
          orientation: 'vertical',
          x: rect.x + rect.w / 2 - CORRIDOR_WIDTH / 2,
          y: rect.y + rect.h,
          w: CORRIDOR_WIDTH,
          h: next.rect.y - (rect.y + rect.h),
        }
        corridors.push(corridor)
        corridorWalls.push(...buildCorridorWalls(corridor))
      }
    }
  })

  const padding = 120
  return {
    rooms,
    startRoomId: layout.start,
    bossRoomId: layout.boss,
    corridors,
    corridorWalls,
    bounds: {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    },
  }
}

const createGameState = (character) => {
  const floor = buildFloor(0)
  const startRoom = floor.rooms[floor.startRoomId]
  return {
    player: {
      x: startRoom.rect.x + startRoom.rect.w / 2,
      y: startRoom.rect.y + startRoom.rect.h / 2,
      speed: 270,
      radius: 14,
      hp: 6,
      maxHp: 6,
      energy: 100,
      maxEnergy: 100,
      cooldown: 0,
      invuln: 0,
      hitTimer: 0,
      facing: 'down',
      moveTimer: 0,
      color: character.color,
      accent: character.accent,
    },
    bullets: [],
    enemyBullets: [],
    particles: [],
    trails: [],
    hitBursts: [],
    score: 0,
    roomSeed: Math.random() * 1000,
    rooms: floor.rooms,
    floorIndex: 0,
    bossRoomId: floor.bossRoomId,
    corridors: floor.corridors,
    corridorWalls: floor.corridorWalls,
    worldBounds: floor.bounds,
  }
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

const randomBetween = (min, max) => min + Math.random() * (max - min)

const spawnEnemy = () => {
  const edge = Math.floor(Math.random() * 4)
  const padding = 30
  const position = { x: 0, y: 0 }
  if (edge === 0) {
    position.x = randomBetween(padding, CANVAS_SIZE.width - padding)
    position.y = padding
  } else if (edge === 1) {
    position.x = CANVAS_SIZE.width - padding
    position.y = randomBetween(padding, CANVAS_SIZE.height - padding)
  } else if (edge === 2) {
    position.x = randomBetween(padding, CANVAS_SIZE.width - padding)
    position.y = CANVAS_SIZE.height - padding
  } else {
    position.x = padding
    position.y = randomBetween(padding, CANVAS_SIZE.height - padding)
  }

  const roll = Math.random()
  const isShooter = roll > 0.62 && roll <= 0.86
  const isBrute = roll > 0.86
  const isSlime = roll <= 0.35
  return {
    ...position,
    radius: isBrute ? 18 : isShooter ? 14 : 12,
    speed: isBrute ? 60 : isShooter ? 70 : isSlime ? 75 : 95,
    hp: isBrute ? 7 : isShooter ? 4 : isSlime ? 3 : 3,
    type: isBrute ? 'brute' : isShooter ? 'shooter' : isSlime ? 'slime' : 'runner',
    shootTimer: randomBetween(0.8, 1.8),
    wobble: randomBetween(0, Math.PI * 2),
    facing: 'down',
    moveTimer: 0,
    hitTimer: 0,
  }
}

const resolveObstacleCollision = (entity, obstacle) => {
  const left = obstacle.x
  const right = obstacle.x + obstacle.w
  const top = obstacle.y
  const bottom = obstacle.y + obstacle.h
  const closestX = clamp(entity.x, left, right)
  const closestY = clamp(entity.y, top, bottom)
  const dx = entity.x - closestX
  const dy = entity.y - closestY
  const dist = Math.hypot(dx, dy)
  if (dist < entity.radius) {
    const overlap = entity.radius - dist
    const pushX = dist === 0 ? 1 : dx / dist
    const pushY = dist === 0 ? 0 : dy / dist
    entity.x += pushX * overlap
    entity.y += pushY * overlap
  }
}

const drawPixelSprite = (ctx, sprite, x, y, size, colors, flipX = false) => {
  const pixel = size / sprite.length
  for (let row = 0; row < sprite.length; row += 1) {
    for (let col = 0; col < sprite[row].length; col += 1) {
      const cell = sprite[row][col]
      if (cell === '.') continue
      const color = cell === 'X' ? colors.primary : colors.secondary
      const drawX = flipX ? x + (sprite[row].length - col - 1) * pixel : x + col * pixel
      ctx.fillStyle = color
      ctx.fillRect(drawX, y + row * pixel, pixel, pixel)
    }
  }
}

const facingFromVector = (x, y, previous) => {
  if (Math.abs(x) > Math.abs(y)) {
    return x > 0 ? 'right' : 'left'
  }
  if (Math.abs(y) > 0) {
    return y > 0 ? 'down' : 'up'
  }
  return previous
}

const getPlayerSprite = (facing, characterIndex) => {
  const base =
    characterIndex === 1 ? 'ranger' : characterIndex === 2 ? 'alchemist' : 'player'
  if (facing === 'up') return PIXEL_SPRITES[`${base}Back`]
  if (facing === 'down') return PIXEL_SPRITES[`${base}Front`]
  return PIXEL_SPRITES[`${base}Side`]
}

const getPlayerSheetFrame = (characterIndex, facing, frameIndex) => {
  const block = PLAYER_SHEET.blocks[characterIndex] || PLAYER_SHEET.blocks[0]
  const tile = PLAYER_SHEET.tile
  const blockSize = PLAYER_SHEET.frames * tile
  const gap = PLAYER_SHEET.gapTiles * tile
  const startX = gap + block.bx * (blockSize + gap)
  const startY = gap + block.by * (blockSize + gap)
  const row =
    facing === 'down' ? 0 : facing === 'left' ? 1 : facing === 'right' ? 2 : 3
  return {
    sx: startX + frameIndex * tile,
    sy: startY + row * tile,
    sw: tile,
    sh: tile,
  }
}

const getEnemySprite = (facing, type) => {
  const base =
    type === 'boss'
      ? 'boss'
      : type === 'brute'
        ? 'brute'
        : type === 'slime'
          ? 'slime'
          : type === 'shooter'
            ? 'shooter'
            : 'runner'
  if (facing === 'up') return PIXEL_SPRITES[`${base}Back`]
  if (facing === 'down') return PIXEL_SPRITES[`${base}Front`]
  return PIXEL_SPRITES[`${base}Side`]
}

const getSpiritFrame = (frameIndex) => {
  const tile = ENEMY_SHEETS.spirit.tile
  const col = frameIndex % ENEMY_SHEETS.spirit.cols
  return {
    sx: col * tile,
    sy: 0,
    sw: tile,
    sh: tile,
  }
}

const drawShadow = (ctx, x, y, radius) => {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
  ctx.beginPath()
  ctx.ellipse(x, y + radius * 0.85, radius * 0.9, radius * 0.45, 0, 0, Math.PI * 2)
  ctx.fill()
}

function App() {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const inputRef = useRef({ keys: new Set(), lastShot: 0 })
  const gameRef = useRef(createGameState(CHARACTERS[0]))
  const playerSheetRef = useRef(null)
  const enemyAssetsRef = useRef({ shiba: [], spirit: null })
  const sceneRef = useRef('menu')
  const menuIndexRef = useRef(0)
  const pauseIndexRef = useRef(0)
  const characterIndexRef = useRef(0)
  const portalIndexRef = useRef(0)
  const portalMenuRef = useRef(false)
  const [scene, setScene] = useState('menu')
  const [menuIndex, setMenuIndex] = useState(0)
  const [pauseIndex, setPauseIndex] = useState(0)
  const [characterIndex, setCharacterIndex] = useState(0)
  const [portalIndex, setPortalIndex] = useState(0)
  const [portalMenuOpen, setPortalMenuOpen] = useState(false)

  useEffect(() => {
    sceneRef.current = scene
  }, [scene])

  useEffect(() => {
    menuIndexRef.current = menuIndex
  }, [menuIndex])

  useEffect(() => {
    pauseIndexRef.current = pauseIndex
  }, [pauseIndex])

  useEffect(() => {
    characterIndexRef.current = characterIndex
  }, [characterIndex])

  useEffect(() => {
    portalIndexRef.current = portalIndex
  }, [portalIndex])

  useEffect(() => {
    portalMenuRef.current = portalMenuOpen
  }, [portalMenuOpen])

  const startGame = () => {
    gameRef.current = createGameState(CHARACTERS[characterIndexRef.current])
    setPortalMenuOpen(false)
    setPortalIndex(0)
    setScene('playing')
  }

  const resetToMenu = () => {
    setScene('menu')
    setMenuIndex(0)
    setPauseIndex(0)
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key } = event
      const currentScene = sceneRef.current
      const isArrow = key.startsWith('Arrow')

      if (isArrow || key === 'Enter' || key === 'Escape') {
        event.preventDefault()
      }

      if (currentScene === 'playing') {
        if (portalMenuRef.current) {
          if (event.repeat) return
          if (key === 'ArrowUp' || key === 'ArrowLeft') {
            setPortalIndex((prev) => (prev - 1 + 2) % 2)
            return
          }
          if (key === 'ArrowDown' || key === 'ArrowRight') {
            setPortalIndex((prev) => (prev + 1) % 2)
            return
          }
          if (key === 'Enter') {
            const selection = portalIndexRef.current
            if (selection === 0) {
              advanceFloor()
            }
            if (selection === 1) {
              setPortalMenuOpen(false)
            }
          }
          if (key === 'Escape') {
            setPortalMenuOpen(false)
          }
          return
        }
        if (key === 'Escape') {
          setScene('paused')
          setPauseIndex(0)
          return
        }
        inputRef.current.keys.add(key)
        return
      }

      if (currentScene === 'paused') {
        if (event.repeat) return
        if (key === 'Escape') {
          setScene('playing')
          return
        }
        if (key === 'ArrowUp' || key === 'ArrowLeft') {
          setPauseIndex((prev) => (prev - 1 + PAUSE_ITEMS.length) % PAUSE_ITEMS.length)
          return
        }
        if (key === 'ArrowDown' || key === 'ArrowRight') {
          setPauseIndex((prev) => (prev + 1) % PAUSE_ITEMS.length)
          return
        }
        if (key === 'Enter') {
          const selection = pauseIndexRef.current
          if (selection === 0) setScene('playing')
          if (selection === 1) startGame()
          if (selection === 2) resetToMenu()
        }
        return
      }

      if (event.repeat) return

      if (currentScene === 'menu') {
        if (key === 'ArrowUp' || key === 'ArrowLeft') {
          setMenuIndex((prev) => (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length)
          return
        }
        if (key === 'ArrowDown' || key === 'ArrowRight') {
          setMenuIndex((prev) => (prev + 1) % MENU_ITEMS.length)
          return
        }
        if (key === 'Enter') {
          const selection = menuIndexRef.current
          if (selection === 0) setScene('character')
          if (selection === 1) setScene('options')
          if (selection === 2) setScene('credits')
          if (selection === 3) setScene('exit')
        }
        if (key === 'Escape') setScene('exit')
        return
      }

      if (currentScene === 'character') {
        if (key === 'ArrowLeft' || key === 'ArrowUp') {
          setCharacterIndex((prev) => (prev - 1 + CHARACTERS.length) % CHARACTERS.length)
          return
        }
        if (key === 'ArrowRight' || key === 'ArrowDown') {
          setCharacterIndex((prev) => (prev + 1) % CHARACTERS.length)
          return
        }
        if (key === 'Enter') startGame()
        if (key === 'Escape') resetToMenu()
        return
      }

      if (currentScene === 'options' || currentScene === 'credits') {
        if (key === 'Enter' || key === 'Escape') resetToMenu()
        return
      }

      if (currentScene === 'gameover') {
        if (key === 'ArrowUp' || key === 'ArrowLeft') {
          setPauseIndex((prev) => (prev - 1 + GAMEOVER_ITEMS.length) % GAMEOVER_ITEMS.length)
          return
        }
        if (key === 'ArrowDown' || key === 'ArrowRight') {
          setPauseIndex((prev) => (prev + 1) % GAMEOVER_ITEMS.length)
          return
        }
        if (key === 'Enter') {
          const selection = pauseIndexRef.current
          if (selection === 0) startGame()
          if (selection === 1) resetToMenu()
        }
        if (key === 'Escape') resetToMenu()
        return
      }

      if (currentScene === 'exit') {
        if (key === 'Enter' || key === 'Escape') resetToMenu()
      }
    }

    const handleKeyUp = (event) => {
      if (sceneRef.current !== 'playing') return
      inputRef.current.keys.delete(event.key)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  const advanceFloor = () => {
    const state = gameRef.current
    const nextFloorIndex = state.floorIndex + 1
    const nextFloor = buildFloor(nextFloorIndex)
    const startRoom = nextFloor.rooms[nextFloor.startRoomId]
    gameRef.current = {
      ...state,
      bullets: [],
      enemyBullets: [],
      particles: [],
      trails: [],
      hitBursts: [],
      rooms: nextFloor.rooms,
      floorIndex: nextFloorIndex,
      bossRoomId: nextFloor.bossRoomId,
      corridors: nextFloor.corridors,
      corridorWalls: nextFloor.corridorWalls,
      worldBounds: nextFloor.bounds,
      player: {
        ...state.player,
        x: startRoom.rect.x + startRoom.rect.w / 2,
        y: startRoom.rect.y + startRoom.rect.h / 2,
        energy: state.player.maxEnergy,
        hp: state.player.maxHp,
      },
    }
    setPortalMenuOpen(false)
    setPortalIndex(0)
  }

  useEffect(() => {
    const image = new Image()
    image.src = playerSheet
    image.onload = () => {
      playerSheetRef.current = image
    }
  }, [])

  useEffect(() => {
    const shibaImages = []
    ENEMY_SHEETS.shibaFrames.forEach((src, index) => {
      const image = new Image()
      image.src = src
      image.onload = () => {
        shibaImages[index] = image
        enemyAssetsRef.current.shiba = shibaImages
      }
    })
    const spirit = new Image()
    spirit.src = ENEMY_SHEETS.spirit.src
    spirit.onload = () => {
      enemyAssetsRef.current.spirit = spirit
    }
  }, [])


  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let lastTime = performance.now()

    const loop = (time) => {
      const delta = Math.min(0.05, (time - lastTime) / 1000)
      lastTime = time

      updateGame(delta)
      renderGame(context)

      animationRef.current = requestAnimationFrame(loop)
    }

    animationRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animationRef.current)
  }, [])


  const updateGame = (delta) => {
    if (sceneRef.current !== 'playing') return

    const state = gameRef.current
    const player = state.player
    const input = inputRef.current
    const bossRoom = state.rooms[state.bossRoomId]

    if (bossRoom.portalActive) {
      const portalDistance = distance(player, bossRoom.portal)
      if (portalDistance < 42 && !portalMenuRef.current) {
        setPortalMenuOpen(true)
      }
      if (portalDistance >= 52 && portalMenuRef.current) {
        setPortalMenuOpen(false)
      }
    }

    if (portalMenuRef.current) {
      player.cooldown = Math.max(0, player.cooldown - delta)
      player.invuln = Math.max(0, player.invuln - delta)
      player.hitTimer = Math.max(0, player.hitTimer - delta)
      return
    }

    player.invuln = Math.max(0, player.invuln - delta)
    player.cooldown = Math.max(0, player.cooldown - delta)
    player.hitTimer = Math.max(0, player.hitTimer - delta)

    const moveX =
      (input.keys.has('d') || input.keys.has('D') ? 1 : 0) -
      (input.keys.has('a') || input.keys.has('A') ? 1 : 0)
    const moveY =
      (input.keys.has('s') || input.keys.has('S') ? 1 : 0) -
      (input.keys.has('w') || input.keys.has('W') ? 1 : 0)

    player.isMoving = moveX !== 0 || moveY !== 0

    if (player.isMoving) {
      const length = Math.hypot(moveX, moveY) || 1
      player.x += (moveX / length) * player.speed * delta
      player.y += (moveY / length) * player.speed * delta
      player.facing = facingFromVector(moveX, moveY, player.facing)
      player.moveTimer += delta * 8
      if (Math.random() < 0.4) {
        state.trails.push({
          x: player.x + randomBetween(-6, 6),
          y: player.y + 12,
          ttl: 0.25,
          color: '#6d7891',
        })
      }
    }

    player.x = clamp(player.x, state.worldBounds.minX, state.worldBounds.maxX)
    player.y = clamp(player.y, state.worldBounds.minY, state.worldBounds.maxY)

    Object.values(state.rooms).forEach((room) => {
      room.obstacles.forEach((obstacle) => resolveObstacleCollision(player, obstacle))
      room.walls.forEach((wall) => resolveObstacleCollision(player, wall))
    })
    state.corridorWalls.forEach((wall) => resolveObstacleCollision(player, wall))

    const shootDirection = (() => {
      if (input.keys.has('ArrowUp')) return { x: 0, y: -1 }
      if (input.keys.has('ArrowDown')) return { x: 0, y: 1 }
      if (input.keys.has('ArrowLeft')) return { x: -1, y: 0 }
      if (input.keys.has('ArrowRight')) return { x: 1, y: 0 }
      return null
    })()

    player.energy = clamp(player.energy + delta * 18, 0, player.maxEnergy)

    if (shootDirection && player.cooldown <= 0 && player.energy >= 8) {
      player.facing = facingFromVector(shootDirection.x, shootDirection.y, player.facing)
      const bulletSpeed = 360
      const spread = randomBetween(-0.05, 0.05)
      const spreadX = shootDirection.x * Math.cos(spread) - shootDirection.y * Math.sin(spread)
      const spreadY = shootDirection.x * Math.sin(spread) + shootDirection.y * Math.cos(spread)
      state.bullets.push({
        x: player.x + shootDirection.x * 18,
        y: player.y + shootDirection.y * 18,
        vx: spreadX * bulletSpeed,
        vy: spreadY * bulletSpeed,
        radius: 4,
        ttl: 0.9,
      })
      player.cooldown = 0.18
      player.energy -= 8
    }

    state.bullets.forEach((bullet) => {
      bullet.x += bullet.vx * delta
      bullet.y += bullet.vy * delta
      bullet.ttl -= delta
      state.trails.push({
        x: bullet.x,
        y: bullet.y,
        ttl: 0.2,
        color: '#ffe7aa',
      })
    })
    state.enemyBullets.forEach((bullet) => {
      bullet.x += bullet.vx * delta
      bullet.y += bullet.vy * delta
      bullet.ttl -= delta
      state.trails.push({
        x: bullet.x,
        y: bullet.y,
        ttl: 0.2,
        color: '#ff9a9a',
      })
    })

    state.bullets = state.bullets.filter(
      (bullet) =>
        bullet.x > state.worldBounds.minX &&
        bullet.x < state.worldBounds.maxX &&
        bullet.y > state.worldBounds.minY &&
        bullet.y < state.worldBounds.maxY &&
        bullet.ttl > 0,
    )
    state.enemyBullets = state.enemyBullets.filter(
      (bullet) =>
        bullet.x > state.worldBounds.minX &&
        bullet.x < state.worldBounds.maxX &&
        bullet.y > state.worldBounds.minY &&
        bullet.y < state.worldBounds.maxY &&
        bullet.ttl > 0,
    )

    Object.values(state.rooms).forEach((room) => {
      const activeMargin = 120
      const withinX =
        player.x > room.rect.x - activeMargin && player.x < room.rect.x + room.rect.w + activeMargin
      const withinY =
        player.y > room.rect.y - activeMargin && player.y < room.rect.y + room.rect.h + activeMargin
      room.active = withinX && withinY

      if (!room.active) return

      room.enemies.forEach((enemy) => {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x)
        enemy.wobble += delta * 3
      const sway = Math.sin(enemy.wobble) * 0.35
      enemy.x += Math.cos(angle + sway) * enemy.speed * delta
      enemy.y += Math.sin(angle + sway) * enemy.speed * delta
      enemy.facing = facingFromVector(player.x - enemy.x, player.y - enemy.y, enemy.facing)
      enemy.moveTimer += delta * 6
      enemy.hitTimer = Math.max(0, enemy.hitTimer - delta)

      if (enemy.type === 'shooter') {
        enemy.shootTimer -= delta
        if (enemy.shootTimer <= 0) {
          const bulletSpeed = 220
          state.enemyBullets.push({
            x: enemy.x,
            y: enemy.y,
            vx: Math.cos(angle) * bulletSpeed,
            vy: Math.sin(angle) * bulletSpeed,
            radius: 5,
            ttl: 1.1,
          })
          enemy.shootTimer = randomBetween(1.1, 2)
        }
      }

      if (enemy.type === 'boss') {
        enemy.shootTimer -= delta
        if (enemy.shootTimer <= 0) {
          const bulletSpeed = 180
          const spreadCount = 6
          for (let i = 0; i < spreadCount; i += 1) {
            const offset = (Math.PI * 2 * i) / spreadCount
            state.enemyBullets.push({
              x: enemy.x,
              y: enemy.y,
              vx: Math.cos(offset) * bulletSpeed,
              vy: Math.sin(offset) * bulletSpeed,
              radius: 6,
              ttl: 1.3,
            })
          }
          enemy.shootTimer = randomBetween(1.2, 1.8)
        }
      }
      })
    })

    Object.values(state.rooms).forEach((room) => {
      if (!room.active) return
      for (let i = room.enemies.length - 1; i >= 0; i -= 1) {
        const enemy = room.enemies[i]
        for (let j = state.bullets.length - 1; j >= 0; j -= 1) {
          const bullet = state.bullets[j]
          if (distance(enemy, bullet) < enemy.radius + bullet.radius) {
            enemy.hp -= 1
            enemy.hitTimer = 0.3
            state.bullets.splice(j, 1)
            state.particles.push({
              x: bullet.x,
              y: bullet.y,
              ttl: 0.3,
            })
            state.hitBursts.push({
              x: enemy.x,
              y: enemy.y,
              ttl: 0.25,
            })
            if (enemy.hp <= 0) {
              room.enemies.splice(i, 1)
              state.score += 1
            }
            break
          }
        }
      }
    })

    state.enemyBullets.forEach((bullet, index) => {
      if (distance(bullet, player) < bullet.radius + player.radius && player.invuln <= 0) {
        player.hp -= 1
        player.invuln = 1
        player.hitTimer = 0.4
        state.enemyBullets.splice(index, 1)
        state.hitBursts.push({
          x: player.x,
          y: player.y,
          ttl: 0.35,
        })
      }
    })

    Object.values(state.rooms).forEach((room) => {
      if (!room.active) return
      room.enemies.forEach((enemy) => {
        if (distance(enemy, player) < enemy.radius + player.radius && player.invuln <= 0) {
          player.hp -= 1
          player.invuln = 1
          player.hitTimer = 0.4
          state.hitBursts.push({
            x: player.x,
            y: player.y,
            ttl: 0.35,
          })
        }
      })
    })

    state.particles.forEach((particle) => {
      particle.ttl -= delta
    })
    state.particles = state.particles.filter((particle) => particle.ttl > 0)

    state.trails.forEach((trail) => {
      trail.ttl -= delta
    })
    state.trails = state.trails.filter((trail) => trail.ttl > 0)

    state.hitBursts.forEach((burst) => {
      burst.ttl -= delta
    })
    state.hitBursts = state.hitBursts.filter((burst) => burst.ttl > 0)

    if (!bossRoom.portalActive) {
      const bossAlive = bossRoom.enemies.some((enemy) => enemy.type === 'boss')
      if (!bossAlive) {
        bossRoom.portalActive = true
      }
    }

    if (player.hp <= 0) {
      setScene('gameover')
      setPauseIndex(0)
    }
  }

  const renderGame = (ctx) => {
    ctx.clearRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    const state = gameRef.current
    const camera = {
      x: state.player.x - CANVAS_SIZE.width / 2,
      y: state.player.y - CANVAS_SIZE.height / 2,
    }
    drawBackground(ctx)
    ctx.save()
    ctx.translate(-camera.x, -camera.y)
    drawWorld(ctx, state)

    const currentScene = sceneRef.current
    if (currentScene === 'playing' || currentScene === 'paused' || currentScene === 'gameover') {
      drawObstacles(ctx, state)
      drawEntities(ctx, state)
      ctx.restore()
      drawUI(ctx, state)
      if (currentScene === 'paused') drawPauseOverlay(ctx)
      if (currentScene === 'gameover') drawGameOverOverlay(ctx, state)
    } else {
      ctx.restore()
      drawMenuBackdrop(ctx)
    }
  }

  const drawBackground = (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_SIZE.height)
    gradient.addColorStop(0, '#151923')
    gradient.addColorStop(1, '#0d111a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
  }

  const drawWorld = (ctx, state) => {
    state.corridors.forEach((corridor) => {
      ctx.fillStyle = '#151c2a'
      ctx.fillRect(corridor.x, corridor.y, corridor.w, corridor.h)
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'
      ctx.strokeRect(corridor.x, corridor.y, corridor.w, corridor.h)
    })
    Object.values(state.rooms).forEach((room) => {
      drawRoom(ctx, room)
      drawWalls(ctx, room.walls)
      drawDoors(ctx, room)
    })
    drawWalls(ctx, state.corridorWalls)
  }

  const drawRoom = (ctx, room) => {
    const { rect } = room
    for (let y = rect.y; y < rect.y + rect.h; y += TILE_SIZE) {
      for (let x = rect.x; x < rect.x + rect.w; x += TILE_SIZE) {
        const variant = (Math.floor(x / TILE_SIZE) + Math.floor(y / TILE_SIZE)) % 3
        ctx.fillStyle =
          variant === 0
            ? TILE_PALETTE.base
            : variant === 1
              ? TILE_PALETTE.baseAlt
              : TILE_PALETTE.baseDark
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
        if (variant === 1) {
          ctx.fillStyle = TILE_PALETTE.accent
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8)
        }
      }
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 2
    ctx.strokeRect(rect.x + 12, rect.y + 12, rect.w - 24, rect.h - 24)
  }

  const drawWalls = (ctx, walls) => {
    walls.forEach((wall) => {
      ctx.fillStyle = '#0c111b'
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h)
    })
  }

  const drawDoors = (ctx, room) => {
    ctx.fillStyle = '#2b364a'
    if (room.connections.up) {
      ctx.fillRect(
        room.rect.x + room.rect.w / 2 - DOOR_SIZE / 2,
        room.rect.y + 8,
        DOOR_SIZE,
        16,
      )
    }
    if (room.connections.down) {
      ctx.fillRect(
        room.rect.x + room.rect.w / 2 - DOOR_SIZE / 2,
        room.rect.y + room.rect.h - 24,
        DOOR_SIZE,
        16,
      )
    }
    if (room.connections.left) {
      ctx.fillRect(
        room.rect.x + 8,
        room.rect.y + room.rect.h / 2 - DOOR_SIZE / 2,
        16,
        DOOR_SIZE,
      )
    }
    if (room.connections.right) {
      ctx.fillRect(
        room.rect.x + room.rect.w - 24,
        room.rect.y + room.rect.h / 2 - DOOR_SIZE / 2,
        16,
        DOOR_SIZE,
      )
    }
  }

  const drawMenuBackdrop = (ctx) => {
    ctx.save()
    ctx.globalAlpha = 0.3
    ctx.fillStyle = '#0f131c'
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    ctx.restore()
  }

  const drawObstacles = (ctx, state) => {
    Object.values(state.rooms).forEach((room) => {
      room.obstacles.forEach((obstacle) => {
        if (obstacle.type === 'pillar') {
          ctx.fillStyle = '#30384b'
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h)
          ctx.fillStyle = '#49506a'
          ctx.fillRect(obstacle.x + 8, obstacle.y + 8, obstacle.w - 16, obstacle.h - 16)
          ctx.fillStyle = '#23293a'
          ctx.fillRect(obstacle.x + 16, obstacle.y + 16, obstacle.w - 32, obstacle.h - 32)
        } else {
          ctx.fillStyle = '#2a3142'
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h)
          ctx.fillStyle = '#3b465f'
          ctx.fillRect(obstacle.x + 6, obstacle.y + 6, obstacle.w - 12, obstacle.h - 12)
          ctx.fillStyle = '#1a2234'
          ctx.fillRect(obstacle.x + 14, obstacle.y + 14, obstacle.w - 28, obstacle.h - 28)
        }
      })
    })
  }

  const drawEntities = (ctx, state) => {
    state.trails.forEach((trail) => {
      ctx.fillStyle = trail.color
      ctx.globalAlpha = Math.min(1, trail.ttl / 0.2)
      ctx.fillRect(trail.x - 2, trail.y - 2, 4, 4)
      ctx.globalAlpha = 1
    })

    state.bullets.forEach((bullet) => {
      ctx.fillStyle = '#ffe39a'
      ctx.beginPath()
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 227, 154, 0.6)'
      ctx.fillRect(bullet.x - 6, bullet.y - 1, 12, 2)
    })

    state.enemyBullets.forEach((bullet) => {
      ctx.fillStyle = '#ff7f7f'
      ctx.beginPath()
      ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 120, 120, 0.5)'
      ctx.fillRect(bullet.x - 6, bullet.y - 1, 12, 2)
    })

    Object.values(state.rooms).forEach((room) => {
      room.enemies.forEach((enemy) => {
        drawShadow(ctx, enemy.x, enemy.y, enemy.radius)
        const bob = Math.sin(enemy.moveTimer) * 2
        const spriteSize = enemy.type === 'boss' ? enemy.radius * 2.6 : enemy.radius * 2.4
        const spriteX = enemy.x - spriteSize / 2
        const spriteY = enemy.y - spriteSize / 2 + bob
        const shibaFrames = enemyAssetsRef.current.shiba
        const spiritSheet = enemyAssetsRef.current.spirit
        const frameIndex = Math.floor(enemy.moveTimer) % ENEMY_SHEETS.shibaFrames.length

        if (enemy.type === 'boss' && spiritSheet) {
          const spiritFrame = getSpiritFrame(Math.floor(enemy.moveTimer) % ENEMY_SHEETS.spirit.cols)
          ctx.save()
          ctx.imageSmoothingEnabled = false
          if (enemy.hitTimer > 0) ctx.globalAlpha = 0.85
          ctx.drawImage(
            spiritSheet,
            spiritFrame.sx,
            spiritFrame.sy,
            spiritFrame.sw,
            spiritFrame.sh,
            spriteX,
            spriteY,
            spriteSize,
            spriteSize,
          )
          ctx.restore()
        } else if (shibaFrames.length) {
          const image = shibaFrames[frameIndex % shibaFrames.length]
          if (image) {
            ctx.save()
            ctx.imageSmoothingEnabled = false
            if (enemy.hitTimer > 0) ctx.globalAlpha = 0.85
            ctx.drawImage(image, spriteX, spriteY, spriteSize, spriteSize)
            ctx.restore()
          }
        } else {
          const palette =
            enemy.type === 'shooter'
              ? { primary: '#ff9852', secondary: '#ffe0c2' }
              : enemy.type === 'brute'
                ? { primary: '#ff5e6c', secondary: '#ffd1d7' }
                : enemy.type === 'slime'
                  ? { primary: '#7ce29b', secondary: '#d9ffe7' }
                  : enemy.type === 'boss'
                    ? { primary: '#b06bff', secondary: '#f0d6ff' }
                  : { primary: '#e65f5f', secondary: '#ffd0d0' }
          const hitPalette =
            enemy.hitTimer > 0
              ? { primary: '#ffd3d3', secondary: '#ffffff' }
              : palette
          const sprite = getEnemySprite(enemy.facing, enemy.type)
          drawPixelSprite(
            ctx,
            sprite,
            spriteX,
            spriteY,
            spriteSize,
            hitPalette,
            enemy.facing === 'left',
          )
        }

        if (enemy.hitTimer > 0) {
          ctx.globalAlpha = 0.5
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 2
          ctx.strokeRect(spriteX + 4, spriteY + 4, spriteSize - 8, spriteSize - 8)
          ctx.globalAlpha = 1
        }
      })
    })

    const player = state.player
    drawShadow(ctx, player.x, player.y, player.radius)
    const playerBob = Math.sin(player.moveTimer) * 2
    const playerSpriteSize = player.radius * 2.6
    const playerSpriteX = player.x - playerSpriteSize / 2
    const playerSpriteY = player.y - playerSpriteSize / 2 + playerBob
    const jitter = player.hitTimer > 0 ? Math.sin(player.hitTimer * 50) * 1.5 : 0
    const frameIndex = player.isMoving ? Math.floor(player.moveTimer) % PLAYER_SHEET.frames : 0
    const sheet = playerSheetRef.current
    if (sheet) {
      const frame = getPlayerSheetFrame(characterIndexRef.current, player.facing, frameIndex)
      ctx.save()
      if (player.hitTimer > 0) {
        ctx.globalAlpha = 0.85
      }
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(
        sheet,
        frame.sx,
        frame.sy,
        frame.sw,
        frame.sh,
        playerSpriteX + jitter,
        playerSpriteY + jitter,
        playerSpriteSize,
        playerSpriteSize,
      )
      ctx.restore()
    } else {
      const sprite = getPlayerSprite(player.facing, characterIndexRef.current)
      const basePalette = { primary: player.color, secondary: player.accent }
      const hitPalette =
        player.hitTimer > 0 ? { primary: '#ffd5d5', secondary: '#ffffff' } : basePalette
      drawPixelSprite(
        ctx,
        sprite,
        playerSpriteX + jitter,
        playerSpriteY + jitter,
        playerSpriteSize,
        hitPalette,
        player.facing === 'left',
      )
    }

    if (player.invuln > 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2)
      ctx.stroke()
    }

    state.particles.forEach((particle) => {
      ctx.fillStyle = `rgba(255, 230, 150, ${particle.ttl / 0.3})`
      ctx.fillRect(particle.x - 3, particle.y - 3, 6, 6)
    })

    state.hitBursts.forEach((burst) => {
      const alpha = burst.ttl / 0.35
      ctx.strokeStyle = `rgba(255, 231, 165, ${alpha})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(burst.x, burst.y, 16 * (1 - alpha) + 6, 0, Math.PI * 2)
      ctx.stroke()
    })

    const bossRoom = state.rooms[state.bossRoomId]
    if (bossRoom.portalActive) {
      const pulse = 0.7 + Math.sin(performance.now() / 200) * 0.2
      ctx.fillStyle = `rgba(138, 212, 255, ${pulse})`
      ctx.beginPath()
      ctx.arc(bossRoom.portal.x, bossRoom.portal.y, 18, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(bossRoom.portal.x, bossRoom.portal.y, 26, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  const drawUI = (ctx, state) => {
    const player = state.player
    ctx.fillStyle = '#0f141d'
    ctx.fillRect(20, 20, 160, 64)
    ctx.fillStyle = '#2b3140'
    ctx.fillRect(24, 24, 152, 56)

    for (let i = 0; i < player.maxHp; i += 1) {
      const x = 34 + i * 20
      const y = 38
      ctx.fillStyle = i < player.hp ? '#ff5f6d' : '#4c5161'
      ctx.fillRect(x, y, 14, 14)
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(x + 2, y + 2, 10, 10)
    }

    ctx.fillStyle = '#101826'
    ctx.fillRect(34, 58, 120, 10)
    ctx.fillStyle = '#56d6ff'
    ctx.fillRect(34, 58, (player.energy / player.maxEnergy) * 120, 10)

    ctx.fillStyle = '#d8e3ff'
    ctx.font = '12px "Press Start 2P", sans-serif'
    ctx.fillText(`Score ${state.score}`, 24, 100)
    ctx.fillText(`Floor ${state.floorIndex + 1}`, 24, 116)

    drawMinimap(ctx, state)
  }

  const drawMinimap = (ctx, state) => {
    const mapWidth = 150
    const mapHeight = 120
    const mapX = CANVAS_SIZE.width - mapWidth - 24
    const mapY = 20 + ITEM_BAR_HEIGHT + 16

    ctx.fillStyle = 'rgba(10, 14, 22, 0.85)'
    ctx.fillRect(mapX, mapY, mapWidth, mapHeight)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.strokeRect(mapX, mapY, mapWidth, mapHeight)

    const rooms = Object.values(state.rooms)
    const minGX = Math.min(...rooms.map((room) => room.grid.gx))
    const maxGX = Math.max(...rooms.map((room) => room.grid.gx))
    const minGY = Math.min(...rooms.map((room) => room.grid.gy))
    const maxGY = Math.max(...rooms.map((room) => room.grid.gy))

    const spanX = Math.max(1, maxGX - minGX + 1)
    const spanY = Math.max(1, maxGY - minGY + 1)
    const cellSize = Math.min(mapWidth / spanX, mapHeight / spanY) * 0.7
    const paddingX = (mapWidth - spanX * cellSize) / 2
    const paddingY = (mapHeight - spanY * cellSize) / 2

    const currentRoom = rooms.find(
      (room) =>
        state.player.x >= room.rect.x &&
        state.player.x <= room.rect.x + room.rect.w &&
        state.player.y >= room.rect.y &&
        state.player.y <= room.rect.y + room.rect.h,
    )

    rooms.forEach((room) => {
      const cx = mapX + paddingX + (room.grid.gx - minGX) * cellSize
      const cy = mapY + paddingY + (room.grid.gy - minGY) * cellSize
      ctx.fillStyle = room.type === 'boss' ? '#b06bff' : '#394057'
      ctx.fillRect(cx, cy, cellSize, cellSize)
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'
      ctx.strokeRect(cx, cy, cellSize, cellSize)
    })

    rooms.forEach((room) => {
      const cx = mapX + paddingX + (room.grid.gx - minGX) * cellSize + cellSize / 2
      const cy = mapY + paddingY + (room.grid.gy - minGY) * cellSize + cellSize / 2
      Object.entries(room.connections).forEach(([direction, target]) => {
        const targetRoom = state.rooms[target]
        if (!targetRoom) return
        const tx =
          mapX + paddingX + (targetRoom.grid.gx - minGX) * cellSize + cellSize / 2
        const ty =
          mapY + paddingY + (targetRoom.grid.gy - minGY) * cellSize + cellSize / 2
        ctx.strokeStyle = 'rgba(200, 210, 255, 0.35)'
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(tx, ty)
        ctx.stroke()
      })
    })

    if (currentRoom) {
      const cx = mapX + paddingX + (currentRoom.grid.gx - minGX) * cellSize
      const cy = mapY + paddingY + (currentRoom.grid.gy - minGY) * cellSize
      ctx.strokeStyle = '#ffe39a'
      ctx.lineWidth = 2
      ctx.strokeRect(cx - 2, cy - 2, cellSize + 4, cellSize + 4)
      ctx.lineWidth = 1
    }
  }

  const drawPauseOverlay = (ctx) => {
    ctx.fillStyle = 'rgba(8, 10, 16, 0.65)'
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    ctx.fillStyle = '#f5f5f5'
    ctx.font = '28px "Press Start 2P", sans-serif'
    ctx.fillText('Paused', CANVAS_SIZE.width / 2 - 90, CANVAS_SIZE.height / 2 - 80)
  }

  const drawGameOverOverlay = (ctx, state) => {
    ctx.fillStyle = 'rgba(8, 10, 16, 0.75)'
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    ctx.fillStyle = '#ffe1b3'
    ctx.font = '28px "Press Start 2P", sans-serif'
    ctx.fillText('Game Over', CANVAS_SIZE.width / 2 - 120, CANVAS_SIZE.height / 2 - 80)
    ctx.fillStyle = '#ffffff'
    ctx.font = '14px "Press Start 2P", sans-serif'
    ctx.fillText(`Score ${state.score}`, CANVAS_SIZE.width / 2 - 50, CANVAS_SIZE.height / 2 - 40)
  }

  const sceneTitle = useMemo(() => {
    if (scene === 'menu') return 'Rebirth+'
    if (scene === 'character') return 'Character Select'
    if (scene === 'options') return 'Options'
    if (scene === 'credits') return 'Credits'
    return ''
  }, [scene])

    return (
    <div className="app">
      <div className="game-shell">
        <canvas
          ref={canvasRef}
          className="game-canvas"
          width={CANVAS_SIZE.width}
          height={CANVAS_SIZE.height}
        />
        <div className="item-bar">
          <div className="item-title">Items</div>
          {ITEM_BAR.map((item) => (
            <div key={item.name} className="item-slot">
              <span className="item-name">{item.name}</span>
              <span className="item-tooltip">{item.effect}</span>
            </div>
          ))}
        </div>
        {scene !== 'playing' && (
          <div className="ui-layer">
            <div className="ui-panel">
              <div className="ui-header">
                <h1>{sceneTitle}</h1>
                <p className="ui-subtitle">Soul Knight inspired arena</p>
              </div>
              {scene === 'menu' && (
                <div className="ui-menu">
                  {MENU_ITEMS.map((item, index) => (
                    <div key={item} className={index === menuIndex ? 'ui-item active' : 'ui-item'}>
                      {item}
                    </div>
                  ))}
                </div>
              )}
              {scene === 'character' && (
                <div className="ui-character">
                  <div className="character-card">
                    <div
                      className="character-portrait"
                      style={{ background: CHARACTERS[characterIndex].color }}
                    />
                    <div>
                      <div className="character-name">{CHARACTERS[characterIndex].name}</div>
                      <div className="character-tag">{CHARACTERS[characterIndex].tagline}</div>
                      <div className="character-stats">
                        <span>HP 6</span>
                        <span>Energy 100</span>
                        <span>Weapon Pistol</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {scene === 'options' && (
                <div className="ui-options">
                  <div className="ui-row">Move: WASD</div>
                  <div className="ui-row">Shoot: Arrow Keys</div>
                  <div className="ui-row">Menu: Arrow Keys + Enter</div>
                  <div className="ui-row">Back: Esc</div>
                </div>
              )}
              {scene === 'credits' && (
                <div className="ui-credits">
                  <div className="ui-row">Design + Code: Rebirth+</div>
                  <div className="ui-row">Inspired by Soul Knight</div>
                  <div className="ui-row">Built with React + Vite</div>
                </div>
              )}
              {scene === 'exit' && (
                <div className="ui-exit">
                  <div className="ui-row">Thanks for playing.</div>
                  <div className="ui-row">Press Enter to return.</div>
                </div>
              )}
              {scene === 'gameover' && (
                <div className="ui-menu">
                  {GAMEOVER_ITEMS.map((item, index) => (
                    <div key={item} className={index === pauseIndex ? 'ui-item active' : 'ui-item'}>
                      {item}
                    </div>
                  ))}
                </div>
              )}
              <div className="ui-hint">Arrow Keys: Navigate | Enter: Select | Esc: Back</div>
            </div>
          </div>
        )}
        {scene === 'paused' && (
          <div className="ui-layer">
            <div className="ui-panel">
              <div className="ui-header">
                <h1>Paused</h1>
                <p className="ui-subtitle">Take a breath.</p>
              </div>
              <div className="ui-menu">
                {PAUSE_ITEMS.map((item, index) => (
                  <div key={item} className={index === pauseIndex ? 'ui-item active' : 'ui-item'}>
                    {item}
                  </div>
                ))}
              </div>
              <div className="ui-hint">Arrow Keys: Navigate | Enter: Select | Esc: Resume</div>
            </div>
          </div>
        )}
        {scene === 'playing' && portalMenuOpen && (
          <div className="ui-layer">
            <div className="ui-panel">
              <div className="ui-header">
                <h1>Portal Open</h1>
                <p className="ui-subtitle">Proceed to the next floor?</p>
              </div>
              <div className="ui-menu">
                {['Enter Next Floor', 'Stay Here'].map((item, index) => (
                  <div
                    key={item}
                    className={index === portalIndex ? 'ui-item active' : 'ui-item'}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="ui-hint">Arrow Keys: Navigate | Enter: Select | Esc: Close</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
