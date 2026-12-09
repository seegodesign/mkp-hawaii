import { requestWithMetadata } from '@tinacms/astro';
import client from '../../../tina/__generated__/client';
import type { CommunityCoordinatorsQuery } from '../../../tina/__generated__/types';

export type CommunityCoordinatorDirectory = CommunityCoordinatorsQuery['communityCoordinators'];

// Register the shared document with the current page's Tina island so edits
// update every page using the directory, including live previews.
export async function getCommunityCoordinators() {
  const result = await requestWithMetadata(client.queries.communityCoordinators({
    relativePath: 'community-coordinators.json',
  }));
  if (!result.data.communityCoordinators) throw new Error('Community coordinator settings are missing.');
  return result.data.communityCoordinators;
}
