import { respondWithError } from '../../server/http.js';

function toQueryObject(url) {
  const query = {};

  for (const [key, value] of url.searchParams.entries()) {
    query[key] = value;
  }

  return query;
}

async function readJsonBody(request) {
  if (request.body && typeof request.body === 'object') {
    return request.body;
  }

  const chunks = [];

  for await (const chunk of request) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

export function createVercelHandler({ methods, buildParams = () => ({}), action }) {
  return async function handler(request, response) {
    if (!methods.includes(request.method)) {
      return respondWithError(
        response,
        405,
        'method_not_allowed',
        `Method ${request.method} is not allowed for this route.`,
      );
    }

    const url = new URL(request.url, 'https://vercel.local');
    request.query = {
      ...(request.query || {}),
      ...toQueryObject(url),
    };
    request.params = buildParams(request);

    if (request.method === 'POST' || request.method === 'PATCH') {
      request.body = await readJsonBody(request);
    }

    try {
      await action(request, response);
    } catch (error) {
      if (error?.name === 'ValidationError') {
        return respondWithError(
          response,
          422,
          'validation_error',
          'Please review the submitted fields and try again.',
          error.details,
        );
      }

      console.error(error);
      return respondWithError(
        response,
        500,
        'internal_error',
        'An unexpected error occurred while processing the request.',
      );
    }
  };
}
