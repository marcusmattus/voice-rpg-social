import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { RoomsService } from './rooms.service';

interface ConnectedUser {
  id: string;
  walletAddress: string;
  username: string;
  roomId?: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
})
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RoomsGateway.name);
  private connectedUsers = new Map<string, ConnectedUser>();

  constructor(private readonly roomsService: RoomsService) {}

  async handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    const user = this.connectedUsers.get(client.id);
    if (user && user.roomId) {
      // Leave room and notify others
      await this.handleLeaveRoom(client.id, { roomId: user.roomId }, client);
    }
    
    this.connectedUsers.delete(client.id);
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; userInfo: { walletAddress: string; username: string } }
  ) {
    try {
      const { roomId, userInfo } = data;
      const room = await this.roomsService.getRoomById(roomId);

      if (!room || !room.isActive) {
        client.emit('error', { message: 'Room not found or inactive' });
        return;
      }

      // Check room capacity
      if (room.currentParticipants >= room.maxParticipants) {
        client.emit('error', { message: 'Room is full' });
        return;
      }

      // Add user to room
      const user: ConnectedUser = {
        id: client.id,
        walletAddress: userInfo.walletAddress,
        username: userInfo.username,
        roomId,
        isSpeaking: false,
        isMuted: false,
      };

      this.connectedUsers.set(client.id, user);
      client.join(roomId);

      // Update room participant count
      await this.roomsService.updateRoomParticipants(roomId, 1);

      // Get current room participants
      const roomParticipants = Array.from(this.connectedUsers.values())
        .filter(u => u.roomId === roomId);

      // Notify room about new user
      this.server.to(roomId).emit('user_joined', {
        user: {
          id: user.id,
          username: user.username,
          walletAddress: user.walletAddress,
          isSpeaking: user.isSpeaking,
          isMuted: user.isMuted,
        },
        participants: roomParticipants.map(u => ({
          id: u.id,
          username: u.username,
          isSpeaking: u.isSpeaking,
          isMuted: u.isMuted,
        }))
      });

      // Send room info to new user
      client.emit('joined_room', {
        room: room,
        participants: roomParticipants.map(u => ({
          id: u.id,
          username: u.username,
          isSpeaking: u.isSpeaking,
          isMuted: u.isMuted,
        }))
      });

    } catch (error) {
      this.logger.error('Error joining room:', error);
      client.emit('error', { message: 'Failed to join room' });
    }
  }

  @SubscribeMessage('leave_room')
  async handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string }
  ): Promise<void>;
  async handleLeaveRoom(
    clientId: string,
    data: { roomId: string },
    client?: Socket
  ): Promise<void>;
  async handleLeaveRoom(
    clientOrId: Socket | string,
    data: { roomId: string },
    providedClient?: Socket
  ) {
    try {
      const clientId = typeof clientOrId === 'string' ? clientOrId : clientOrId.id;
      const client = providedClient || (typeof clientOrId !== 'string' ? clientOrId : null);
      const { roomId } = data;

      const user = this.connectedUsers.get(clientId);
      if (!user || user.roomId !== roomId) {
        return;
      }

      // Remove from room
      if (client) {
        client.leave(roomId);
      }

      // Update user
      user.roomId = undefined;
      this.connectedUsers.set(clientId, user);

      // Update room participant count
      await this.roomsService.updateRoomParticipants(roomId, -1);

      // Notify room about user leaving
      this.server.to(roomId).emit('user_left', {
        userId: clientId,
        username: user.username
      });

    } catch (error) {
      this.logger.error('Error leaving room:', error);
    }
  }

  @SubscribeMessage('toggle_mute')
  handleToggleMute(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { isMuted: boolean }
  ) {
    const user = this.connectedUsers.get(client.id);
    if (!user || !user.roomId) return;

    user.isMuted = data.isMuted;
    this.connectedUsers.set(client.id, user);

    // Notify room about mute status change
    this.server.to(user.roomId).emit('user_mute_changed', {
      userId: client.id,
      isMuted: data.isMuted
    });
  }

  @SubscribeMessage('speaking_status')
  handleSpeakingStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { isSpeaking: boolean }
  ) {
    const user = this.connectedUsers.get(client.id);
    if (!user || !user.roomId) return;

    user.isSpeaking = data.isSpeaking;
    this.connectedUsers.set(client.id, user);

    // Notify room about speaking status change
    this.server.to(user.roomId).emit('speaking_status_changed', {
      userId: client.id,
      isSpeaking: data.isSpeaking
    });
  }

  @SubscribeMessage('request_speaker')
  handleRequestSpeaker(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string }
  ) {
    const user = this.connectedUsers.get(client.id);
    if (!user) return;

    // Notify room host about speaker request (for stage rooms)
    this.server.to(data.roomId).emit('speaker_request', {
      userId: client.id,
      username: user.username,
      walletAddress: user.walletAddress
    });
  }

  // Method to get room participants (useful for other services)
  getRoomParticipants(roomId: string): ConnectedUser[] {
    return Array.from(this.connectedUsers.values())
      .filter(user => user.roomId === roomId);
  }
}