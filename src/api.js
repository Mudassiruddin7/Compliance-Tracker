const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(payload?.error?.message || 'The request could not be completed.');
    error.code = payload?.error?.code;
    error.details = payload?.error?.details;
    throw error;
  }

  return payload;
}

export async function fetchClients() {
  const payload = await request('/clients');
  return payload.data;
}

export async function fetchTasks({ clientId, status, category }) {
  const params = new URLSearchParams();

  if (status) {
    params.set('status', status);
  }

  if (category) {
    params.set('category', category);
  }

  const suffix = params.toString() ? `?${params.toString()}` : '';
  return request(`/clients/${clientId}/tasks${suffix}`);
}

export async function createTask(clientId, values) {
  const payload = await request(`/clients/${clientId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(values),
  });

  return payload.data;
}

export async function updateTaskStatus({ taskId, status }) {
  const payload = await request(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

  return payload.data;
}
