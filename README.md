# 🐍 NEON SERPENT - Classic Snake Game

A visually stunning, retro-futuristic Snake game built with HTML5 Canvas, perfect for portfolio showcases. Features neon aesthetics, smooth animations, progressive difficulty, and comprehensive scoring system.

![Neon Serpent Game](preview.png)

## ✨ Features

### 🏆 Scoring System
- **Base Points**: 10 points per food
- **Level Bonus**: +5 points per level (Level 3 = +15 bonus)
- **High Score Tracking**: Persistent storage with localStorage
- **Detailed Stats**: Track score, level, and food count

### 📱 Technical Features
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Touch Controls**: Swipe gestures for mobile gameplay
- **Sound Effects**: Web Audio API for eating and game over sounds
- **Auto-Pause**: Automatically pauses when tab loses focus
- **LocalStorage**: Saves high score between sessions
- **Performance Optimized**: Smooth 60 FPS gameplay

### Controls
- **Arrow Keys** or **WASD**: Move snake
- **SPACE** or **P**: Pause/Resume
- **Swipe** (Mobile): Touch controls

## 🎯 Game Rules

### Objective
Eat as much food as possible without hitting walls or your own tail!

### Scoring
- **Regular Food**: 10 base points
- **Level Multiplier**: Base points + (Level × 5)
  - Level 1: 10 + 5 = 15 points
  - Level 5: 10 + 25 = 35 points
  - Level 10: 10 + 50 = 60 points

### Level Progression
- Every **5 food items** eaten = Level Up
- Each level increases snake speed
- Speed caps at maximum difficulty (50ms between moves)

### Game Over Conditions
- Hit the wall
- Collide with your own tail

## 📱 Mobile Support

### Touch Controls
- **Swipe Up**: Move up
- **Swipe Down**: Move down
- **Swipe Left**: Move left
- **Swipe Right**: Move right

### Responsive Breakpoints
- **Desktop**: Full-size grid (400x400px)
- **Tablet**: Optimized stats layout
- **Mobile**: Single-column layout, touch-optimized

### Key Technologies
- **HTML5 Canvas**: Rendering engine
- **RequestAnimationFrame**: Smooth game loop
- **CSS Animations**: UI effects and transitions
- **LocalStorage API**: High score persistence
- **Web Audio API**: Sound effects
- **Touch Events**: Mobile controls

## 🐛 Debugging

### Enable Debug Mode
Set `DEBUG = true` in `script.js`:

```javascript
const DEBUG = true;  // Enable debug mode
```

## 🤝 Contributing Ideas

Potential enhancements:
- Power-ups (speed boost, invincibility)
- Multiple game modes (walls, obstacles)
- Online leaderboard
- Achievement system
- Custom themes
- AI opponent
- Multiplayer mode