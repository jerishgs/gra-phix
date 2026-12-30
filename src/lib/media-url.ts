import 'server-only';
import { fileUrl } from '@/cms/artwork';

// Public address of the folder that holds uploaded files.
export const mediaBase = () => `${process.env.SUPABASE_URL ?? ''}/storage/v1/object/public/media/`;
export const mediaUrl = (path: string) => fileUrl(mediaBase(), path);
