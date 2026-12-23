import axios from "axios";
import httpStatus from "http-status";
import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { iceConfigCacheExpiry } from "../utils/iceConfigCache";
import { useNavigate } from "react-router-dom";
import server from "../environment";

export const AuthContext = createContext({});
let sessionGeneration = 0;
const BADGE_CACHE_TTL_MS = 15000;

// Base API client pointing to /api/v1 with 60s timeout for Render free tier wakeups
const api = axios.create({
    baseURL: `${server}/api/v1`,
    timeout: 60000,
});

// Request interceptor to automatically attach JWT Bearer token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token && !config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        config.engazeSessionGeneration = sessionGeneration;
        config.engazeRequestToken = config.headers.Authorization?.startsWith("Bearer ")
            ? config.headers.Authorization.slice(7) : null;
        return config;
    },
    (error) => { throw error; },
    { synchronous: true }
);

export const AuthProvider = ({ children }) => {
    const [logoutWarning, setLogoutWarning] = useState("");
    const [userData, setUserData] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState([]);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
    const [unreadChatCount, setUnreadChatCount] = useState(0);
    const [activeChatConversationId, setActiveChatConversationId] = useState(null);
    const activeChatConvIdRef = useRef(null);
    const iceCache = useRef(null);
    const badgeInFlightRef = useRef(new Map());
    const badgeUpdatedAtRef = useRef(new Map());
    const lastFocusSyncRef = useRef(0);
    const runDedupedBadge = useCallback((key, fetcher, { force = false, ttlMs = BADGE_CACHE_TTL_MS } = {}) => {
        const now = Date.now();
        if (!force && badgeInFlightRef.current.has(key)) {
            return badgeInFlightRef.current.get(key);
        }
        const updatedAt = badgeUpdatedAtRef.current.get(key) || 0;
        if (!force && ttlMs > 0 && now - updatedAt < ttlMs) {
            return Promise.resolve(null);
        }
        const generation = sessionGeneration;
        const promise = Promise.resolve()
            .then(fetcher)
            .then((result) => {
                if (generation === sessionGeneration) {
                    badgeUpdatedAtRef.current.set(key, Date.now());
                }
                return result;
            })
            .finally(() => {
                if (badgeInFlightRef.current.get(key) === promise) {
                    badgeInFlightRef.current.delete(key);
                }
            });
        badgeInFlightRef.current.set(key, promise);
        return promise;
    }, []);
    useEffect(() => {
        activeChatConvIdRef.current = activeChatConversationId;
    }, [activeChatConversationId]);
    const [unseenMissedCallCount, setUnseenMissedCallCount] = useState(0);
    const [likesYouCount, setLikesYouCount] = useState(0);
    const [unreadLikesCount, setUnreadLikesCount] = useState(0);
    const [unreadRequestsCount, setUnreadRequestsCount] = useState(0);
    const [incomingRequestsCount, setIncomingRequestsCount] = useState(0);
    const router = useNavigate();

    const clearSession = useCallback(() => {
        sessionGeneration += 1;
        localStorage.removeItem("token");
        iceCache.current = null;
        badgeInFlightRef.current.clear();
        badgeUpdatedAtRef.current.clear();
        lastFocusSyncRef.current = 0;
        activeChatConvIdRef.current = null;
        setActiveChatConversationId(null);
        setToken(null);
        setUserData(null);
        setLoading(false);
        setNotifications([]);
        setUnreadNotificationCount(0);
        setUnreadChatCount(0);
        setUnseenMissedCallCount(0);
        setLikesYouCount(0);
        setUnreadLikesCount(0);
        setUnreadRequestsCount(0);
        setIncomingRequestsCount(0);
    }, []);

    // Check token and fetch user profile on initial mount
    const checkAuth = useCallback(async () => {
        const savedToken = localStorage.getItem("token");
        if (!savedToken) {
            setLoading(false);
            return;
        }

        const generation = sessionGeneration;
        const isCurrent = () => generation === sessionGeneration && localStorage.getItem("token") === savedToken;
        try {
            const response = await api.get("/users/profile/me");
            if (!isCurrent()) return;
            if (response.data && response.data.profile) {
                setUserData(response.data.profile);
                setToken(savedToken);
                // Hydrate badges in parallel with shared in-flight deduplication so socket connect / Navbar do not duplicate calls
                runDedupedBadge("unreadChat", () => api.get("/conversations/unread-count"))
                    .then((res) => {
                        if (!isCurrent() || !res) return;
                        if (res.data && typeof res.data.unreadCount === "number") {
                            const activeId = activeChatConvIdRef.current;
                            if (activeId && res.data.conversationsUnread && typeof res.data.conversationsUnread[activeId] === "number") {
                                setUnreadChatCount(Math.max(0, res.data.unreadCount - res.data.conversationsUnread[activeId]));
                            } else {
                                setUnreadChatCount(res.data.unreadCount);
                            }
                        }
                    })
                    .catch(() => {});

                runDedupedBadge("missedCalls", () => api.get("/calls/missed-count"))
                    .then((res) => {
                        if (!isCurrent() || !res) return;
                        if (res.data && typeof res.data.count === "number") {
                            setUnseenMissedCallCount(res.data.count);
                        }
                    })
                    .catch(() => {});

                runDedupedBadge("unreadNotifications", () => api.get("/notifications/unread-count"))
                    .then((res) => {
                        if (!isCurrent() || !res) return;
                        if (res.data) {
                            if (typeof res.data.unreadCount === "number") {
                                setUnreadNotificationCount(res.data.unreadCount);
                            }
                            if (typeof res.data.unreadLikesCount === "number") {
                                setUnreadLikesCount(res.data.unreadLikesCount);
                            }
                            if (typeof res.data.unreadRequestsCount === "number") {
                                setUnreadRequestsCount(res.data.unreadRequestsCount);
                            }
                        }
                    })
                    .catch(() => {});

                runDedupedBadge("likesYouCount", () => api.get("/matches/likes-you?page=1&limit=1"))
                    .then((res) => {
                        if (!isCurrent() || !res) return;
                        if (res.data?.pagination && typeof res.data.pagination.total === "number") {
                            setLikesYouCount(res.data.pagination.total);
                        }
                    })
                    .catch(() => {});

                runDedupedBadge("incomingRequests", () => api.get("/matches/requests/incoming"))
                    .then((res) => {
                        if (!isCurrent() || !res) return;
                        if (res.data && typeof res.data.count === "number") {
                            setIncomingRequestsCount(res.data.count);
                        }
                    })
                    .catch(() => {});
            }
        } catch (err) {
            if (!isCurrent()) return;
            // Only clear token if server explicitly rejected auth with 401 or 403
            if (err.response && (err.response.status === httpStatus.UNAUTHORIZED || err.response.status === httpStatus.FORBIDDEN)) {
                console.warn("Stored token is invalid or expired, resetting session.");
                clearSession();
            } else {
                console.warn("Could not reach profile endpoint, retaining existing session token.");
                setToken(savedToken);
            }
        } finally {
            if (isCurrent()) setLoading(false);
        }
    }, [clearSession, runDedupedBadge]);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    // Response interceptor to handle session expiration globally
    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => {
                if (response.config?.url === "/users/logout") return response;
                const requestToken = response.config?.engazeRequestToken;
                if (requestToken !== undefined && (response.config.engazeSessionGeneration !== sessionGeneration ||
                    requestToken !== localStorage.getItem("token"))) {
                    throw new Error("Session changed while the request was in flight");
                }
                return response;
            },
            (error) => {
                const requestToken = error.config?.engazeRequestToken;
                if (error.response?.status === httpStatus.UNAUTHORIZED && requestToken &&
                    error.config.engazeSessionGeneration === sessionGeneration && requestToken === localStorage.getItem("token")) {
                    clearSession();
                    router("/auth");
                }
                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptor);
        };
    }, [clearSession, router]);

    // 1. REGISTER
    const handleRegister = useCallback(async (name, username, password) => {
        try {
            if (!name || !username || !password) {
                throw new Error("All fields are required");
            }

            const response = await api.post("/users/register", {
                name: name.trim(),
                username: username.trim(),
                password,
            });

            if (response.status === httpStatus.CREATED) {
                const newToken = response.data.token;
                if (newToken) {
                    clearSession();
                    localStorage.setItem("token", newToken);
                    setToken(newToken);
                    setUserData(response.data.user);
                    router("/discovery");
                }
                return response.data.message || "Registration successful!";
            } else {
                throw new Error(response.data?.message || "Registration failed");
            }
        } catch (err) {
            console.error("Registration error:", err);
            let msg = err.response?.data?.message || err.message;
            if (
                err.code === "ECONNABORTED" ||
                (!err.response && (err.message === "Network Error" || err.message?.includes("timeout")))
            ) {
                msg = "Backend server is waking up (Render free tier cold-start). Please wait 10 seconds and try again.";
            } else if (!err.response) {
                msg = "Unable to connect to server. Please check your internet connection.";
            }
            throw new Error(msg);
        }
    }, [clearSession, router]);

    // 2. LOGIN
    const handleLogin = useCallback(async (username, password) => {
        try {
            if (!username || !password) {
                throw new Error("Username and password are required");
            }

            const response = await api.post("/users/login", {
                username: username.trim(),
                password,
            });

            if (response.status === httpStatus.OK) {
                const newToken = response.data.token;
                clearSession();
                localStorage.setItem("token", newToken);
                setToken(newToken);
                setUserData(response.data.user);
                router("/discovery");
                return response.data;
            } else {
                throw new Error(response.data?.message || "Invalid credentials");
            }
        } catch (err) {
            console.error("Login error:", err);
            let msg = err.response?.data?.message || err.message;
            if (
                err.code === "ECONNABORTED" ||
                (!err.response && (err.message === "Network Error" || err.message?.includes("timeout")))
            ) {
                msg = "Backend server is waking up (Render free tier cold-start). Please wait 10-20 seconds and try again.";
            } else if (!err.response) {
                msg = "Unable to connect to server. Please check your internet connection.";
            }
            throw new Error(msg);
        }
    }, [clearSession, router]);

    // 2b. GOOGLE LOGIN / SIGNUP
    const handleGoogleLogin = useCallback(async (idToken) => {
        try {
            if (!idToken) {
                throw new Error("Google ID token is required");
            }

            const response = await api.post("/users/google-login", {
                idToken,
            });

            if (response.status === httpStatus.OK || response.status === httpStatus.CREATED) {
                const newToken = response.data.token;
                if (newToken) {
                    clearSession();
                    localStorage.setItem("token", newToken);
                    setToken(newToken);
                    setUserData(response.data.user);
                    if (response.data.requiresUsernameSetup || response.data.user?.usernameSetupCompleted === false) {
                        router("/setup-username");
                    } else {
                        router("/discovery");
                    }
                }
                return response.data;
            } else {
                throw new Error(response.data?.message || "Google authentication failed");
            }
        } catch (err) {
            console.error("Google authentication error:", err);
            let msg = err.response?.data?.message || err.message;
            if (
                err.code === "ECONNABORTED" ||
                (!err.response && (err.message === "Network Error" || err.message?.includes("timeout")))
            ) {
                msg = "Backend server is waking up. Please wait a moment and try again.";
            } else if (!err.response) {
                msg = "Unable to connect to server. Please check your internet connection.";
            }
            throw new Error(msg);
        }
    }, [clearSession, router]);

    // 2b. REGISTER FCM DEVICE TOKEN
    const registerDeviceToken = useCallback(async (deviceToken) => {
        if (!deviceToken) return;
        try {
            await api.post("/users/device-token", {
                token: deviceToken,
                platform: "android",
            });
            console.log("[FCM] Device token registered with backend successfully");
        } catch (err) {
            console.warn("[FCM] Failed to register device token with backend:", err.message);
        }
    }, []);

    // Proactive FCM token registration on session establishment
    useEffect(() => {
        if (!token) return;

        if (typeof window !== "undefined" && window.EngazeNativeNotifications) {
            if (typeof window.EngazeNativeNotifications.getFcmToken === "function") {
                const currentToken = window.EngazeNativeNotifications.getFcmToken();
                if (currentToken) {
                    registerDeviceToken(currentToken);
                }
            }
            if (typeof window.EngazeNativeNotifications.refreshFcmToken === "function") {
                window.EngazeNativeNotifications.refreshFcmToken();
            }
        }

        const onFcmTokenRefreshed = (e) => {
            const refreshedToken = e.detail?.token;
            if (refreshedToken) {
                registerDeviceToken(refreshedToken);
            }
        };

        window.addEventListener("nativeFcmToken", onFcmTokenRefreshed);
        return () => {
            window.removeEventListener("nativeFcmToken", onFcmTokenRefreshed);
        };
    }, [token, registerDeviceToken]);

    // 3. LOGOUT
    const handleLogout = useCallback(() => {
        const sessionToken = localStorage.getItem("token");
        if (sessionToken) {
            let deviceToken;
            try {
                deviceToken = window.EngazeNativeNotifications?.getFcmToken?.();
            } catch (ignored) {}
            const generation = sessionGeneration + 1;
            const endSession = async () => {
                for (let attempt = 0; attempt < 3; attempt++) {
                    try {
                        const result = await api.post("/users/logout", { deviceToken }, {
                            headers: { Authorization: `Bearer ${sessionToken}` },
                            timeout: 5000,
                        });
                        if (result.data?.pushCleanupPending && generation === sessionGeneration) {
                            setLogoutWarning("Signed out. Push notifications may still arrive on this device.");
                        }
                        return;
                    } catch (error) {
                        if (error.response?.status === 401) return;
                        if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
                        if (generation !== sessionGeneration || localStorage.getItem("token")) return;
                    }
                }
                setLogoutWarning("Signed out locally. Server sign-out could not be confirmed. Your session may still be active.");
            };
            setLogoutWarning("");
            void endSession();
        }
        clearSession();
        router("/auth");
    }, [clearSession, router]);

    // 4. GET PROFILE
    const getProfile = useCallback(async () => {
        try {
            const response = await api.get("/users/profile/me");
            if (response.data && response.data.profile) {
                setUserData(response.data.profile);
                return response.data.profile;
            }
        } catch (err) {
            console.error("Get profile error:", err);
            throw new Error(err.response?.data?.message || "Failed to load profile");
        }
    }, []);

    // 5. UPDATE PROFILE
    const updateProfile = useCallback(async (profileData) => {
        try {
            const response = await api.put("/users/profile/me", profileData);
            if (response.data && response.data.profile) {
                setUserData(response.data.profile);
                return response.data;
            }
        } catch (err) {
            console.error("Update profile error:", err);
            throw new Error(err.response?.data?.message || "Failed to update profile");
        }
    }, []);

    // 5a. CHECK USERNAME AVAILABILITY
    const checkUsernameAvailability = useCallback(async (rawUsername) => {
        try {
            const response = await api.get(`/users/check-username?username=${encodeURIComponent(rawUsername)}`);
            return response.data;
        } catch (err) {
            return {
                success: false,
                available: false,
                message: err.response?.data?.message || "Failed to check username availability",
            };
        }
    }, []);

    // 5b. SETUP INITIAL USERNAME
    const setupUsername = useCallback(async (newUsername) => {
        try {
            const response = await api.post("/users/setup-username", { username: newUsername });
            if (response.data && response.data.user) {
                setUserData(response.data.user);
                if (response.data.token) {
                    localStorage.setItem("token", response.data.token);
                    setToken(response.data.token);
                }
            }
            return response.data;
        } catch (err) {
            console.error("Setup username error:", err);
            const msg = err.response?.data?.message || err.message || "Failed to set up username";
            const suggestions = err.response?.data?.suggestions || [];
            const errorObj = new Error(msg);
            errorObj.suggestions = suggestions;
            errorObj.status = err.response?.status;
            throw errorObj;
        }
    }, []);

    // 5c. GET USERNAME CHANGE ELIGIBILITY
    const getUsernameEligibility = useCallback(async () => {
        try {
            const response = await api.get("/users/username-eligibility");
            return response.data;
        } catch (err) {
            console.error("Get username eligibility error:", err);
            throw new Error(err.response?.data?.message || "Failed to retrieve username change eligibility");
        }
    }, []);

    // 5d. UPDATE EXISTING USERNAME (14-DAY COOLDOWN ENFORCED)
    const updateUsername = useCallback(async (newUsername) => {
        try {
            const response = await api.put("/users/username", { username: newUsername });
            if (response.data && response.data.user) {
                setUserData(response.data.user);
                if (response.data.token) {
                    localStorage.setItem("token", response.data.token);
                    setToken(response.data.token);
                }
            }
            return response.data;
        } catch (err) {
            console.error("Update username error:", err);
            const msg = err.response?.data?.message || err.message || "Failed to update username";
            const suggestions = err.response?.data?.suggestions || [];
            const nextEligibleAt = err.response?.data?.nextEligibleAt;
            const remainingDays = err.response?.data?.remainingDays;
            const errorObj = new Error(msg);
            errorObj.suggestions = suggestions;
            errorObj.nextEligibleAt = nextEligibleAt;
            errorObj.remainingDays = remainingDays;
            errorObj.status = err.response?.status;
            errorObj.code = err.response?.data?.code;
            throw errorObj;
        }
    }, []);

    // 5b. GET DISCOVERY PREFERENCES
    const getDiscoveryPreferences = useCallback(async () => {
        try {
            const response = await api.get("/discovery/preferences");
            return response.data;
        } catch (err) {
            console.error("Get discovery preferences error:", err);
            throw new Error(err.response?.data?.message || "Failed to get discovery preferences");
        }
    }, []);

    // 5c. UPDATE DISCOVERY PREFERENCES
    const updateDiscoveryPreferences = useCallback(async (preferences) => {
        try {
            const response = await api.put("/discovery/preferences", preferences);
            if (response.data && response.data.datingPreferences) {
                setUserData((prev) => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        datingPreferences: response.data.datingPreferences,
                    };
                });
            }
            return response.data;
        } catch (err) {
            console.error("Update discovery preferences error:", err);
            throw new Error(err.response?.data?.message || "Failed to update discovery preferences");
        }
    }, []);

    // 5d. REQUEST PHOTO UPLOAD URL
    const requestPhotoUploadUrl = useCallback(async ({ filename, contentType, fileSize, targetIndex }) => {
        try {
            const response = await api.post("/users/profile/photo/upload-url", {
                filename,
                contentType,
                fileSize,
                targetIndex,
            });
            return response.data;
        } catch (err) {
            console.error("Request photo upload URL error:", err);
            const error = new Error(err.response?.data?.message || err.message || "Failed to request photo upload authorization");
            error.status = err.response?.status;
            error.code = err.response?.data?.code;
            error.response = err.response;
            throw error;
        }
    }, []);

    // 5e. UPLOAD PHOTO BINARY TO PROVIDER
    const uploadPhotoBinary = useCallback(async (uploadUrl, file, onProgress, expectedContentType) => {
        try {
            // Determine exact Content-Type, ensuring parity with presigned URL authorization
            const rawType = (expectedContentType || file?.type || "image/jpeg").toLowerCase().split(";")[0].trim();
            const normalizedContentType = rawType === "image/jpg" ? "image/jpeg" : (rawType || "image/jpeg");

            // Use axios directly so the api Authorization interceptor is bypassed for storage providers (S3/R2)
            const response = await axios.put(uploadUrl, file, {
                headers: {
                    "Content-Type": normalizedContentType,
                },
                onUploadProgress: (progressEvent) => {
                    if (onProgress && progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        onProgress(percent);
                    }
                },
            });
            return response.data;
        } catch (err) {
            console.error("Binary upload to storage provider error:", err);
            const error = new Error(err.response?.data?.message || err.message || "Failed to upload photo to storage provider");
            error.status = err.response?.status;
            error.response = err.response;
            throw error;
        }
    }, []);

    // 5f. CONFIRM PHOTO UPLOAD
    const confirmPhotoUpload = useCallback(async ({ key, uploadToken, targetIndex }) => {
        try {
            const response = await api.post("/users/profile/photo/confirm", {
                key,
                uploadToken,
                targetIndex,
            });
            if (response.data && response.data.photos) {
                setUserData((prev) => (prev ? { ...prev, photos: response.data.photos } : prev));
            }
            return response.data;
        } catch (err) {
            console.error("Confirm photo upload error:", err);
            const error = new Error(err.response?.data?.message || err.message || "Failed to confirm photo upload");
            error.status = err.response?.status;
            error.code = err.response?.data?.code;
            error.response = err.response;
            throw error;
        }
    }, []);

    // 5g. DELETE PROFILE PHOTO
    const deleteProfilePhoto = useCallback(async (photoIndex) => {
        try {
            const response = await api.delete(`/users/profile/photo/${photoIndex}`);
            if (response.data && response.data.photos) {
                setUserData((prev) => (prev ? { ...prev, photos: response.data.photos } : prev));
            }
            return response.data;
        } catch (err) {
            console.error("Delete profile photo error:", err);
            const error = new Error(err.response?.data?.message || err.message || "Failed to delete profile photo");
            error.status = err.response?.status;
            error.response = err.response;
            throw error;
        }
    }, []);

    // 6. DATING DISCOVERY FEED
    const getDiscovery = useCallback(async (pageOrOptions = 1, maybeLimit = 15, maybeCursor = null) => {
        try {
            let params = {};
            if (typeof pageOrOptions === "object" && pageOrOptions !== null) {
                params = { ...pageOrOptions };
            } else {
                params = { page: pageOrOptions, limit: maybeLimit };
                if (maybeCursor) {
                    params.cursor = maybeCursor;
                }
            }
            const response = await api.get("/discovery", {
                params: { ...params, ...(params.page > 1 && !params.cursor ? {} : { pagination: "cursor" }) },
            });
            return response.data;
        } catch (e) {
            console.error("Get discovery error:", e);
            throw new Error(e.response?.data?.message || "Failed to load discovery profiles");
        }
    }, []);

    // 9. SWIPE (LIKE / PASS)
    const sendSwipe = useCallback(async (targetUserId, action) => {
        try {
            const response = await api.post("/discovery/swipe", {
                targetUserId,
                action,
            });
            return response.data;
        } catch (e) {
            console.error("Swipe error:", e);
            throw new Error(e.response?.data?.message || "Failed to record swipe");
        }
    }, []);

    // 9b. RESET PASSED SWIPES (RE-EXPLORE FEED)
    const resetDiscoveryFeed = useCallback(async () => {
        try {
            const response = await api.post("/discovery/reset");
            return response.data;
        } catch (e) {
            console.error("Reset discovery error:", e);
            throw new Error(e.response?.data?.message || "Failed to reset discovery feed");
        }
    }, []);

    // 10. GET MUTUAL MATCHES
    const getMatches = useCallback(async (page = 1, limit = 20) => {
        try {
            const response = await api.get("/matches", {
                params: { page, limit },
            });
            return response.data;
        } catch (e) {
            console.error("Get matches error:", e);
            throw new Error(e.response?.data?.message || "Failed to load matches");
        }
    }, []);

    // 10b. GET LIKES YOU PROFILES
    const getLikesYou = useCallback(async (page = 1, limit = 20, options = {}) => {
        try {
            const isCountCheck = page === 1 && limit === 1;
            const fetcher = () => api.get("/matches/likes-you", { params: { page, limit } });
            const response = isCountCheck
                ? await runDedupedBadge("likesYouCount", fetcher, options)
                : await fetcher();
            if (!response) return null;
            if (response.data && response.data.pagination) {
                setLikesYouCount(response.data.pagination.total || 0);
            }
            return response.data;
        } catch (e) {
            console.error("Get likes you error:", e);
            throw new Error(e.response?.data?.message || "Failed to load likes");
        }
    }, [runDedupedBadge]);

    // 10b-1. SEND MATCH REQUEST (A -> B)
    const sendMatchRequest = useCallback(async (targetUserId, message = "") => {
        try {
            const response = await api.post("/matches/requests", {
                recipientId: targetUserId,
                message,
            });
            return response.data;
        } catch (e) {
            console.error("Send match request error:", e);
            throw new Error(e.response?.data?.message || "Failed to send match request");
        }
    }, []);

    // 10b-2. GET INCOMING MATCH REQUESTS
    const getIncomingMatchRequests = useCallback(async (options = {}) => {
        try {
            const isBadgeSync = Boolean(options?.badgeOnly);
            const response = await runDedupedBadge(
                "incomingRequests",
                () => api.get("/matches/requests/incoming"),
                { force: options?.force ?? !isBadgeSync, ttlMs: isBadgeSync ? BADGE_CACHE_TTL_MS : 0 }
            );
            if (!response) return null;
            if (response.data && typeof response.data.count === "number") {
                setIncomingRequestsCount(response.data.count);
            }
            return response.data;
        } catch (e) {
            console.error("Get incoming requests error:", e);
            throw new Error(e.response?.data?.message || "Failed to load match requests");
        }
    }, [runDedupedBadge]);

    // 10b-3. GET OUTGOING MATCH REQUESTS
    const getOutgoingMatchRequests = useCallback(async () => {
        try {
            const response = await api.get("/matches/requests/outgoing");
            return response.data;
        } catch (e) {
            console.error("Get outgoing requests error:", e);
            throw new Error(e.response?.data?.message || "Failed to load outgoing requests");
        }
    }, []);

    // 10b-4. ACCEPT MATCH REQUEST
    const acceptMatchRequest = useCallback(async (requestId) => {
        try {
            const response = await api.post(`/matches/requests/${requestId}/accept`);
            return response.data;
        } catch (e) {
            console.error("Accept match request error:", e);
            throw new Error(e.response?.data?.message || "Failed to accept match request");
        }
    }, []);

    // 10b-5. DECLINE MATCH REQUEST
    const declineMatchRequest = useCallback(async (requestId) => {
        try {
            const response = await api.post(`/matches/requests/${requestId}/decline`);
            return response.data;
        } catch (e) {
            console.error("Decline match request error:", e);
            throw new Error(e.response?.data?.message || "Failed to decline match request");
        }
    }, []);

    // 10b-6. VERIFY CALL ACCESS PERMISSIONS
    const verifyCallAccess = useCallback(async (targetUserId) => {
        try {
            const response = await api.get(`/webrtc/verify-access/${targetUserId}`);
            return response.data;
        } catch (e) {
            console.error("Verify call access error:", e);
            throw new Error(e.response?.data?.message || "Failed to verify call access");
        }
    }, []);

    // 10c. GET IN-APP NOTIFICATIONS
    const getNotifications = useCallback(async (page = 1, limit = 20, unreadOnly = false) => {
        try {
            const response = await api.get("/notifications", {
                params: { page, limit, unreadOnly },
            });
            if (response.data) {
                if (typeof response.data.unreadCount === "number") {
                    setUnreadNotificationCount(response.data.unreadCount);
                }
                if (Array.isArray(response.data.notifications)) {
                    setNotifications(response.data.notifications);
                }
            }
            return response.data;
        } catch (e) {
            console.error("Get notifications error:", e);
            throw new Error(e.response?.data?.message || "Failed to load notifications");
        }
    }, []);

    // 10d. GET UNREAD NOTIFICATION COUNT
    const getUnreadNotificationCount = useCallback(async (options = {}) => {
        try {
            const response = await runDedupedBadge(
                "unreadNotifications",
                () => api.get("/notifications/unread-count"),
                options
            );
            if (!response) return undefined;
            if (response.data) {
                if (typeof response.data.unreadCount === "number") {
                    setUnreadNotificationCount(response.data.unreadCount);
                }
                if (typeof response.data.unreadLikesCount === "number") {
                    setUnreadLikesCount(response.data.unreadLikesCount);
                }
                if (typeof response.data.unreadRequestsCount === "number") {
                    setUnreadRequestsCount(response.data.unreadRequestsCount);
                }
            }
            return response.data?.unreadCount || 0;
        } catch (e) {
            console.debug("Get unread notification count error:", e);
            return 0;
        }
    }, [runDedupedBadge]);

    // 10e. MARK NOTIFICATION AS READ
    const markNotificationRead = useCallback(async (notificationId) => {
        try {
            const response = await api.patch(`/notifications/${notificationId}/read`);
            setNotifications((prev) =>
                prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
            );
            setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
            return response.data;
        } catch (e) {
            console.error("Mark notification read error:", e);
        }
    }, []);

    // 10f. MARK ALL NOTIFICATIONS AS READ
    const markAllNotificationsRead = useCallback(async () => {
        try {
            const response = await api.patch("/notifications/read-all");
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            setUnreadNotificationCount(0);
            setUnreadLikesCount(0);
            setUnreadRequestsCount(0);
            return response.data;
        } catch (e) {
            console.error("Mark all notifications read error:", e);
        }
    }, []);

    // 10f-2. MARK NOTIFICATIONS READ BY TYPE
    const markNotificationsReadByType = useCallback(async (type) => {
        try {
            const response = await api.patch(`/notifications/read-type/${type}`);
            if (response.data) {
                if (typeof response.data.unreadCount === "number") {
                    setUnreadNotificationCount(response.data.unreadCount);
                }
                if (typeof response.data.unreadLikesCount === "number") {
                    setUnreadLikesCount(response.data.unreadLikesCount);
                }
                if (typeof response.data.unreadRequestsCount === "number") {
                    setUnreadRequestsCount(response.data.unreadRequestsCount);
                }
            }
            if (type === "like") {
                setUnreadLikesCount(0);
            } else if (type === "match_request") {
                setUnreadRequestsCount(0);
            }
            setNotifications((prev) =>
                prev.map((n) => (n.type === type ? { ...n, read: true } : n))
            );
            return response.data;
        } catch (e) {
            console.error(`Mark notifications read for type ${type} error:`, e);
        }
    }, []);

    // 10g. GET AUTHORITATIVE UNREAD CHAT COUNT
    const getUnreadChatCount = useCallback(async (options = {}) => {
        try {
            const response = await runDedupedBadge(
                "unreadChat",
                () => api.get("/conversations/unread-count"),
                options
            );
            if (!response) return undefined;
            if (response.data && typeof response.data.unreadCount === "number") {
                const activeId = activeChatConvIdRef.current;
                if (activeId && response.data.conversationsUnread && typeof response.data.conversationsUnread[activeId] === "number") {
                    const adjusted = Math.max(0, response.data.unreadCount - response.data.conversationsUnread[activeId]);
                    setUnreadChatCount(adjusted);
                    return adjusted;
                }
                setUnreadChatCount(response.data.unreadCount);
                return response.data.unreadCount;
            }
            return 0;
        } catch (e) {
            console.debug("Get unread chat count error:", e);
            return 0;
        }
    }, [runDedupedBadge]);

    // 10h. GET AUTHORITATIVE UNSEEN MISSED CALL COUNT
    const getMissedCallCount = useCallback(async (options = {}) => {
        try {
            const response = await runDedupedBadge(
                "missedCalls",
                () => api.get("/calls/missed-count"),
                options
            );
            if (!response) return undefined;
            if (response.data && typeof response.data.count === "number") {
                setUnseenMissedCallCount(response.data.count);
                return response.data.count;
            }
            return 0;
        } catch (e) {
            console.debug("Get missed call count error:", e);
            return 0;
        }
    }, [runDedupedBadge]);

    // 10i. GET CALL HISTORY
    const getCallHistory = useCallback(async (page = 1, limit = 20, type = "all", status = "all") => {
        try {
            const response = await api.get("/calls/history", {
                params: { page, limit, type, status },
            });
            if (response.data && typeof response.data.unseenMissedCount === "number") {
                setUnseenMissedCallCount(response.data.unseenMissedCount);
            }
            return response.data;
        } catch (e) {
            console.error("Get call history error:", e);
            throw new Error(e.response?.data?.message || "Failed to load call history");
        }
    }, []);

    // 10j. MARK MISSED CALLS AS SEEN
    const markMissedCallsAsSeen = useCallback(async () => {
        try {
            const response = await api.post("/calls/mark-seen");
            setUnseenMissedCallCount(0);
            return response.data;
        } catch (e) {
            console.error("Mark missed calls as seen error:", e);
        }
    }, []);

    // Automatic re-sync on window focus / network recovery (throttled on focus)
    const activeUserId = userData?._id;
    useEffect(() => {
        if (!activeUserId) return;
        const onFocus = () => {
            const now = Date.now();
            if (now - lastFocusSyncRef.current < BADGE_CACHE_TTL_MS) return;
            lastFocusSyncRef.current = now;
            getUnreadChatCount().catch(() => {});
            getUnreadNotificationCount().catch(() => {});
            getMissedCallCount().catch(() => {});
            getLikesYou(1, 1).catch(() => {});
            getIncomingMatchRequests({ badgeOnly: true }).catch(() => {});
        };
        const onOnline = () => {
            lastFocusSyncRef.current = Date.now();
            getUnreadChatCount({ force: true }).catch(() => {});
            getUnreadNotificationCount({ force: true }).catch(() => {});
            getMissedCallCount({ force: true }).catch(() => {});
            getLikesYou(1, 1, { force: true }).catch(() => {});
            getIncomingMatchRequests({ badgeOnly: true, force: true }).catch(() => {});
        };
        window.addEventListener("focus", onFocus);
        window.addEventListener("online", onOnline);
        return () => {
            window.removeEventListener("focus", onFocus);
            window.removeEventListener("online", onOnline);
        };
    }, [activeUserId, getUnreadChatCount, getUnreadNotificationCount, getMissedCallCount, getLikesYou, getIncomingMatchRequests]);

    // 11. GET CONVERSATIONS LIST
    const requestMiniDate = useCallback(async (conversationId, method = "GET", data) => {
        const response = await api.request({ url: `/conversations/${conversationId}/mini-date`, method, data });
        return response.data;
    }, []);

    const getConversations = useCallback(async () => {
        try {
            const generation = sessionGeneration;
            const response = await api.get("/conversations");
            const seen = new Set();
            while (response.data?.next) {
                const params = response.data.next;
                if (seen.has(params.beforeId) || generation !== sessionGeneration) throw new Error("Inbox changed");
                seen.add(params.beforeId);
                const page = await api.get("/conversations", { params });
                response.data.conversations.push(...page.data.conversations);
                response.data.next = page.data.next;
            }
            if (response.data && Array.isArray(response.data.conversations)) {
                const activeId = activeChatConvIdRef.current;
                const total = response.data.conversations.reduce((sum, c) => {
                    if (activeId && c._id?.toString() === activeId) return sum;
                    return sum + (c.unreadCount || 0);
                }, 0);
                setUnreadChatCount(total);
            }
            return response.data;
        } catch (err) {
            console.error("Get conversations error:", err);
            throw new Error(err.response?.data?.message || "Failed to load conversations");
        }
    }, []);

    // 12. GET OR CREATE CONVERSATION BY MATCH ID
    const getOrCreateConversationByMatch = useCallback(async (matchId) => {
        try {
            const response = await api.get(`/conversations/match/${matchId}`);
            return response.data;
        } catch (err) {
            console.error("Get conversation by match error:", err);
            throw new Error(err.response?.data?.message || "Failed to open conversation");
        }
    }, []);

    // 13. GET CONVERSATION MESSAGES
    const getConversationMessages = useCallback(async (conversationId, pageOrOptions = 1, limit = 40, after = null, before = null) => {
        try {
            let params = {};
            if (typeof pageOrOptions === "object" && pageOrOptions !== null) {
                params = { ...pageOrOptions };
            } else {
                params = { page: pageOrOptions, limit };
                if (after) {
                    params.after = after;
                }
                if (before) {
                    params.before = before;
                }
            }
            const response = await api.get(`/conversations/${conversationId}/messages`, {
                params,
            });
            return response.data;
        } catch (err) {
            console.error("Get messages error:", err);
            throw new Error(err.response?.data?.message || "Failed to load messages");
        }
    }, []);

    // 14. MARK CONVERSATION AS READ
    const markConversationRead = useCallback(async (conversationId) => {
        try {
            const response = await api.put(`/conversations/${conversationId}/read`);
            getUnreadChatCount().catch(() => {});
            return response.data;
        } catch (err) {
            console.error("Mark read error:", err);
        }
    }, [getUnreadChatCount]);

    // 15. SEND MESSAGE (REST FALLBACK)
    const sendMessageRest = useCallback(async (conversationId, content, clientTempId) => {
        try {
            const response = await api.post(`/conversations/${conversationId}/messages`, {
                content,
                clientTempId,
            });
            return response.data;
        } catch (err) {
            console.error("Send message REST error:", err);
            throw new Error(err.response?.data?.message || "Failed to send message");
        }
    }, []);

    // 15b. DELETE MESSAGE FOR ME
    const deleteMessageForMe = useCallback(async (conversationId, messageId) => {
        try {
            const response = await api.delete(`/conversations/${conversationId}/messages/${messageId}/me`);
            getUnreadChatCount().catch(() => {});
            return response.data;
        } catch (err) {
            console.error("Delete message for me error:", err);
            throw new Error(err.response?.data?.message || "Failed to delete message");
        }
    }, [getUnreadChatCount]);

    // 15c. DELETE MESSAGE FOR EVERYONE
    const deleteMessageForEveryone = useCallback(async (conversationId, messageId) => {
        try {
            const response = await api.delete(`/conversations/${conversationId}/messages/${messageId}/everyone`);
            getUnreadChatCount().catch(() => {});
            return response.data;
        } catch (err) {
            console.error("Delete message for everyone error:", err);
            throw new Error(err.response?.data?.message || "Failed to delete message for everyone");
        }
    }, [getUnreadChatCount]);

    // 15d. CLEAR CHAT
    const clearChat = useCallback(async (conversationId) => {
        try {
            const response = await api.post(`/conversations/${conversationId}/clear`);
            getUnreadChatCount().catch(() => {});
            return response.data;
        } catch (err) {
            console.error("Clear chat error:", err);
            throw new Error(err.response?.data?.message || "Failed to clear chat");
        }
    }, [getUnreadChatCount]);

    // 15e. DELETE CHAT
    const deleteChat = useCallback(async (conversationId) => {
        try {
            const response = await api.post(`/conversations/${conversationId}/delete`);
            getUnreadChatCount().catch(() => {});
            return response.data;
        } catch (err) {
            console.error("Delete chat error:", err);
            throw new Error(err.response?.data?.message || "Failed to delete conversation");
        }
    }, [getUnreadChatCount]);

    // 16. BLOCK USER
    const blockUser = useCallback(async (userId, reason) => {
        try {
            const response = await api.post("/safety/block", { userId, reason });
            return response.data;
        } catch (err) {
            console.error("Block user error:", err);
            throw new Error(err.response?.data?.message || "Failed to block user");
        }
    }, []);

    // 17. UNBLOCK USER
    const unblockUser = useCallback(async (userId) => {
        try {
            const response = await api.post("/safety/unblock", { userId });
            return response.data;
        } catch (err) {
            console.error("Unblock user error:", err);
            throw new Error(err.response?.data?.message || "Failed to unblock user");
        }
    }, []);

    // 18. GET BLOCKED USERS
    const getBlockedUsers = useCallback(async () => {
        try {
            const response = await api.get("/safety/blocked");
            return response.data;
        } catch (err) {
            console.error("Get blocked users error:", err);
            throw new Error(err.response?.data?.message || "Failed to load blocked users");
        }
    }, []);

    // 19. REPORT USER
    const reportUser = useCallback(async ({ reportedUserId, category, reason, context, conversationId, callId }) => {
        try {
            const response = await api.post("/safety/report", {
                reportedUserId,
                category,
                reason,
                context,
                conversationId,
                callId,
            });
            return response.data;
        } catch (err) {
            console.error("Report user error:", err);
            throw new Error(err.response?.data?.message || "Failed to submit report");
        }
    }, []);

    // 20. UNMATCH USER
    const unmatchUser = useCallback(async (matchIdOrPayload) => {
        try {
            if (typeof matchIdOrPayload === "object") {
                const response = await api.post("/safety/unmatch", matchIdOrPayload);
                return response.data;
            }
            const response = await api.post(`/matches/${matchIdOrPayload}/unmatch`);
            return response.data;
        } catch (err) {
            console.error("Unmatch error:", err);
            throw new Error(err.response?.data?.message || "Failed to unmatch");
        }
    }, []);

    // Fetch secure STUN/TURN ICE server configuration from authenticated backend
    const getIceServers = useCallback(async ({ forceRefresh = false, timeout } = {}) => {
        const token = localStorage.getItem("token");
        const cached = iceCache.current;
        if (!forceRefresh && cached && cached.token === token && Date.now() < cached.expiresAt) {
            return cached.config;
        }
        try {
            const requestStartedAt = Date.now();
            const { data: config } = await api.get("/webrtc/ice-servers", timeout ? { timeout } : undefined);
            const now = Date.now();
            const expiresAt = iceConfigCacheExpiry(config, now, requestStartedAt);
            if (expiresAt <= now || token !== localStorage.getItem("token")) {
                throw new Error("ICE configuration expired or authentication changed");
            }
            if (config?.iceServers) iceCache.current = { config, expiresAt, token };
            return config;
        } catch (err) {
            console.warn("Failed to fetch ICE servers from backend, falling back to STUN defaults:", err?.message);
            return {
                success: false,
                iceServers: [
                    { urls: "stun:stun.l.google.com:19302" },
                    { urls: "stun:stun1.l.google.com:19302" },
                    { urls: "stun:stun2.l.google.com:19302" },
                ],
                iceTransportPolicy: "all",
                hasTurn: false,
            };
        }
    }, []);

    // Submit privacy-sanitized WebRTC connection diagnostics
    const sendWebRTCDiagnostics = useCallback(async (diagnosticPayload) => {
        try {
            const response = await api.post("/webrtc/diagnostics", diagnosticPayload);
            return response.data;
        } catch (err) {
            // Diagnostic reporting failure must never disrupt real-time communication
            console.debug("WebRTC diagnostics submission skipped:", err?.message);
            return null;
        }
    }, []);

    // Instagram-inspired Search & People Discovery
    const searchUsers = useCallback(async (query, page = 1, limit = 20) => {
        try {
            const response = await api.get(`/users/search?q=${encodeURIComponent(query || "")}&page=${page}&limit=${limit}`);
            return response.data;
        } catch (err) {
            const message = err.response?.data?.message || err.message || "Failed to search users";
            const error = new Error(message);
            error.status = err.response?.status;
            throw error;
        }
    }, []);

    const getPublicUserProfile = useCallback(async (userId) => {
        try {
            const response = await api.get(`/users/profile/public/${encodeURIComponent(userId)}`);
            return response.data;
        } catch (err) {
            const message = err.response?.data?.message || err.message || "Failed to fetch user profile";
            const error = new Error(message);
            error.status = err.response?.status;
            throw error;
        }
    }, []);

    // Privacy Settings API
    const getPrivacySettings = useCallback(async () => {
        try {
            const response = await api.get("/users/privacy");
            return response.data?.privacySettings;
        } catch (err) {
            const message = err.response?.data?.message || err.message || "Failed to fetch privacy settings";
            const error = new Error(message);
            error.status = err.response?.status;
            throw error;
        }
    }, []);

    const updatePrivacySettings = useCallback(async (settings) => {
        try {
            const response = await api.put("/users/privacy", settings);
            if (response.data && response.data.privacySettings) {
                setUserData((prev) => (prev ? { ...prev, privacySettings: response.data.privacySettings } : prev));
            }
            return response.data;
        } catch (err) {
            const message = err.response?.data?.message || err.message || "Failed to update privacy settings";
            const error = new Error(message);
            error.status = err.response?.status;
            throw error;
        }
    }, []);

    const value = useMemo(() => ({
        userData,
        setUserData,
        token,
        loading,
        isAuthenticated: Boolean(token),
        notifications,
        setNotifications,
        unreadNotificationCount,
        unreadChatCount,
        setUnreadChatCount,
        getUnreadChatCount,
        activeChatConversationId,
        setActiveChatConversationId,
        unseenMissedCallCount,
        setUnseenMissedCallCount,
        getMissedCallCount,
        getCallHistory,
        markMissedCallsAsSeen,
        likesYouCount,
        setLikesYouCount,
        unreadLikesCount,
        setUnreadLikesCount,
        unreadRequestsCount,
        setUnreadRequestsCount,
        incomingRequestsCount,
        setIncomingRequestsCount,
        handleRegister,
        handleLogin,
        handleGoogleLogin,
        handleLogout,
        getProfile,
        updateProfile,
        getDiscoveryPreferences,
        updateDiscoveryPreferences,
        getDiscovery,
        sendSwipe,
        resetDiscoveryFeed,
        getMatches,
        getLikesYou,
        sendMatchRequest,
        getIncomingMatchRequests,
        getOutgoingMatchRequests,
        acceptMatchRequest,
        declineMatchRequest,
        verifyCallAccess,
        searchUsers,
        getPublicUserProfile,
        getNotifications,
        getUnreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        markNotificationsReadByType,
        getConversations,
        requestMiniDate,
        getOrCreateConversationByMatch,
        getConversationMessages,
        markConversationRead,
        sendMessageRest,
        deleteMessageForMe,
        deleteMessageForEveryone,
        clearChat,
        deleteChat,
        blockUser,
        unblockUser,
        getBlockedUsers,
        reportUser,
        unmatchUser,
        getIceServers,
        sendWebRTCDiagnostics,
        requestPhotoUploadUrl,
        uploadPhotoBinary,
        confirmPhotoUpload,
        deleteProfilePhoto,
        getPrivacySettings,
        updatePrivacySettings,
        checkUsernameAvailability,
        setupUsername,
        getUsernameEligibility,
        updateUsername,
    }), [
        userData,
        token,
        loading,
        notifications,
        unreadNotificationCount,
        unreadChatCount,
        getUnreadChatCount,
        activeChatConversationId,
        unseenMissedCallCount,
        getMissedCallCount,
        getCallHistory,
        markMissedCallsAsSeen,
        likesYouCount,
        setLikesYouCount,
        unreadLikesCount,
        setUnreadLikesCount,
        unreadRequestsCount,
        setUnreadRequestsCount,
        incomingRequestsCount,
        setIncomingRequestsCount,
        handleRegister,
        handleLogin,
        handleGoogleLogin,
        handleLogout,
        getProfile,
        updateProfile,
        getDiscoveryPreferences,
        updateDiscoveryPreferences,
        getDiscovery,
        sendSwipe,
        resetDiscoveryFeed,
        getMatches,
        getLikesYou,
        sendMatchRequest,
        getIncomingMatchRequests,
        getOutgoingMatchRequests,
        acceptMatchRequest,
        declineMatchRequest,
        verifyCallAccess,
        searchUsers,
        getPublicUserProfile,
        getNotifications,
        getUnreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        markNotificationsReadByType,
        getConversations,
        requestMiniDate,
        getOrCreateConversationByMatch,
        getConversationMessages,
        markConversationRead,
        sendMessageRest,
        deleteMessageForMe,
        deleteMessageForEveryone,
        clearChat,
        deleteChat,
        blockUser,
        unblockUser,
        getBlockedUsers,
        reportUser,
        unmatchUser,
        getIceServers,
        sendWebRTCDiagnostics,
        requestPhotoUploadUrl,
        uploadPhotoBinary,
        confirmPhotoUpload,
        deleteProfilePhoto,
        getPrivacySettings,
        updatePrivacySettings,
        checkUsernameAvailability,
        setupUsername,
        getUsernameEligibility,
        updateUsername,
    ]);

    return (
        <AuthContext.Provider value={value}>
            {logoutWarning && !token && (
                <div role="alert" style={{ position: "fixed", top: 12, left: "5%", right: "5%", zIndex: 1500, background: "#fff4df", color: "#352300", padding: 12 }}>
                    {logoutWarning} <button type="button" onClick={() => setLogoutWarning("")}>Dismiss</button>
                </div>
            )}
            {children}
        </AuthContext.Provider>
    );
};
