import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './db/prisma.module';
import { GlobalExceptionFilter } from './common/exceptions/global.exception.filter';
import { SecurityModule } from './common/security/security.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { UsersModule } from './modules/users/users.module';
import { AuthenticationGuard } from './common/guards/authentication.guard';
import { ClassroomsModule } from './modules/classrooms/classrooms.module';
import { AcademicsModule } from './modules/academics/academics.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SecurityModule,
    AuthenticationModule,
    UsersModule,
    ClassroomsModule,
    AcademicsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthenticationGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
