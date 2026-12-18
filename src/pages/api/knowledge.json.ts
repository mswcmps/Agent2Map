import type { APIRoute } from 'astro';
import { knowledgePayload } from '../../lib/knowledge';

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(knowledgePayload()), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
