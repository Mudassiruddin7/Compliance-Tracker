import { createClient } from '@supabase/supabase-js';

import { mapTask, normalizeClientRow, normalizeTaskRow, sortTasksForDefaultView, summarizeClients } from './models.js';

function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getSupabaseAdmin() {
  return createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function unwrap({ data, error }) {
  if (error) {
    throw error;
  }

  return data;
}

export function createSupabaseDataSource() {
  const supabase = getSupabaseAdmin();

  return {
    async listClients(comparedTo) {
      const [clients, tasks] = await Promise.all([
        unwrap(
          await supabase
            .from('clients')
            .select('id, company_name, country, entity_type')
            .order('company_name', { ascending: true }),
        ),
        unwrap(await supabase.from('tasks').select('id, client_id, due_date, status, priority, title')),
      ]);

      return summarizeClients(clients, tasks, comparedTo);
    },

    async getClientById(clientId) {
      const client = unwrap(
        await supabase
          .from('clients')
          .select('id, company_name, country, entity_type')
          .eq('id', clientId)
          .maybeSingle(),
      );

      return client ? normalizeClientRow(client) : null;
    },

    async listTasksByClient(clientId, filters, comparedTo) {
      let query = supabase
        .from('tasks')
        .select(
          'id, client_id, title, description, category, due_date, status, priority, created_at, updated_at',
        )
        .eq('client_id', clientId);

      if (filters.status === 'overdue') {
        query = query.lt('due_date', comparedTo).neq('status', 'completed');
      } else if (filters.status) {
        query = query.eq('status', filters.status);
      }

      if (filters.category) {
        query = query.eq('category', filters.category);
      }

      const rows = unwrap(await query);
      return sortTasksForDefaultView(rows.map((row) => normalizeTaskRow(row))).map((row) =>
        mapTask(row, comparedTo),
      );
    },

    async createTask(clientId, payload, comparedTo) {
      const row = unwrap(
        await supabase
          .from('tasks')
          .insert({
            client_id: clientId,
            title: payload.title,
            description: payload.description,
            category: payload.category,
            due_date: payload.dueDate,
            status: payload.status,
            priority: payload.priority,
          })
          .select(
            'id, client_id, title, description, category, due_date, status, priority, created_at, updated_at',
          )
          .single(),
      );

      return mapTask(row, comparedTo);
    },

    async updateTaskStatus(taskId, status, comparedTo) {
      const row = unwrap(
        await supabase
          .from('tasks')
          .update({ status })
          .eq('id', taskId)
          .select(
            'id, client_id, title, description, category, due_date, status, priority, created_at, updated_at',
          )
          .maybeSingle(),
      );

      return row ? mapTask(row, comparedTo) : null;
    },

    async getTaskById(taskId, comparedTo) {
      const row = unwrap(
        await supabase
          .from('tasks')
          .select(
            'id, client_id, title, description, category, due_date, status, priority, created_at, updated_at',
          )
          .eq('id', taskId)
          .maybeSingle(),
      );

      return row ? mapTask(row, comparedTo) : null;
    },
  };
}
