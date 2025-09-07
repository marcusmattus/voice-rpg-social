import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from './user.entity';

export enum RoomType {
  MINI_CHAT = 'mini_chat',
  STAGE = 'stage'
}

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: RoomType,
    default: RoomType.MINI_CHAT
  })
  type: RoomType;

  @Column({ default: 10 })
  maxParticipants: number;

  @Column({ default: 0 })
  currentParticipants: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => User)
  host: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}