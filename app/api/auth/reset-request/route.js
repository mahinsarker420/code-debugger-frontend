// This route has been consolidated into /api/auth?action=reset-request
export function DELETE() {
  return new Response(null, { status: 410 });
}
