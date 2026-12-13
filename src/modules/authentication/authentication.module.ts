import { Module } from '@nestjs/common';
import { PrismaModule } from '../../db/prisma.module';
import { SecurityModule } from '../../common/security/security.module';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';

@Module({
  imports: [PrismaModule, SecurityModule],
  providers: [AuthenticationService],
  controllers: [AuthenticationController],
})
export class AuthenticationModule {}
