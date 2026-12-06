import { useLocalSearchParams } from 'expo-router';
import { Grid4x2 } from '../../components/Grid';
import { Header } from '../../components/Header';
import { PicView } from '../../components/PicView';
import { Screen } from '../../components/Screen';
import { EmptySlot, Tile } from '../../components/Tile';
import { YesNo } from '../../components/YesNo';
import { ITEM_COLORS, MAX_ITEMS } from '../../content/startTiles';
import { visibleItems } from '../../domain/fieldRules';
import { useApp } from '../../state/appStore';
import { goStart } from '../../state/nav';

/** Eigene Seite eines Feldes: bis zu 8 Sätze. Nach einem Satz geht es automatisch zum Start zurück. */
export default function OwnPage() {
  const { slot } = useLocalSearchParams<{ slot: string }>();
  const idx = Number(slot);
  const field = useApp((s) => s.config.custom[idx]);
  const items = visibleItems(field);

  return (
    <Screen header={<Header onHome={() => goStart('')} />}>
      <YesNo />
      <Grid4x2>
        {Array.from({ length: MAX_ITEMS }, (_, i) => {
          const it = items[i];
          if (!it) return <EmptySlot key={i} />;
          const [bg, bd] = ITEM_COLORS[i];
          return (
            <Tile key={i} testID={`item-${i}`} bg={bg} bd={bd} label={it.text} onTap={() => goStart(it.text)}>
              <PicView pic={it.pic} size={156} fallbackText={it.text} />
            </Tile>
          );
        })}
      </Grid4x2>
    </Screen>
  );
}
