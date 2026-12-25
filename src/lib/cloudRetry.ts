interface RequestResult {
  status: number;
  error: unknown;
}

export async function retryTransientRequest<T extends RequestResult>(
  request: () => PromiseLike<T>,
  isCurrent: () => boolean,
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
): Promise<T> {
  let result = await request();
  for (const delay of [300, 600]) {
    if (!result.error || !isCurrent() ||
      !(result.status === 0 || result.status === 408 || result.status === 429 ||
        (result.status >= 500 && result.status <= 599))) {
      break;
    }
    await wait(delay);
    if (!isCurrent()) break;
    result = await request();
  }
  return result;
}
