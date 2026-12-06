import { DummyTile, Tile } from '../components/Tile';
import { Grid4x2 } from '../components/Grid';
import { Header } from '../components/Header';
import { PicView } from '../components/PicView';
import { Screen } from '../components/Screen';
import { YesNo } from '../components/YesNo';
import { SLOT_COLORS, START_TILES } from '../content/startTiles';
import { fieldUsable } from '../domain/fieldRules';
import { FitPictogram } from '../pictograms';
import { useApp } from '../state/appStore';
import { go, goSettings } from '../state/nav';

export default function StartScreen() {
  const config = useApp((s) => s.config);
  const put = useApp((s) => s.put);

  return (
    <Screen header={<Header main onGear={() => goSettings('/einstellungen/pin')} />}>
      <YesNo main />
      <Grid4x2>
        {START_TILES.map((t) =>
          t.opensScreen ? (
            // Schmerzen öffnet ohne Ton; gesprochen wird erst ab der Körperstelle.
            <Tile key={t.id} testID={`tile-${t.id}`} bg={t.bg} bd={t.bd} label={t.label} chevron onTap={() => go('/schmerz')}>
              <FitPictogram id={t.id} max={172} />
            </Tile>
          ) : (
            <Tile
              key={t.id}
              testID={`tile-${t.id}`}
              bg={t.bg}
              bd={t.bd}
              label={t.label}
              onTap={() => put(config.top[t.id as keyof typeof config.top] || t.say)}
            >
              <FitPictogram id={t.id} max={172} />
            </Tile>
          ),
        )}
        {config.custom.map((f, i) => {
          if (!fieldUsable(f)) return <DummyTile key={`c${i}`} />;
          const [bg, bd] = SLOT_COLORS[i];
          if (f.type === 'seite') {
            return (
              <Tile
                key={`c${i}`}
                testID={`field-${i}`}
                bg={bg}
                bd={bd}
                label={`Eigene Seite ${i + 1}`}
                chevron
                onTap={() => go(`/seite/${i}`, f.text.trim())}
              >
                <PicView pic={f.pic} size={172} fallbackText={f.text || `Seite ${i + 1}`} />
              </Tile>
            );
          }
          return (
            <Tile key={`c${i}`} testID={`field-${i}`} bg={bg} bd={bd} label={f.text} onTap={() => put(f.text)}>
              <PicView pic={f.pic} size={172} fallbackText={f.text} />
            </Tile>
          );
        })}
      </Grid4x2>
    </Screen>
  );
}
