import { createRouteHandlers } from '../../../server/routes.js';
import { createSupabaseDataSource } from '../../../server/supabase-data.js';
import { createVercelHandler } from '../../_lib/vercel.js';

const handlers = createRouteHandlers(createSupabaseDataSource());

export default createVercelHandler({
  methods: ['GET', 'POST'],
  buildParams: (request) => ({ id: request.query?.id }),
  action(request, response) {
    if (request.method === 'GET') {
      return handlers.getClientTasks(request, response);
    }

    return handlers.createTask(request, response);
  },
});
