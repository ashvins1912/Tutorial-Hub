/** Use a fresh URL so a shared problem, invite, or lesson never overrides the version link. */
export const studyHref = '?version=2';

export function initialStudio(search: string) {
  const params = new URLSearchParams(search);
  return params.get('version') === '2' && !params.has('sharedProblem') && !params.has('lesson')
    ? 'start'
    : 'ai-engineering';
}
