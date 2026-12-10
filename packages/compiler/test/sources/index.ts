export const Stub = {
  REMOTE_HTTP_IMPORTS: 'RemoteHttpsImport',
  DUMMY_VALID: 'DummyValid',
} as const;

export type Stub = (typeof Stub)[keyof typeof Stub];
