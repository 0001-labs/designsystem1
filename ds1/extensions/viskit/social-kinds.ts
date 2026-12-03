export type SocialKind = 'linkedin-message' | 'instagram-message' | 'facebook-message' | 'x-post';
export const SOCIAL_KINDS: readonly SocialKind[] = ['linkedin-message', 'instagram-message', 'facebook-message', 'x-post'];
export const isSocial = (kind: string): kind is SocialKind => (SOCIAL_KINDS as readonly string[]).includes(kind);
