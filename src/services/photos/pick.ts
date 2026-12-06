import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type PhotoSource = 'camera' | 'library';
export const MAX_PHOTO_SIDE = 800;

export type PickResult = { ok: true; uri: string } | { ok: false; reason: 'canceled' | 'permission' | 'error' };

/** Foto aufnehmen oder wählen und auf höchstens 800 px (längste Seite), JPEG 0,8 verkleinern. */
export async function pickAndShrink(source: PhotoSource, base64 = false): Promise<PickResult & { base64?: string }> {
  try {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return { ok: false, reason: 'permission' };
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: false };
    const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled || !res.assets?.length) return { ok: false, reason: 'canceled' };
    const a = res.assets[0];
    const ctx = ImageManipulator.ImageManipulator.manipulate(a.uri);
    if (Math.max(a.width, a.height) > MAX_PHOTO_SIDE) {
      ctx.resize(a.width >= a.height ? { width: MAX_PHOTO_SIDE } : { height: MAX_PHOTO_SIDE });
    }
    const ref = await ctx.renderAsync();
    const out = await ref.saveAsync({ compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64 });
    return { ok: true, uri: out.uri, base64: out.base64 };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
