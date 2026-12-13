import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { LoginRequestDto, LoginResponseDto, RegisterRequestDto } from './dto';
import { AuthenticationService } from './authentication.service';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Public } from '../../common/decorators/public.decorator';

@Controller('authentication')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}
  @Public()
  @Post('register')
  @ResponseMessage('User registered successfully')
  register(
    @Body() registerRequestDto: RegisterRequestDto,
  ): Promise<LoginResponseDto> {
    return this.authenticationService.register(registerRequestDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Login successful')
  login(@Body() loginRequestDto: LoginRequestDto): Promise<LoginResponseDto> {
    return this.authenticationService.login(loginRequestDto);
  }
}
