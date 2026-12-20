const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #168BFF 0%, #6366F1 100%)",
  "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
  "linear-gradient(135deg, #06B6D4 0%, #2563EB 100%)",
  "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
  "linear-gradient(135deg, #10B981 0%, #0EA5E9 100%)",
  "linear-gradient(135deg, #F97316 0%, #A855F7 100%)",
];

/**
 * Returns a consistent gradient background for a given username.
 */
export function getAvatarGradient(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

export function getInitial(name = "") {
  const trimmed = String(name).trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}
