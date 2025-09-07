import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import type { CreateRoomDto } from './rooms.service';
import { RoomType } from '../entities/room.entity';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  async createRoom(@Body() createRoomDto: CreateRoomDto) {
    try {
      const room = await this.roomsService.createRoom(createRoomDto);
      return {
        success: true,
        room,
        message: 'Room created successfully'
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async getRooms(@Query('type') type?: string) {
    const roomType = type as RoomType;
    const rooms = await this.roomsService.getActiveRooms(roomType);
    
    return {
      success: true,
      rooms,
      count: rooms.length
    };
  }

  @Get('popular')
  async getPopularRooms(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 10;
    const rooms = await this.roomsService.getPopularRooms(limitNum);
    
    return {
      success: true,
      rooms,
      count: rooms.length
    };
  }

  @Get('user/:walletAddress')
  async getUserRooms(@Param('walletAddress') walletAddress: string) {
    const rooms = await this.roomsService.getUserRooms(walletAddress);
    
    return {
      success: true,
      rooms,
      count: rooms.length
    };
  }

  @Get(':id')
  async getRoomById(@Param('id') id: string) {
    const room = await this.roomsService.getRoomById(id);
    
    if (!room) {
      throw new BadRequestException('Room not found');
    }

    return {
      success: true,
      room
    };
  }

  @Delete(':id')
  async closeRoom(
    @Param('id') id: string,
    @Body() body: { hostWalletAddress: string }
  ) {
    try {
      await this.roomsService.closeRoom(id, body.hostWalletAddress);
      return {
        success: true,
        message: 'Room closed successfully'
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}