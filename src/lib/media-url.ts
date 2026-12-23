import 'server-only';

// Public address of the folder that holds uploaded files.
export const mediaBase = () => `${process.env.SUPABASE_URL ?? ''}/storage/v1/object/public/media/`;
export const mediaUrl = (path: string) => mediaBase() + path;
