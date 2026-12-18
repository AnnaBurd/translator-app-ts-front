import { resolveApiUrl } from "../config";

/** Placeholder avatar with the first letter of the user's name */
export const getAvatarPlaceholderUrl = (name?: string, background = "deeeff") =>
  `https://ui-avatars.com/api/?size=64&font-size=0.4&bold=true&background=${background}&color=718398&name=${encodeURIComponent(
    name ? name[0] : ""
  )}`;

/**
 * Get displayable user photo url.
 * The API returns `photoUrl` as a relative path (e.g. `/api/users/<id>/photo?v=<timestamp>`), an absolute http(s) url, or an empty value.
 */
export const getUserPhotoUrl = (
  photoUrl?: string,
  name?: string,
  placeholderBackground?: string
) =>
  resolveApiUrl(photoUrl, getAvatarPlaceholderUrl(name, placeholderBackground));
