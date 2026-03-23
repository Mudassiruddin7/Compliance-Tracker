import { createRouteHandlers } from '../../server/routes.js';
import { createSupabaseDataSource } from '../../server/supabase-data.js';
import { createVercelHandler } from '../_lib/vercel.js';

const handlers = createRouteHandlers(createSupabaseDataSource());

export default createVercelHandler({
  methods: ['GET'],
  action: handlers.getClients,
});
