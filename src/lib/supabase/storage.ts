import { supabase } from "./client";
import { v4 as uuidv4 } from "uuid";

/**
 * Uploads an image to the Supabase Storage bucket 'imagens'.
 * Generates a unique path: `${pasta}/${uuidv4()}-${file.name}`
 * 
 * @param file The file to upload
 * @param pasta The subfolder inside the bucket ('carousel' | 'galeria' | 'capas')
 * @returns An object containing the public URL and the internal storage path
 */
export async function uploadImagem(
  file: File,
  pasta: "carousel" | "galeria" | "capas"
): Promise<{ url: string; path: string }> {
  // Normalize file name by replacing spaces and non-ascii characters
  const cleanName = file.name
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9.\-_]/g, "");
  const path = `${pasta}/${uuidv4()}-${cleanName}`;

  const { error } = await supabase.storage
    .from("imagens")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from("imagens")
    .getPublicUrl(path);

  return {
    url: publicUrlData.publicUrl,
    path: path,
  };
}

/**
 * Deletes an image from the Supabase Storage bucket 'imagens' using its storage path.
 * 
 * @param storagePath The internal path of the image (e.g., 'carousel/uuid-filename.jpg')
 */
export async function deleteImagem(storagePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from("imagens")
    .remove([storagePath]);

  if (error) {
    throw new Error(`Deletion failed: ${error.message}`);
  }
}

/**
 * Uploads a music/audio file to the Supabase Storage bucket 'imagens'.
 * Generates a unique path: `musicas/${uuidv4()}-${file.name}`
 */
export async function uploadMusica(
  file: File
): Promise<{ url: string; path: string }> {
  // Normalize file name by replacing spaces and non-ascii characters
  const cleanName = file.name
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9.\-_]/g, "");
  const path = `musicas/${uuidv4()}-${cleanName}`;

  const { error } = await supabase.storage
    .from("imagens")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Music upload failed: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from("imagens")
    .getPublicUrl(path);

  return {
    url: publicUrlData.publicUrl,
    path: path,
  };
}

/**
 * Deletes a music file from the Supabase Storage bucket 'imagens'.
 */
export async function deleteMusica(storagePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from("imagens")
    .remove([storagePath]);

  if (error) {
    throw new Error(`Music deletion failed: ${error.message}`);
  }
}

