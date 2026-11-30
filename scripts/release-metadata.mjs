export const repository = 'abhi-jith23/abhi-jith23.github.io';
export const imageRepository = 'ghcr.io/abhi-jith23/personal-webpage';
export const digestPattern = /^sha256:[0-9a-f]{64}$/;
export const commitPattern = /^[0-9a-f]{40}$/;
export const renderServiceIdPattern = /^srv-[a-z0-9]+$/;
export const renderDeploymentIdPattern = /^dep-[a-z0-9]+$/;

export function digestFromReference(reference) {
  const [name, digest, extra] = (reference ?? '').split('@');
  if (name !== imageRepository || !digestPattern.test(digest) || extra !== undefined) {
    throw new Error('Expected an immutable image reference in the approved GHCR repository.');
  }
  return digest;
}
