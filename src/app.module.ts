import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BooksModule } from './books/books.module';
import { BorrowsModule } from './borrows/borrows.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      global: true,
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret || secret.length < 32) {
          throw new Error('JWT_SECRET must be configured with at least 32 characters');
        }
        return { secret, signOptions: { expiresIn: '1h' } };
      },
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const url = process.env.DATABASE_URL;
        if (process.env.VERCEL && !url) throw new Error('DATABASE_URL is required');
        return {
          type: 'postgres',
          ...(url ? { url } : {
            host: process.env.DB_HOST ?? 'localhost',
            port: Number(process.env.DB_PORT ?? 5432),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
          }),
          autoLoadEntities: true,
          synchronize: process.env.DB_SYNCHRONIZE === 'true' || !process.env.VERCEL,
          extra: { max: 3, connectionTimeoutMillis: 10000 },
        };
      },
    }),
    AuthModule,
    UsersModule,
    BooksModule,
    BorrowsModule,
  ],
})
export class AppModule {}
