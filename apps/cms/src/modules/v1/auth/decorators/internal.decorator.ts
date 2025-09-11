import { SetMetadata } from '@nestjs/common';

export const INTERNAL_KEY = 'isInternal';
export const Internal = () => SetMetadata(INTERNAL_KEY, true);
