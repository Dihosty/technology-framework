function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options = {}) {
  const {
    retries = 3,
    timeoutMs = 5000,
    headers = {},
    ...fetchOptions
  } = options;

  for (let attempt = 0; attempt < retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        const error = new Error(
          `Request failed with status ${response.status}`,
        );
        error.statusCode = response.status;
        throw error;
      }

      return response;
    } catch (error) {
      clearTimeout(timer);

      if (attempt === retries - 1) {
        throw error;
      }

      await delay(1000 * 2 ** attempt);
    }
  }

  throw new Error('Request failed');
}

export { fetchWithRetry };
