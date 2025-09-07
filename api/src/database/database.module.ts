import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const isDemoMode = configService.get('DEMO_MODE') === 'true';
        
        if (isDemoMode) {
          // Return minimal configuration for demo mode
          return {
            type: 'sqlite' as const,
            database: ':memory:',
            entities: [__dirname + '/../**/*.entity{.ts,.js}'],
            synchronize: true,
            logging: false,
            // Make connection non-blocking in demo mode
            autoLoadEntities: true,
          };
        }
        
        // Production database configuration
        return {
          type: 'postgres' as const,
          host: configService.get('DATABASE_HOST') || 'localhost',
          port: parseInt(configService.get('DATABASE_PORT') || '5432'),
          username: configService.get('DATABASE_USER') || 'postgres',
          password: configService.get('DATABASE_PASSWORD') || 'postgres',
          database: configService.get('DATABASE_NAME') || 'voicerpg',
          entities: [__dirname + '/../**/*.entity{.ts,.js}'],
          synchronize: true, // Only for development
          logging: true,
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}