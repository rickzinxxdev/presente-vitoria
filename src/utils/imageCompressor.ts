/**
 * Utilitário de compressão de imagens em lote no navegador
 * Converte fotos pesadas do celular (48MP / 12MP / JPG) em imagens otimizadas (max 1280px)
 * para carregamento instantâneo e sincronização no Firestore / localStorage.
 *
 * A foto é salva como data URL dentro do documento do Firestore, que tem
 * limite de 1 MiB por documento. Por isso a compressão reduz qualidade e
 * tamanho até caber no orçamento abaixo, em vez de deixar a sincronização
 * falhar em silêncio com foto grande/detalhada.
 */

export interface ProcessedImage {
  src: string;
  name: string;
  sizeKb: number;
}

// ~900 mil caracteres de data URL ≈ 675 KB binários: cabe no documento do
// Firestore (1 MiB) junto com legenda/tag/data, com folga.
const MAX_DATA_URL_CHARS = 900_000;

export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.85
): Promise<ProcessedImage> {
  const bitmap = await loadBitmap(file);
  try {
    let dimension = maxDimension;
    let currentQuality = quality;
    let dataUrl = renderToDataUrl(bitmap, dimension, currentQuality);

    // Reduz qualidade primeiro, depois o tamanho, até caber no orçamento.
    while (dataUrl.length > MAX_DATA_URL_CHARS) {
      if (currentQuality > 0.5) {
        currentQuality = Math.max(0.5, currentQuality - 0.12);
      } else if (dimension > 640) {
        dimension = Math.round(dimension * 0.8);
      } else {
        break;
      }
      dataUrl = renderToDataUrl(bitmap, dimension, currentQuality);
    }

    return {
      src: dataUrl,
      name: file.name,
      sizeKb: Math.round((dataUrl.length * 3) / 4 / 1024),
    };
  } finally {
    if ("close" in bitmap) bitmap.close();
  }
}

type LoadedBitmap = ImageBitmap | HTMLImageElement;

async function loadBitmap(file: File): Promise<LoadedBitmap> {
  // createImageBitmap com imageOrientation respeita a rotação EXIF das
  // fotos do celular (foto em pé não entra deitada na galeria).
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Formato que o navegador não decodifica (ex.: HEIC fora do Safari):
      // cai para o caminho clássico, que rejeita com erro claro se falhar.
    }
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Erro ao ler o arquivo"));
    reader.readAsDataURL(file);
  });

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("Formato de foto não suportado neste navegador"));
    img.src = dataUrl;
  });
}

function renderToDataUrl(
  bitmap: LoadedBitmap,
  maxDimension: number,
  quality: number
): string {
  const sourceWidth = bitmap.width;
  const sourceHeight = bitmap.height;
  let width = sourceWidth;
  let height = sourceHeight;

  if (width > maxDimension || height > maxDimension) {
    if (width > height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Erro ao processar a foto neste navegador");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);

  // WebP quando suportado; JPEG como reserva.
  let dataUrl = canvas.toDataURL("image/webp", quality);
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  return dataUrl;
}

/**
 * Abre direto a galeria de fotos do celular para escolher as fotos.
 *
 * Usa o input nativo com accept="image/*" e SEM capture: no Android/Chrome
 * isso abre o seletor de fotos do sistema (galeria), com seleção múltipla.
 * Não usar showOpenFilePicker aqui: ele abre o gerenciador de arquivos
 * genérico (Documentos/Downloads), que é justamente o que não queremos.
 */
export async function pickDevicePhotos(): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    // Sem input.capture: capture forçaria a câmera em vez da galeria.
    input.style.display = "none";

    let settled = false;
    const finish = (files: File[]) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(files);
    };

    input.onchange = () => finish(Array.from(input.files || []));
    input.oncancel = () => finish([]);

    // Alguns navegadores Android só disparam o seletor com o input no DOM.
    document.body.appendChild(input);
    input.click();
  });
}
