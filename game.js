const SAVE_KEY = 'collect-coins-save';

function saveGame(state) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function loadGame() {
  const data = localStorage.getItem(SAVE_KEY);
  return data ? JSON.parse(data) : null;
}

const config = {
  type: Phaser.AUTO,
  width: 480,
  height: 320,
  backgroundColor: '#333',
  physics: { default: 'arcade' },
  scene: { preload, create, update }
};

let player, coins, cursors, score = 0, scoreText, level = 1, maxCoins = 5;

function preload() {
  this.load.image('player', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
  this.load.image('coin', 'https://labs.phaser.io/assets/sprites/coin.png');
}

function create() {
  // Load saved state
  const saved = loadGame();
  score = saved?.score || 0;
  level = saved?.level || 1;

  // Player
  player = this.physics.add.sprite(240, 160, 'player').setScale(0.5);
  player.setCollideWorldBounds(true);

  // Coins group
  coins = this.physics.add.group();
  spawnCoins(this, saved?.coins);

  // Score text
  scoreText = this.add.text(16, 16, '', { font: '20px Arial', fill: '#fff' });
  updateScoreText();

  // Input
  cursors = this.input.keyboard.createCursorKeys();

  // Touch controls for mobile
  this.input.on('pointerdown', pointer => {
    if (pointer.x < config.width / 2) {
      player.setVelocityX(-160);
    } else {
      player.setVelocityX(160);
    }
    if (pointer.y < config.height / 2) {
      player.setVelocityY(-160);
    } else {
      player.setVelocityY(160);
    }
  });
  this.input.on('pointerup', () => {
    player.setVelocity(0, 0);
  });

  // Overlap: player collects coin
  this.physics.add.overlap(player, coins, (player, coin) => {
    coin.destroy();
    score += 10;
    updateScoreText();
    saveGameState();
    if (coins.countActive(true) === 0) {
      // Next level
      level++;
      spawnCoins(this);
      saveGameState();
    }
  }, null, this);

  // Save on exit
  window.addEventListener('beforeunload', saveGameState);
}

function update() {
  // Keyboard controls
  player.setVelocity(0);
  if (cursors.left.isDown) player.setVelocityX(-160);
  if (cursors.right.isDown) player.setVelocityX(160);
  if (cursors.up.isDown) player.setVelocityY(-160);
  if (cursors.down.isDown) player.setVelocityY(160);
}

function spawnCoins(scene, savedCoins) {
  coins.clear(true, true);
  let coinData = savedCoins || [];
  if (coinData.length === 0) {
    for (let i = 0; i < maxCoins + level; i++) {
      coinData.push({
        x: Phaser.Math.Between(32, config.width - 32),
        y: Phaser.Math.Between(32, config.height - 32)
      });
    }
  }
  coinData.forEach(pos => {
    coins.create(pos.x, pos.y, 'coin').setScale(0.5);
  });
}

function updateScoreText() {
  scoreText.setText(`Score: ${score}   Level: ${level}`);
}

function saveGameState() {
  const coinPositions = coins.getChildren().map(c => ({ x: c.x, y: c.y }));
  saveGame({ score, level, coins: coinPositions });
}

const game = new Phaser.Game(config);