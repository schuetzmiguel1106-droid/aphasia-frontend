import { Grid4x2 } from '../components/Grid';
import { Header } from '../components/Header';
import { PicView } from '../components/PicView';
import { Screen } from '../components/Screen';
import { DummyTile, Tile } from '../components/Tile';
import { YesNo } from '../components/YesNo';
import { PAGE1_FIELDS, SLOT_COLORS, START_TILES } from '../content/startTiles';
import { fieldUsable } from '../domain/fieldRules';
import type { Field } from '../domain/types';
import { FitPictogram } from '../pictograms';
import { useApp } from '../state/appStore';
import { go, goSettings } from '../state/nav';

/** Eigenes Feld der Familie. Nach einem Satz bleibt die aktuelle Seite stehen. */
function OwnField({ f, i }: { f: Field; i: number }) {
  const put = useApp((s) => s.put);
  if (!fieldUsable(f)) return <DummyTile />;
  const [bg, bd] = SLOT_COLORS[i];
  // Ältere Felder mit eigener Seite funktionieren weiter; neu anlegen kann man sie nicht mehr.
  const page = f.type === 'seite';
  return (
    <Tile
      testID={`field-${i}`}
      bg={bg}
      bd={bd}
      label={page ? `Eigene Seite ${i + 1}` : f.text}
      chevron={page}
      onTap={() => (page ? go(`/seite/${i}`, f.text.trim()) : put(f.text))}
    >
      <PicView pic={f.pic} size={172} fallbackText={f.text || `Seite ${i + 1}`} />
    </Tile>
  );
}

export default function StartScreen() {
  const config = useApp((s) => s.config);
  const put = useApp((s) => s.put);
  const page = useApp((s) => s.startPage);
  const own = config.custom.map((f, i) => <OwnField key={`c${i}`} f={f} i={i} />);

  return (
    <Screen header={<Header main onGear={() => goSettings('/einstellungen/pin')} />}>
      <YesNo main />
      {page === 1 ? (
        <Grid4x2 key="p2">{own.slice(PAGE1_FIELDS)}</Grid4x2>
      ) : (
        <Grid4x2 key="p1">
          {START_TILES.map((t) => (
            <Tile
              key={t.id}
              testID={`tile-${t.id}`}
              bg={t.bg}
              bd={t.bd}
              label={t.label}
              chevron={t.opensScreen}
              // Schmerzen öffnet ohne Ton; gesprochen wird erst ab der Körperstelle.
              onTap={() => (t.opensScreen ? go('/schmerz') : put(config.top[t.id as keyof typeof config.top] || t.say))}
            >
              <FitPictogram id={t.id} max={172} />
            </Tile>
          ))}
          {own.slice(0, PAGE1_FIELDS)}
        </Grid4x2>
      )}
    </Screen>
  );
}
