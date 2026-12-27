import { supabase } from './supabase';
import type { Category, ContentFile, ContentItem, Space, ThemeSettings } from '../types';

export async function fetchPublicItems(space?: Space) {
  let query = supabase.from('content_items').select('*')
    .eq('status', 'published').is('deleted_at', null).eq('visibility', 'public')
    .order('pinned', { ascending: false }).order('updated_at', { ascending: false });
  if (space && space !== 'unassigned') query = query.eq('space', space);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as ContentItem[];
}

export async function fetchAdminItems() {
  const { data, error } = await supabase.from('content_items').select('*')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data || []) as ContentItem[];
}

export async function fetchCategories(space?: Space) {
  let query = supabase.from('categories').select('*').eq('is_active', true).order('sort_order');
  if (space && space !== 'unassigned') query = query.eq('space', space);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as Category[];
}

export async function fetchPublicFiles() {
  const { data, error } = await supabase.from('content_files').select('*')
    .in('bucket_id', ['creche-public', 'creche-files']).order('sort_order');
  if (error) throw error;
  return (data || []) as ContentFile[];
}

export async function fetchAdminFiles() {
  const { data, error } = await supabase.from('content_files').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as ContentFile[];
}

export async function fetchFiles(contentId: string) {
  const { data, error } = await supabase.from('content_files').select('*')
    .eq('content_id', contentId).in('bucket_id', ['creche-public', 'creche-files']).order('sort_order');
  if (error) throw error;
  return (data || []) as ContentFile[];
}

export async function getFileUrl(file: ContentFile) {
  const storage = supabase.storage.from(file.bucket_id);
  if (file.bucket_id === 'creche-public' || file.bucket_id === 'creche-files') {
    return storage.getPublicUrl(file.storage_path).data.publicUrl;
  }
  const { data, error } = await storage.createSignedUrl(file.storage_path, 60 * 30);
  if (error) throw error;
  return data.signedUrl;
}

export async function fetchThemes() {
  const { data, error } = await supabase.from('site_settings').select('scope,settings_json');
  if (error) throw error;
  return (data || []) as { scope: string; settings_json: ThemeSettings }[];
}
