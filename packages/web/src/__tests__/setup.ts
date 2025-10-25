import { beforeAll, afterEach, afterAll } from 'vitest';

beforeAll(() => {
  console.log('Test suite starting...');
});

afterEach(() => {
  console.log('Test completed');
});

afterAll(() => {
  console.log('Test suite finished');
});
