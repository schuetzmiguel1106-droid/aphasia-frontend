import { mayUseInternet, pickGermanVoice } from '../voices';

const v = (id: string, language = 'de-DE', enhanced = true) => ({ id, name: id, language, enhanced });

describe('Gerätestimmen', () => {
  it('erkennt Online-Stimmen und Verweise', () => {
    for (const id of ['de-de-x-deg-network', 'de-de-x-deg-server', 'de-DE-language']) expect(mayUseInternet(id)).toBe(true);
    for (const id of ['de-de-x-deg-local', 'de-DE-SMTf00', 'com.apple.voice.compact.de-DE.Anna']) expect(mayUseInternet(id)).toBe(false);
  });
  it('wählt de-DE vor anderen deutschen Stimmen', () => {
    expect(pickGermanVoice([v('at', 'de-AT'), v('de', 'de-DE', false), v('en', 'en-US')])?.id).toBe('de');
    expect(pickGermanVoice([v('en', 'en-US')])).toBeNull();
  });
});
