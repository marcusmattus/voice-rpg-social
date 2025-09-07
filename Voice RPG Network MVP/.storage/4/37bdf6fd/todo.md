# Voice RPG Social Network MVP - Development Plan

## Core MVP Features (Simplified for 8 file limit)
Given the complexity, I'll focus on the most essential features for a working demo:

### 1. Pixel World Engine (3 files)
- **src/components/PixelWorld.tsx** - Main world renderer with Canvas/PixiJS
- **src/components/Player.tsx** - Player avatar with movement and animations  
- **src/hooks/useWorldState.ts** - World state management and movement logic

### 2. Voice System (2 files)
- **src/components/VoiceRoom.tsx** - Basic voice room with push-to-talk
- **src/hooks/useVoice.ts** - WebRTC voice connection management

### 3. Quest & UI System (2 files)
- **src/components/GameHUD.tsx** - XP bar, quest tracker, mini-map overlay
- **src/components/QuestSystem.tsx** - Quest management and completion logic

### 4. Main Integration (1 file)
- **src/pages/Index.tsx** - Main game page integrating all components

## Simplified Implementation Strategy
1. **Pixel World**: 16x16 tile-based movement with Canvas, basic collision detection
2. **Voice**: Simple WebRTC peer-to-peer for demo (not full LiveKit integration)
3. **Quests**: Local state-based quest system with XP tracking
4. **ANAM Agent**: Simple dialogue system with pre-defined responses
5. **Portals**: Click-to-enter voice rooms from world positions

## Key Technical Decisions
- Use HTML5 Canvas for pixel-perfect rendering
- Implement basic A* pathfinding for movement
- Use Web Audio API for basic voice processing
- Store game state in localStorage for MVP
- Pixel art assets will be placeholder colored rectangles initially
- Focus on core gameplay loop: spawn → move → interact → quest complete

## Demo Flow
1. Player spawns in pixel world
2. WASD movement around tile-based map  
3. Approach portal → press E to enter voice room
4. Basic push-to-talk functionality
5. Complete simple quest (join room for X seconds)
6. XP gained, displayed in HUD
7. Return to world with quest completion notification

This simplified approach ensures we can deliver a working prototype within the 8-file constraint while demonstrating the core concept.