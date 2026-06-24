import { createClient } from '@/utils/supabase/client';
import {
  Document,
  Activity,
  DocumentRow,
  ActivityRow,
  DocumentStatus,
  mapDocumentRow,
  mapActivityRow,
} from '@/types';

function getSupabase() {
  return createClient();
}

export async function fetchDocuments(): Promise<Document[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching documents:', error);
    return [];
  }

  return (data as DocumentRow[]).map(mapDocumentRow);
}

export async function fetchActivities(): Promise<Activity[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Error fetching activities:', error);
    return [];
  }

  return (data as ActivityRow[]).map(mapActivityRow);
}

export async function insertDocument(
  doc: Omit<Document, 'id'>
): Promise<Document | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('documents')
    .insert({
      nomor_surat: doc.nomorSurat,
      judul: doc.judul,
      tanggal: doc.tanggal,
      kategori: doc.kategori,
      status: doc.status,
      pengirim: doc.pengirim,
      penerima: doc.penerima,
      deskripsi: doc.deskripsi,
      tipe_arsip: doc.tipeArsip,
      file_name: doc.fileName || null,
      file_size: doc.fileSize || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error inserting document:', error.message, error.details, error.hint);
    return null;
  }

  return mapDocumentRow(data as DocumentRow);
}

export async function updateDocumentStatus(
  id: string,
  newStatus: DocumentStatus
): Promise<boolean> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('documents')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) {
    console.error('Error updating document status:', error.message);
    return false;
  }

  return true;
}

export async function deleteDocument(id: string): Promise<boolean> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting document:', error.message);
    return false;
  }

  return true;
}

export async function insertActivity(
  activity: Omit<Activity, 'id' | 'timeAgo'>
): Promise<Activity | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('activities')
    .insert({
      type: activity.type,
      title: activity.title,
      description: activity.description,
      timestamp: activity.timestamp,
    })
    .select()
    .single();

  if (error) {
    console.error('Error inserting activity:', error.message);
    return null;
  }

  return mapActivityRow(data as ActivityRow);
}

export async function clearActivities(): Promise<boolean> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('activities')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (error) {
    console.error('Error clearing activities:', error.message);
    return false;
  }

  return true;
}
