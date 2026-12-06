import { Image, StyleSheet, Text } from 'react-native';
import { FitPictogram, isPicId } from '../pictograms';
import type { Pic } from '../domain/types';
import { photoUri } from '../services/photos';
import { C, FONT } from '../theme';

interface Props {
  pic: Pic | null;
  /** Höchstgröße des Symbols in Entwurfs-Pixeln */
  size: number;
  /** Wird gezeigt, wenn kein Bild gesetzt ist (nur für die Familie relevant). */
  fallbackText?: string;
  fill?: boolean;
  textSize?: number;
}

/** Bild eines eigenen Feldes: Foto, Symbol oder (ohne Bild) der Satz als Text. */
export function PicView({ pic, size, fallbackText, fill = false, textSize = 26 }: Props) {
  if (pic?.kind === 'photo') {
    const uri = photoUri(pic.file);
    if (uri) {
      return <Image source={{ uri }} style={fill ? styles.photoFill : styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />;
    }
  }
  if (pic?.kind === 'symbol' && isPicId(pic.id)) {
    return <FitPictogram id={pic.id} max={size} />;
  }
  if (!fallbackText) return null;
  return (
    <Text style={[styles.text, { fontSize: textSize }]} numberOfLines={4}>
      {fallbackText}
    </Text>
  );
}

const styles = StyleSheet.create({
  photo: { width: '88%', height: '88%', borderRadius: 16 },
  photoFill: { width: '100%', height: '100%' },
  text: { fontFamily: FONT.bold, color: C.muted, textAlign: 'center', padding: 12, lineHeight: undefined },
});
