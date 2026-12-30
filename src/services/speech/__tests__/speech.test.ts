import { ExpoSpeechService } from '..';

const mockSpeak = jest.fn();
jest.mock('expo', () => ({ requireNativeModule: () => ({ speak: mockSpeak }) }));
jest.mock('expo-audio', () => ({ setAudioModeAsync: () => Promise.resolve() }));
jest.mock('expo-speech', () => ({
  VoiceQuality: { Enhanced: 'Enhanced' },
  stop: () => Promise.resolve(),
  getAvailableVoicesAsync: () => Promise.resolve([{ identifier: 'anna', name: 'Anna', language: 'de-DE', quality: 'Default' }]),
}));

const flush = () => new Promise((r) => setTimeout(r, 0));
const calls = () => mockSpeak.mock.calls.map(([, text, o]) => [text, o.voice]);

describe('Sprachausgabe auf iOS (jest-expo läuft als iOS)', () => {
  beforeEach(() => {
    mockSpeak.mockReset();
    mockSpeak.mockImplementation((_id, _t, o) => (o.voice ? Promise.reject(new Error('Cannot find voice')) : Promise.resolve()));
  });

  it('nicht ladbare Stimmen: spricht mit der Standardstimme und versucht sie nicht erneut', async () => {
    const s = new ExpoSpeechService();
    await flush();
    s.configure({ rate: 0.85, voiceId: 'weg' });
    s.speak('Ja.');
    await flush();
    expect(calls()).toEqual([['Ja.', 'weg'], ['Ja.', 'anna'], ['Ja.', undefined]]);
    s.speak('Nein.');
    await flush();
    expect(calls().slice(3)).toEqual([['Nein.', undefined]]);
  });

  it('der zweite Versuch überlagert keinen neueren Satz und kein Stopp', async () => {
    const s = new ExpoSpeechService();
    await flush();
    s.speak('Alt');
    s.stop();
    await flush();
    expect(calls()).toEqual([['Alt', 'anna']]);
  });
});
