import { HttpStatus } from '@nestjs/common';

export function formatHttpStatusText(statusCode: number): string {
  return (HttpStatus[statusCode] || 'UNKNOWN_ERROR')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
