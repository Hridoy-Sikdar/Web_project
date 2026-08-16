export function ok(data) {
  return { success: true, data };
}

export function err(message, code = 400) {
  const error = new Error(message);
  error.statusCode = code;
  throw error;
}
