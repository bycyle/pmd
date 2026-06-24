import { useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';
import {
  Document,
  Activity,
  DocumentRow,
  ActivityRow,
  mapDocumentRow,
  mapActivityRow,
} from '@/types';

interface UseSupabaseRealtimeOptions {
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  setActivities: React.Dispatch<React.SetStateAction<Activity[]>>;
}

export function useSupabaseRealtime({ setDocuments, setActivities }: UseSupabaseRealtimeOptions) {
  const supabaseRef = useRef(createClient());
  const supabase = supabaseRef.current;

  useEffect(() => {
    const docsChannel: RealtimeChannel = supabase
      .channel('realtime-documents')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'documents' },
        (payload) => {
          const eventType = payload.eventType;

          if (eventType === 'INSERT') {
            const newRow = payload.new as unknown as DocumentRow;
            const mapped = mapDocumentRow(newRow);
            setDocuments((prev) => {
              const existingIndex = prev.findIndex(
                (d) => d.nomorSurat === mapped.nomorSurat || d.id === mapped.id
              );
              if (existingIndex >= 0) {
                const updated = [...prev];
                updated[existingIndex] = mapped;
                return updated;
              }
              return [mapped, ...prev];
            });
          }

          if (eventType === 'UPDATE') {
            const updatedRow = payload.new as unknown as DocumentRow;
            const mapped = mapDocumentRow(updatedRow);
            setDocuments((prev) =>
              prev.map((doc) =>
                doc.id === mapped.id ? mapped : doc
              )
            );
          }

          if (eventType === 'DELETE') {
            const deletedId = payload.old.id as string;
            setDocuments((prev) => prev.filter((doc) => doc.id !== deletedId));
          }
        }
      )
      .subscribe();

    const actsChannel: RealtimeChannel = supabase
      .channel('realtime-activities')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'activities' },
        (payload) => {
          const eventType = payload.eventType;

          if (eventType === 'INSERT') {
            const newRow = payload.new as unknown as ActivityRow;
            const mapped = mapActivityRow(newRow);
            setActivities((prev) => {
              const isDuplicate = prev.some(
                (a) =>
                  a.id === mapped.id ||
                  (a.title === mapped.title &&
                    a.description === mapped.description &&
                    Math.abs(new Date(a.timestamp).getTime() - new Date(mapped.timestamp).getTime()) < 5000)
              );
              if (isDuplicate) {
                return prev.map((a) =>
                  a.title === mapped.title && a.description === mapped.description
                    ? mapped
                    : a
                );
              }
              return [mapped, ...prev];
            });
          }

          if (eventType === 'DELETE') {
            const deletedId = payload.old.id as string;
            setActivities((prev) => prev.filter((act) => act.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(docsChannel);
      supabase.removeChannel(actsChannel);
    };
  }, [setDocuments, setActivities, supabase]);
}
