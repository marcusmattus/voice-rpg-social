import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';

export enum QuestType {
  JOIN_CHAT = 'join_chat',
  HOST_STAGE = 'host_stage',
  EARN_XP = 'earn_xp',
  COMPLETE_VOICE_ENROLLMENT = 'complete_voice_enrollment'
}

export enum QuestStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  EXPIRED = 'expired'
}

@Entity('quests')
export class Quest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: QuestType
  })
  type: QuestType;

  @Column({ default: 0 })
  targetValue: number;

  @Column({ default: 0 })
  currentProgress: number;

  @Column({ default: 50 })
  xpReward: number;

  @Column({
    type: 'enum',
    enum: QuestStatus,
    default: QuestStatus.ACTIVE
  })
  status: QuestStatus;

  @ManyToOne(() => User)
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}