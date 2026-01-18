import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const CANVAS_SIZE = { width: 960, height: 540 }
const MENU_ITEMS = ['Start', 'Options', 'Credits', 'Exit']
const PAUSE_ITEMS = ['Resume', 'Restart', 'Quit to Menu']
const GAMEOVER_ITEMS = ['Retry', 'Quit to Menu']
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
}

const createGameState = (character) => ({
  player: {
    x: CANVAS_SIZE.width / 2,
    y: CANVAS_SIZE.height / 2,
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
  enemies: [],
  particles: [],
  trails: [],
  hitBursts: [],
  score: 0,
  spawnTimer: 0.5,
  roomSeed: Math.random() * 1000,
})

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

const getEnemySprite = (facing, type) => {
  const base =
    type === 'brute' ? 'brute' : type === 'slime' ? 'slime' : type === 'shooter' ? 'shooter' : 'runner'
  if (facing === 'up') return PIXEL_SPRITES[`${base}Back`]
  if (facing === 'down') return PIXEL_SPRITES[`${base}Front`]
  return PIXEL_SPRITES[`${base}Side`]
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
  const sceneRef = useRef('menu')
  const menuIndexRef = useRef(0)
  const pauseIndexRef = useRef(0)
  const characterIndexRef = useRef(0)
  const [scene, setScene] = useState('menu')
  const [menuIndex, setMenuIndex] = useState(0)
  const [pauseIndex, setPauseIndex] = useState(0)
  const [characterIndex, setCharacterIndex] = useState(0)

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

  const startGame = () => {
    gameRef.current = createGameState(CHARACTERS[characterIndexRef.current])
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

    player.invuln = Math.max(0, player.invuln - delta)
    player.cooldown = Math.max(0, player.cooldown - delta)
    player.hitTimer = Math.max(0, player.hitTimer - delta)

    const moveX =
      (input.keys.has('d') || input.keys.has('D') ? 1 : 0) -
      (input.keys.has('a') || input.keys.has('A') ? 1 : 0)
    const moveY =
      (input.keys.has('s') || input.keys.has('S') ? 1 : 0) -
      (input.keys.has('w') || input.keys.has('W') ? 1 : 0)

    if (moveX !== 0 || moveY !== 0) {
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

    player.x = clamp(player.x, 40, CANVAS_SIZE.width - 40)
    player.y = clamp(player.y, 40, CANVAS_SIZE.height - 40)

    ROOM_OBSTACLES.forEach((obstacle) => resolveObstacleCollision(player, obstacle))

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
        bullet.x > 0 &&
        bullet.x < CANVAS_SIZE.width &&
        bullet.y > 0 &&
        bullet.y < CANVAS_SIZE.height &&
        bullet.ttl > 0,
    )
    state.enemyBullets = state.enemyBullets.filter(
      (bullet) =>
        bullet.x > 0 &&
        bullet.x < CANVAS_SIZE.width &&
        bullet.y > 0 &&
        bullet.y < CANVAS_SIZE.height &&
        bullet.ttl > 0,
    )

    state.spawnTimer -= delta
    if (state.spawnTimer <= 0 && state.enemies.length < 12) {
      state.enemies.push(spawnEnemy())
      state.spawnTimer = randomBetween(0.6, 1.5)
    }

    state.enemies.forEach((enemy) => {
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
    })

    for (let i = state.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = state.enemies[i]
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
            state.enemies.splice(i, 1)
            state.score += 1
          }
          break
        }
      }
    }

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

    state.enemies.forEach((enemy) => {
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

    if (player.hp <= 0) {
      setScene('gameover')
      setPauseIndex(0)
    }
  }

  const renderGame = (ctx) => {
    ctx.clearRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    drawRoom(ctx)

    const currentScene = sceneRef.current
    if (currentScene === 'playing' || currentScene === 'paused' || currentScene === 'gameover') {
      const state = gameRef.current
      drawObstacles(ctx)
      drawEntities(ctx, state)
      drawUI(ctx, state)
      if (currentScene === 'paused') drawPauseOverlay(ctx)
      if (currentScene === 'gameover') drawGameOverOverlay(ctx, state)
    } else {
      drawMenuBackdrop(ctx)
    }
  }

  const drawRoom = (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_SIZE.height)
    gradient.addColorStop(0, '#151923')
    gradient.addColorStop(1, '#0d111a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)

    for (let y = 0; y < CANVAS_SIZE.height; y += TILE_SIZE) {
      for (let x = 0; x < CANVAS_SIZE.width; x += TILE_SIZE) {
        const variant = (Math.floor(x / TILE_SIZE) + Math.floor(y / TILE_SIZE)) % 3
        ctx.fillStyle = variant === 0 ? TILE_PALETTE.base : variant === 1 ? TILE_PALETTE.baseAlt : TILE_PALETTE.baseDark
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)
        if (variant === 1) {
          ctx.fillStyle = TILE_PALETTE.accent
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8)
        }
      }
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
    ctx.lineWidth = 1
    ctx.strokeRect(24, 24, CANVAS_SIZE.width - 48, CANVAS_SIZE.height - 48)
  }

  const drawMenuBackdrop = (ctx) => {
    ctx.save()
    ctx.globalAlpha = 0.3
    ctx.fillStyle = '#0f131c'
    ctx.fillRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height)
    ctx.restore()
  }

  const drawObstacles = (ctx) => {
    ROOM_OBSTACLES.forEach((obstacle) => {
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

    state.enemies.forEach((enemy) => {
      drawShadow(ctx, enemy.x, enemy.y, enemy.radius)
      const bob = Math.sin(enemy.moveTimer) * 2
      const spriteSize = enemy.radius * 2.4
      const spriteX = enemy.x - spriteSize / 2
      const spriteY = enemy.y - spriteSize / 2 + bob
      const palette =
        enemy.type === 'shooter'
          ? { primary: '#ff9852', secondary: '#ffe0c2' }
          : enemy.type === 'brute'
            ? { primary: '#ff5e6c', secondary: '#ffd1d7' }
            : enemy.type === 'slime'
              ? { primary: '#7ce29b', secondary: '#d9ffe7' }
              : { primary: '#e65f5f', secondary: '#ffd0d0' }
      const hitPalette =
        enemy.hitTimer > 0
          ? { primary: '#ffd3d3', secondary: '#ffffff' }
          : palette
      const sprite = getEnemySprite(enemy.facing, enemy.type)
      drawPixelSprite(ctx, sprite, spriteX, spriteY, spriteSize, hitPalette, enemy.facing === 'left')
      if (enemy.hitTimer > 0) {
        ctx.globalAlpha = 0.5
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 2
        ctx.strokeRect(spriteX + 4, spriteY + 4, spriteSize - 8, spriteSize - 8)
        ctx.globalAlpha = 1
      }
    })

    const player = state.player
    drawShadow(ctx, player.x, player.y, player.radius)
    const playerBob = Math.sin(player.moveTimer) * 2
    const playerSpriteSize = player.radius * 2.6
    const playerSpriteX = player.x - playerSpriteSize / 2
    const playerSpriteY = player.y - playerSpriteSize / 2 + playerBob
    const sprite = getPlayerSprite(player.facing, characterIndexRef.current)
    const basePalette = { primary: player.color, secondary: player.accent }
    const hitPalette =
      player.hitTimer > 0 ? { primary: '#ffd5d5', secondary: '#ffffff' } : basePalette
    const jitter = player.hitTimer > 0 ? Math.sin(player.hitTimer * 50) * 1.5 : 0
    drawPixelSprite(
      ctx,
      sprite,
      playerSpriteX + jitter,
      playerSpriteY + jitter,
      playerSpriteSize,
      hitPalette,
      player.facing === 'left',
    )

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

    ctx.fillStyle = '#0f141d'
    ctx.fillRect(CANVAS_SIZE.width - 190, 20, 170, 64)
    ctx.fillStyle = '#2b3140'
    ctx.fillRect(CANVAS_SIZE.width - 186, 24, 162, 56)
    ctx.fillStyle = '#d8e3ff'
    ctx.fillText('Weapon', CANVAS_SIZE.width - 176, 50)
    ctx.fillStyle = '#ffe39a'
    ctx.fillText('Pistol', CANVAS_SIZE.width - 176, 70)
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
      </div>
    </div>
  )
}

export default App
