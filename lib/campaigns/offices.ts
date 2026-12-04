import { readdir } from "node:fs/promises";
import path from "node:path";

const supportedImage = /\.(avif|gif|jpe?g|png|webp)$/i;

export type OfficeImage = {
  src: string;
  name: string;
};

export async function listOfficeImages(): Promise<OfficeImage[]> {
  const directory = path.join(process.cwd(), "public", "offices");
  const files = await readdir(directory, { withFileTypes: true });

  return files
    .filter((file) => file.isFile() && supportedImage.test(file.name))
    .map((file) => {
      const baseName = path.parse(file.name).name
        .replace(/[_-]+/g, " ")
        .replace(/\s+empty office$/i, "")
        .trim();

      return {
        src: `/offices/${file.name}`,
        name: baseName.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
