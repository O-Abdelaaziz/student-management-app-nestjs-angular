import { SetMetadata } from '@nestjs/common';

export const ALLOW_DURING_FORCED_PASSWORD_CHANGE =
  'allowDuringForcedPasswordChange';

export const AllowDuringForcedPasswordChange = () =>
  SetMetadata(ALLOW_DURING_FORCED_PASSWORD_CHANGE, true);
