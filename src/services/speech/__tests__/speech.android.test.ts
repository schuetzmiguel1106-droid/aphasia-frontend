import { Platform } from 'react-native';

const mockSpeak = jest.fn();
const mockVoices = jest.fn();
jest.mock('expo', () => ({ requireNativeModule: () => ({}) }));
jest.mock('expo-audio', () => ({ setAudioModeAsync: () => Promise.resolve() }));
jest.mock('expo-speech', () => ({
  VoiceQuality: { Enhanced: 'Enhanced' },
  stop: () => Promise.resolve(),
  speak: mockSpeak,
  getAvailableVoicesAsync: () => mockVoices(),
}));

const voice = (identifier: string) => ({ identifier, name: identifier, language: 'de-DE', quality: 'Enhanced' });
const flush = () => new Promise((r) => setTimeout(r, 0));

it('Android: nimmt nie eine Online-Stimme, auch nicht direkt nach dem Start oder wenn sie gespeichert ist', async () => {
  Platform.OS = 'android';
  mockVoices.mockResolvedValue([voice('de-de-x-deg-network'), voice('de-DE-language'), voice('de-de-x-deg-local')]);
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { ExpoSpeechService } = require('..');
  mockSpeak.mockClear();
  const s = new ExpoSpeechService();
  s.configure({ rate: 1, voiceId: 'de-de-x-deg-network' });
  s.speak('Alt.');
  s.speak('Ja.');
  await flush();
  expect(mockSpeak.mock.calls).toEqual([['Ja.', { language: 'de', rate: 1, voice: 'de-de-x-deg-local' }]]);
  expect((await s.voices()).map((v: { id: string }) => v.id)).toEqual(['de-de-x-deg-local']);
});
