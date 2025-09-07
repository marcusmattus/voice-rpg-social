import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room, RoomType } from '../entities/room.entity';
import { User } from '../entities/user.entity';

export interface CreateRoomDto {
  name: string;
  description?: string;
  type: RoomType;
  maxParticipants?: number;
  hostWalletAddress: string;
}

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createRoom(createRoomDto: CreateRoomDto): Promise<Room> {
    const { hostWalletAddress, ...roomData } = createRoomDto;
    
    const host = await this.userRepository.findOne({
      where: { walletAddress: hostWalletAddress }
    });

    if (!host) {
      throw new NotFoundException('Host user not found');
    }

    const room = this.roomRepository.create({
      ...roomData,
      host,
      maxParticipants: roomData.maxParticipants || (roomData.type === RoomType.MINI_CHAT ? 10 : 100),
    });

    return await this.roomRepository.save(room);
  }

  async getRoomById(roomId: string): Promise<Room | null> {
    return await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['host']
    });
  }

  async getActiveRooms(type?: RoomType): Promise<Room[]> {
    const query = this.roomRepository.createQueryBuilder('room')
      .leftJoinAndSelect('room.host', 'host')
      .where('room.isActive = :isActive', { isActive: true });

    if (type) {
      query.andWhere('room.type = :type', { type });
    }

    return await query
      .orderBy('room.createdAt', 'DESC')
      .getMany();
  }

  async updateRoomParticipants(roomId: string, delta: number): Promise<void> {
    await this.roomRepository
      .createQueryBuilder()
      .update(Room)
      .set({
        currentParticipants: () => `currentParticipants + ${delta}`
      })
      .where('id = :roomId', { roomId })
      .execute();
  }

  async closeRoom(roomId: string, hostWalletAddress: string): Promise<void> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['host']
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.host.walletAddress !== hostWalletAddress) {
      throw new Error('Only the host can close the room');
    }

    room.isActive = false;
    await this.roomRepository.save(room);
  }

  async getUserRooms(walletAddress: string): Promise<Room[]> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user) {
      return [];
    }

    return await this.roomRepository.find({
      where: { host: { id: user.id } },
      relations: ['host'],
      order: { createdAt: 'DESC' }
    });
  }

  async getPopularRooms(limit: number = 10): Promise<Room[]> {
    return await this.roomRepository.find({
      where: { isActive: true },
      order: { currentParticipants: 'DESC', createdAt: 'DESC' },
      take: limit,
      relations: ['host']
    });
  }
}