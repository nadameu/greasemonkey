export class CustomError extends Error {
  name = 'CustomError';
  constructor(
    message?: string,
    public payload?: unknown
  ) {
    super(message);
  }
}

export function try_catch(fn: () => void) {
  try {
    fn();
  } catch (err) {
    console.group('<gmail-numproc>');
    console.error(err);
    if (err instanceof CustomError) {
      console.debug(err.payload);
    }
    console.groupEnd();
  }
}
