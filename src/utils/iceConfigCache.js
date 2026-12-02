const CACHE_TTL_MS = 5 * 60 * 1000;
const EXPIRY_MARGIN_MS = 1000;

export function iceConfigCacheExpiry(config, now, requestStartedAt = now) {
    // Older APIs embed the Unix timestamp in ephemeral TURN usernames.
    const legacyExpiries = (config?.iceServers || []).flatMap(({ username }) => {
        const match = /^(\d{10,}):/.exec(username || "");
        return match ? [Number(match[1]) * 1000] : [];
    });
    const configured = config?.turnCredentialsExpireAt ?? Infinity;
    if (configured !== Infinity && !Number.isFinite(configured)) return now;
    const expiry = Math.min(configured, ...legacyExpiries);
    const localExpiry = Number.isFinite(config?.serverTime)
        ? requestStartedAt + expiry - config.serverTime
        : expiry;
    return Math.min(now + CACHE_TTL_MS, localExpiry - EXPIRY_MARGIN_MS);
}
