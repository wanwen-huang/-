export function compressImageFile(
  file: File,
  options: { maxWidth?: number; preserveAlpha?: boolean } = {}
): Promise<string> {
  const { maxWidth = 1024, preserveAlpha = false } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('無效的圖片格式'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('畫布初始化失敗'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = preserveAlpha ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, preserveAlpha ? undefined : 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
