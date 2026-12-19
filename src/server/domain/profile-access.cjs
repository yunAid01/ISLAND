'use strict';
// Only call this with a user returned by the authentication provider's verified-user API.
// Opaque account identifiers are injected via private environment settings.
function createProfilePolicy({ yun, park } = {}) {
  if (typeof yun !== 'string' || !yun.trim() || typeof park !== 'string' || !park.trim() || yun === park) {
    throw new Error('Two distinct server-side account identifiers are required');
  }
  const profiles = new Map([[yun, 'yun'], [park, 'park']]);
  return (verifiedUser, selectedProfile) => {
    if (typeof verifiedUser?.id !== 'string' || !verifiedUser.id) return { status: 401 };
    const assignedProfile = profiles.get(verifiedUser.id);
    if (!assignedProfile) return { status: 403 };
    if (selectedProfile !== undefined && selectedProfile !== assignedProfile) return { status: 403 };
    return { status: 200, profile: assignedProfile };
  };
}
module.exports = { createProfilePolicy };
