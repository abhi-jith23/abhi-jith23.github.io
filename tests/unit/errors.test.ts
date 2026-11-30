import { describe, expect, it } from 'vitest';
import { publicErrorResponse } from '../../src/server/middleware/errors.js';

describe('public error response construction', () => {
  it('returns a generic body that contains no internal error details', () => {
    expect(publicErrorResponse()).toEqual({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
      },
    });
  });
});
