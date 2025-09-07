const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3002', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Demo Voice Enrollment Endpoint
app.post('/voice/enroll', (req, res) => {
  console.log('Voice enrollment request received:', req.body?.walletAddress);
  
  try {
    const { walletAddress, recordings, passphrase } = req.body;
    
    if (!walletAddress || !recordings || !passphrase) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    if (!Array.isArray(recordings) || recordings.length !== 3) {
      return res.status(400).json({
        success: false,
        message: 'Exactly 3 recordings required'
      });
    }
    
    // Simulate processing delay
    setTimeout(() => {
      // Generate mock voice ID and token ID
      const voiceId = `voice_${Date.now()}_${walletAddress.slice(-8)}`;
      const tokenId = `token_${Date.now()}`;
      
      console.log('Voice enrollment successful:', voiceId);
      
      res.json({
        success: true,
        voiceId,
        tokenId,
        message: 'Voice enrollment completed successfully'
      });
    }, 2000); // 2 second delay to simulate processing
    
  } catch (error) {
    console.error('Voice enrollment error:', error);
    res.status(500).json({
      success: false,
      message: 'Voice enrollment failed'
    });
  }
});

// Demo Voice Verification Endpoint
app.post('/voice/verify', (req, res) => {
  console.log('Voice verification request received');
  
  res.json({
    success: true,
    isValid: true,
    confidence: 0.92,
    message: 'Voice verified successfully'
  });
});

// In-memory storage for rooms
const rooms = new Map();

// Demo Rooms Endpoints
app.get('/rooms', (req, res) => {
  console.log('Rooms list request received');
  
  // Create some demo rooms if none exist
  if (rooms.size === 0) {
    rooms.set('tavern-001', {
      id: 'tavern-001',
      name: '🍺 The Prancing Pony Tavern',
      type: 'tavern',
      description: 'A cozy tavern where adventurers gather to share tales',
      participants: [
        { id: 'npc-bartender', name: 'Barliman', type: 'npc', x: 200, y: 150 },
        { id: 'npc-bard', name: 'Melody', type: 'npc', x: 100, y: 200 }
      ],
      maxParticipants: 20,
      world: 'tavern',
      createdAt: new Date().toISOString()
    });
    
    rooms.set('forest-001', {
      id: 'forest-001', 
      name: '🌲 Whispering Woods',
      type: 'wilderness',
      description: 'A mystical forest where voices echo through ancient trees',
      participants: [
        { id: 'npc-druid', name: 'Elderoak', type: 'npc', x: 300, y: 250 }
      ],
      maxParticipants: 15,
      world: 'forest',
      createdAt: new Date().toISOString()
    });
    
    rooms.set('castle-001', {
      id: 'castle-001',
      name: '🏰 Royal Court Hall', 
      type: 'castle',
      description: 'The grand hall where nobles and heroes convene',
      participants: [
        { id: 'npc-herald', name: 'Sir Announcer', type: 'npc', x: 250, y: 100 }
      ],
      maxParticipants: 50,
      world: 'castle',
      createdAt: new Date().toISOString()
    });
  }
  
  const roomList = Array.from(rooms.values());
  res.json({ success: true, rooms: roomList });
});

app.post('/rooms', (req, res) => {
  console.log('Room creation request received:', req.body);
  
  try {
    const { name, type, description, maxParticipants = 20, world = 'tavern' } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Room name and type are required'
      });
    }
    
    const roomId = `${type}-${Date.now()}`;
    const newRoom = {
      id: roomId,
      name,
      type,
      description: description || `A ${type} where adventurers gather`,
      participants: [],
      maxParticipants,
      world,
      createdAt: new Date().toISOString()
    };
    
    rooms.set(roomId, newRoom);
    
    console.log(`Room created successfully: ${roomId}`);
    res.json({
      success: true,
      room: newRoom,
      message: 'Room created successfully'
    });
    
  } catch (error) {
    console.error('Room creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create room'
    });
  }
});

app.get('/rooms/:id', (req, res) => {
  const { id } = req.params;
  const room = rooms.get(id);
  
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found'
    });
  }
  
  res.json({ success: true, room });
});

app.post('/rooms/:id/join', (req, res) => {
  console.log(`Join room request: ${req.params.id}`);
  
  const { id } = req.params;
  const { userId, username, x = 200, y = 200 } = req.body;
  
  const room = rooms.get(id);
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found'
    });
  }
  
  if (room.participants.length >= room.maxParticipants) {
    return res.status(400).json({
      success: false,
      message: 'Room is full'
    });
  }
  
  // Remove user if already in room (rejoin)
  room.participants = room.participants.filter(p => p.id !== userId);
  
  // Add user to room
  room.participants.push({
    id: userId,
    name: username || `Player_${userId.slice(-8)}`,
    type: 'player',
    x,
    y,
    joinedAt: new Date().toISOString()
  });
  
  console.log(`User ${username} joined room ${room.name}`);
  res.json({
    success: true,
    room,
    message: `Joined ${room.name}`
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Demo server running' });
});

// Start server
const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`🎤 VoiceRPG Demo Server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /voice/enroll     - Voice enrollment');
  console.log('  POST /voice/verify     - Voice verification');
  console.log('  GET  /rooms           - List all rooms');
  console.log('  POST /rooms           - Create new room');
  console.log('  GET  /rooms/:id       - Get room details');
  console.log('  POST /rooms/:id/join  - Join a room');
  console.log('  GET  /health          - Health check');
});