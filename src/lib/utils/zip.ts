import JSZip from "jszip";
import { saveAs } from "file-saver";

interface ZipEntry {
  name: string;
  blob: Blob;
}

export async function downloadZip(
  entries: ZipEntry[],
  zipName: string = "compressed-images.zip"
): Promise<void> {
  const zip = new JSZip();

  for (const entry of entries) {
    zip.file(entry.name, entry.blob);
  }

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, zipName);
}
