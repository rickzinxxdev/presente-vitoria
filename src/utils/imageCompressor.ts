/**
 * Utilitário de compressão de imagens em lote no navegador
 * Converte fotos pesadas do celular (48MP / 12MP / HEIC / JPG) em imagens otimizadas (max 1280px)
 * para carregamento instantâneo e sincronização no Firestore / localStorage.
 */

export interface ProcessedImage {
  src: string;
  name: string;
  sizeKb: number;
}

export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.85
): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Redimensionar proporcionalmente se for maior que maxDimension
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
          // Fallback para o base64 original se o canvas falhar
          const rawBase64 = readerEvent.target?.result as string;
          resolve({
            src: rawBase64,
            name: file.name,
            sizeKb: Math.round(file.size / 1024),
          });
          return;
        }

        // Renderizar com suavização de imagem de alta qualidade
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        // Exportar em formato WebP (ou JPEG se não suportado)
        let compressedBase64 = canvas.toDataURL("image/webp", quality);
        if (!compressedBase64.startsWith("data:image/webp")) {
          compressedBase64 = canvas.toDataURL("image/jpeg", quality);
        }

        const estimatedSizeKb = Math.round((compressedBase64.length * 3) / 4 / 1024);

        resolve({
          src: compressedBase64,
          name: file.name,
          sizeKb: estimatedSizeKb,
        });
      };

      img.onerror = () => {
        reject(new Error("Erro ao carregar imagem para compressão"));
      };

      img.src = readerEvent.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error("Erro ao ler o arquivo"));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Função para solicitar seleção nativa de todas as fotos do dispositivo
 */
export async function pickDevicePhotos(): Promise<File[]> {
  // Se o navegador suporta showOpenFilePicker (Chrome, Edge, Opera, Android Chrome moderno)
  if ("showOpenFilePicker" in window) {
    try {
      const picker = (window as unknown as {
        showOpenFilePicker: (opts: {
          multiple: boolean;
          types: Array<{ description: string; accept: Record<string, string[]> }>;
        }) => Promise<Array<{ getFile: () => Promise<File> }>>;
      }).showOpenFilePicker;

      const handles = await picker({
        multiple: true,
        types: [
          {
            description: "Fotos da Galeria",
            accept: {
              "image/*": [".png", ".jpg", ".jpeg", ".webp", ".heic", ".heif", ".gif", ".bmp"],
            },
          },
        ],
      });

      const files: File[] = [];
      for (const handle of handles) {
        const file = await handle.getFile();
        files.push(file);
      }
      return files;
    } catch (err: unknown) {
      // Usuário cancelou ou rejeitou
      if ((err as { name?: string }).name === "AbortError") {
        return [];
      }
      console.warn("showOpenFilePicker falhou, usando input fallback:", err);
    }
  }

  // Fallback universal via input HTML5
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;

    input.onchange = () => {
      const files = Array.from(input.files || []);
      resolve(files);
    };

    input.oncancel = () => {
      resolve([]);
    };

    input.click();
  });
}
