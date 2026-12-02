
import { supabase } from './supabase';
import type {
  RoadmapConfig,
  RoadmapPhase,
  Roadmap,
} from '../types';

interface RoadmapRow {
  id: string;
  user_id: string;
  title: string;
  description: string;
  config: RoadmapConfig;
  phases: RoadmapPhase[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
export interface SavedRoadmap extends Roadmap {
  isActive: boolean;
}

// Convert database row into frontend Roadmap format
function mapRoadmap(row: RoadmapRow): SavedRoadmap {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    config: row.config,
    phases: row.phases,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isActive: row.is_active,
  };
}

// Create a new roadmap and make it active
export async function createRoadmap(
  roadmap: {
    title: string;
    description: string;
    config: RoadmapConfig;
    phases: RoadmapPhase[];
  }
): Promise<SavedRoadmap> {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Please login to save your roadmap.');
  }

  const { data, error } = await supabase
    .from('roadmaps')
    .insert({
      user_id: user.id,
      title: roadmap.title,
      description: roadmap.description,
      config: roadmap.config,
      phases: roadmap.phases,
      is_active: false,
    })
    .select('*')
    .single();

  if (error) throw error;

  const { error: activeError } = await supabase.rpc(
    'set_active_roadmap',
    { target_roadmap_id: data.id }
  );

  if (activeError) throw activeError;

  return mapRoadmap(data as RoadmapRow);
}

// Fetch all saved roadmaps of logged-in user
export async function getRoadmaps(): Promise<SavedRoadmap[]> {
  const { data, error } = await supabase
    .from('roadmaps')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data as RoadmapRow[]).map(mapRoadmap);
}

// Update roadmap progress
export async function updateRoadmap(
  roadmapId: string,
  phases: RoadmapPhase[]
): Promise<void> {
  const { error } = await supabase
    .from('roadmaps')
    .update({
      phases,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roadmapId);

  if (error) throw error;
}

// Switch active roadmap
export async function setActiveRoadmap(
  roadmapId: string
): Promise<void> {
  const { error } = await supabase.rpc(
    'set_active_roadmap',
    { target_roadmap_id: roadmapId }
  );

  if (error) throw error;
}


// Delete a saved roadmap
export async function deleteRoadmap(
  roadmapId: string
): Promise<void> {
  const { error } = await supabase
    .from('roadmaps')
    .delete()
    .eq('id', roadmapId);

  if (error) throw error;
}