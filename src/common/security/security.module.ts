import { Global, Module } from '@nestjs/common';
import { SecurityService } from './security.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('SECRET_JWT_KEY'),
        signOptions: {
          expiresIn: '15m',
          issuer: configService.get<string>('JWT_ISSUER', 'my-app-api'),
          audience: configService.get<string>('JWT_AUDIENCE', 'my-app-client'),
        },
        verifyOptions: {
          issuer: configService.get<string>('JWT_ISSUER', 'my-app-api'),
          audience: configService.get<string>('JWT_AUDIENCE', 'my-app-client'),
        },
      }),
    }),
  ],
  providers: [SecurityService],
  exports: [SecurityService, JwtModule],
})
export class SecurityModule {}
