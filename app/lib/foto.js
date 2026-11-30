// Le foto vengono ridotte nel browser prima del caricamento: lato lungo al massimo 1600 px, in WebP.
// Una foto dal telefono passa da qualche MB a poche centinaia di kB: meno traffico da Supabase per ogni visitatore.
export const LATO_MAX = 1600;
const QUALITA = 0.8;

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

export async function comprimiFoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file); // applica già la rotazione EXIF delle foto da telefono
  } catch {
    return file;
  }
  const scala = Math.min(1, LATO_MAX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scala);
  canvas.height = Math.round(bitmap.height * scala);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // I browser che non sanno scrivere WebP restituiscono PNG: allora JPEG, tranne per le PNG, che possono essere trasparenti.
  let blob = await toBlob(canvas, 'image/webp', QUALITA);
  if (blob?.type !== 'image/webp') blob = file.type === 'image/png' ? null : await toBlob(canvas, 'image/jpeg', QUALITA);

  // Se la versione ridotta non pesa meno, l'originale era già piccola: si tiene quella.
  return blob && blob.size < file.size ? blob : file;
}
