import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
// socket.io-client loaded dynamically when authenticated
import server from "../environment";
import { AuthContext } from "./AuthContext";

export const DirectCallContext = createContext({});

const DEFAULT_ICE_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
];

/**
 * Lightweight Web Audio API ringtone synthesizer.
 * Does not require any external audio assets and operates safely across browsers.
 */
class RingtoneEngine {
    constructor() {
        this.audioCtx = null;
        this.timer = null;
    }

    _getAudioContext() {
        if (!this.audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                this.audioCtx = new AudioContextClass();
            }
        }
        if (this.audioCtx && this.audioCtx.state === "suspended") {
            this.audioCtx.resume().catch(() => {});
        }
        return this.audioCtx;
    }

    startRing(mode = "incoming") {
        this.stop();
        try {
            const ctx = this._getAudioContext();
            if (!ctx) return;

            const playNote = () => {
                if (!this.audioCtx || this.audioCtx.state !== "running") return;
                const now = this.audioCtx.currentTime;

                if (mode === "incoming") {
                    // Pleasant two-tone chime for incoming call (523Hz C5 -> 659Hz E5)
                    const osc1 = this.audioCtx.createOscillator();
                    const osc2 = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();

                    osc1.type = "sine";
                    osc2.type = "sine";
                    osc1.frequency.setValueAtTime(523.25, now);
                    osc2.frequency.setValueAtTime(659.25, now + 0.15);

                    gain.gain.setValueAtTime(0.04, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

                    osc1.connect(gain);
                    osc2.connect(gain);
                    gain.connect(this.audioCtx.destination);

                    osc1.start(now);
                    osc1.stop(now + 0.15);
                    osc2.start(now + 0.15);
                    osc2.stop(now + 0.7);
                } else {
                    // Subtle periodic ringback tone for caller (440Hz tone)
                    const osc = this.audioCtx.createOscillator();
                    const gain = this.audioCtx.createGain();

                    osc.type = "sine";
                    osc.frequency.setValueAtTime(440, now);

                    gain.gain.setValueAtTime(0.03, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

                    osc.connect(gain);
                    gain.connect(this.audioCtx.destination);

                    osc.start(now);
                    osc.stop(now + 0.9);
                }
            };

            playNote();
            this.timer = setInterval(playNote, mode === "incoming" ? 1800 : 2500);
        } catch (e) {
            // Autoplay policies may suppress audio before first user interaction
        }
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        if (typeof window !== "undefined" && window.EngazeNativeNotifications?.cancelCall) {
            window.EngazeNativeNotifications.cancelCall();
        }
    }
}

const CALL_ACK_TIMEOUT_MS = 5000;

async function sendCallCommand(socket, event, data) {
    if (!socket?.connected) throw new Error("Call connection unavailable. Please try again.");
    const response = await socket.timeout(CALL_ACK_TIMEOUT_MS).emitWithAck(event, data).catch(() => {
        throw new Error("The call server did not respond. Please try again.");
    });
    if (!response?.success) {
        const error = new Error(response?.message || "The call could not be completed.");
        error.code = response?.code;
        throw error;
    }
    return response;
}

const ringtone = new RingtoneEngine();

export const DirectCallProvider = ({ children }) => {
    const {
        token,
        userData,
        getIceServers,
        setUnreadChatCount,
        getUnreadChatCount,
        activeChatConversationId,
        setUnseenMissedCallCount,
        getMissedCallCount,
        setUnreadNotificationCount,
        getUnreadNotificationCount,
        setLikesYouCount,
        getLikesYou,
        setUnreadLikesCount,
        setUnreadRequestsCount,
        setIncomingRequestsCount,
        getIncomingMatchRequests,
    } = useContext(AuthContext);

    // Call state: 'idle' | 'outgoing_ringing' | 'incoming_ringing' | 'connecting' | 'connected' | 'declined' | 'busy' | 'no_answer' | 'ended'
    const [callState, setCallState] = useState("idle");
    const [callSession, setCallSession] = useState(null);
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [audioEnabled, setAudioEnabled] = useState(true);
    const [videoEnabled, setVideoEnabled] = useState(true);
    const [callDuration, setCallDuration] = useState(0);
    const [statusMessage, setStatusMessage] = useState("");
    const [callError, setCallError] = useState(null);

    // Request Android 13+ Notification Permission on app launch
    useEffect(() => {
        if (token && typeof window !== "undefined" && window.EngazeNativeNotifications?.requestPermission) {
            window.EngazeNativeNotifications.requestPermission();
        }
    }, [token]);

    // Refs
    const socketRef = useRef(null);
    const pcRef = useRef(null);
    const localStreamRef = useRef(null);
    const pendingCandidatesRef = useRef([]);
    const callSessionRef = useRef(null);
    const callStateRef = useRef(callState);
    callStateRef.current = callState;
    const pendingAcceptCallRef = useRef(null);
    const callGeneration = useRef(0);
    const commandPending = useRef(false);
    const timerRef = useRef(null);
    const autoCloseTimeoutRef = useRef(null);
    const activeChatConvIdRef = useRef(null);
    useEffect(() => {
        activeChatConvIdRef.current = activeChatConversationId;
    }, [activeChatConversationId]);
    const userDataRef = useRef(userData);
    useEffect(() => {
        userDataRef.current = userData;
    }, [userData]);

    callSessionRef.current = callSession;

    // -------------------------------------------------------------
    // Stop local media tracks cleanly
    // -------------------------------------------------------------
    const stopLocalMedia = useCallback(() => {
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => {
                try {
                    track.stop();
                } catch (e) {
                    console.warn("[DirectCall] Error stopping track:", e);
                }
            });
            localStreamRef.current = null;
            setLocalStream(null);
        }
    }, []);

    // -------------------------------------------------------------
    // Tear down PeerConnection cleanly
    // -------------------------------------------------------------
    const closePeerConnection = useCallback(() => {
        if (pcRef.current) {
            try {
                pcRef.current.ontrack = null;
                pcRef.current.onicecandidate = null;
                pcRef.current.oniceconnectionstatechange = null;
                pcRef.current.close();
            } catch (e) {
                console.warn("[DirectCall] Error closing peer connection:", e);
            }
            pcRef.current = null;
        }
        pendingCandidatesRef.current = [];
        setRemoteStream(null);
    }, []);

    // -------------------------------------------------------------
    // Reset all call state back to idle
    // -------------------------------------------------------------
    const resetCallState = useCallback(() => {
        callGeneration.current += 1;
        commandPending.current = false;
        callSessionRef.current = null;
        pendingAcceptCallRef.current = null;
        ringtone.stop();
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        if (autoCloseTimeoutRef.current) {
            clearTimeout(autoCloseTimeoutRef.current);
            autoCloseTimeoutRef.current = null;
        }

        stopLocalMedia();
        closePeerConnection();

        setCallState("idle");
        setCallSession(null);
        setCallDuration(0);
        setStatusMessage("");
        setCallError(null);
        setAudioEnabled(true);
        setVideoEnabled(true);
    }, [stopLocalMedia, closePeerConnection]);

    const failCall = useCallback((message) => {
        resetCallState();
        setCallError(message);
    }, [resetCallState]);

    // Schedule auto-reset after terminal statuses
    const scheduleAutoClose = useCallback((delayMs = 2500) => {
        if (autoCloseTimeoutRef.current) clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = setTimeout(() => {
            resetCallState();
        }, delayMs);
    }, [resetCallState]);

    // -------------------------------------------------------------
    // Acquire local camera/microphone stream
    // -------------------------------------------------------------
    const acquireLocalMedia = useCallback(async (generation) => {
        try {
            if (localStreamRef.current && localStreamRef.current.active) {
                return localStreamRef.current;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });

            if (generation !== callGeneration.current) {
                stream.getTracks().forEach((track) => track.stop());
                return null;
            }
            localStreamRef.current = stream;
            setLocalStream(stream);
            setAudioEnabled(true);
            setVideoEnabled(true);
            return stream;
        } catch (err) {
            console.error("[DirectCall] Camera/Microphone access error:", err);
            let msg = "Could not access camera or microphone.";
            if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                msg = "Camera and microphone permissions were denied. Please grant permission in your browser.";
            } else if (err.name === "NotFoundError") {
                msg = "No camera or microphone device found.";
            }
            throw new Error(msg);
        }
    }, []);

    // -------------------------------------------------------------
    // Create RTCPeerConnection instance with configured ICE servers
    // -------------------------------------------------------------
    const createPeerConnection = useCallback(async (session, myStream) => {
        const generation = callGeneration.current;
        closePeerConnection();

        let iceServers = DEFAULT_ICE_SERVERS;
        if (typeof getIceServers === "function") {
            try {
                const fetched = await getIceServers();
                if (fetched && Array.isArray(fetched.iceServers) && fetched.iceServers.length > 0) {
                    iceServers = fetched.iceServers;
                }
            } catch (e) {
                console.warn("[DirectCall] Could not fetch ICE servers from backend, using default STUN:", e);
            }
        }

        if (generation !== callGeneration.current) return null;
        const pc = new RTCPeerConnection({
            iceServers,
            iceTransportPolicy: "all",
        });

        // Add local tracks
        if (myStream) {
            myStream.getTracks().forEach((track) => {
                try {
                    pc.addTrack(track, myStream);
                } catch (e) {
                    console.warn("[DirectCall] addTrack error:", e);
                }
            });
        }

        // Handle remote stream tracks
        pc.ontrack = (event) => {
            if (event.streams && event.streams[0]) {
                setRemoteStream(event.streams[0]);
            }
        };

        // Handle ICE candidates
        pc.onicecandidate = (event) => {
            if (event.candidate && socketRef.current && session) {
                const partnerId = session.partner?._id || session.partner?.id || session.partner;
                socketRef.current.emit("call:signal", {
                    callId: session.callId,
                    targetUserId: partnerId?.toString(),
                    signal: {
                        type: "candidate",
                        candidate: event.candidate,
                    },
                });
            }
        };

        pc.oniceconnectionstatechange = () => {
            if (pc.iceConnectionState === "failed") {
                console.warn("[DirectCall] ICE Connection failed.");
            }
        };

        pcRef.current = pc;
        return pc;
    }, [closePeerConnection, getIceServers]);

    // -------------------------------------------------------------
    // Flush queued ICE candidates after remote description is set
    // -------------------------------------------------------------
    const flushPendingIceCandidates = useCallback(async (pc) => {
        if (!pc || !pc.remoteDescription) return;
        while (pendingCandidatesRef.current.length > 0) {
            const candidate = pendingCandidatesRef.current.shift();
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
                console.warn("[DirectCall] Error adding queued ICE candidate:", e);
            }
        }
    }, []);

    // -------------------------------------------------------------
    // 1. INITIATE DIRECT CALL (Caller Action)
    // -------------------------------------------------------------
    const initiateDirectCall = useCallback(async (targetUser, conversationId = null, callType = "video") => {
        const targetId = targetUser?._id || targetUser?.id;
        if (!targetId || commandPending.current || callSessionRef.current) return;

        resetCallState();
        const generation = ++callGeneration.current;
        commandPending.current = true;
        const socket = socketRef.current;
        try {
            if (!socket?.connected) throw new Error("Call connection unavailable. Please try again.");
            await acquireLocalMedia(generation);
            if (generation !== callGeneration.current) return;
            setCallError(null);
            setStatusMessage(`Calling ${targetUser.name || "user"}...`);
            setCallState("outgoing_ringing");
            ringtone.startRing("outgoing");

            const response = await sendCallCommand(socket, "call:initiate", {
                targetUserId: String(targetId), conversationId, callType,
            });
            if (generation !== callGeneration.current) return;
            const session = { callId: response.callId, role: "caller", partner: targetUser, conversationId, callType };
            callSessionRef.current = session;
            setCallSession(session);
        } catch (err) {
            if (generation !== callGeneration.current) return;
            failCall(err.message);
            if (err.code === "USER_BUSY" || err.code === "CALL_UNAUTHORIZED" || err.code === "BLOCKED_USER") {
                setStatusMessage(err.message);
                setCallState(err.code === "USER_BUSY" ? "busy" : "declined");
                scheduleAutoClose();
            }
        } finally {
            if (generation === callGeneration.current) commandPending.current = false;
        }
    }, [acquireLocalMedia, failCall, resetCallState, scheduleAutoClose]);

    const acceptDirectCall = useCallback(async () => {
        const session = callSessionRef.current;
        if (!session?.callId || commandPending.current ||
            callStateRef.current === "connecting" || callStateRef.current === "connected") return;
        const generation = ++callGeneration.current;
        const socket = socketRef.current;
        commandPending.current = true;
        ringtone.stop();

        try {
            if (!socket?.connected) throw new Error("Call connection unavailable. Please try again.");
            setStatusMessage("Connecting video call...");
            setCallState("connecting");
            const stream = await acquireLocalMedia(generation);
            if (generation !== callGeneration.current) return;
            const pc = await createPeerConnection(session, stream);
            if (!pc || generation !== callGeneration.current) return;

            await sendCallCommand(socket, "call:accept", { callId: session.callId });
            if (generation !== callGeneration.current) return;
            socket.emit("call:join", {
                callId: session.callId,
                targetUserId: (session.partner?._id || session.partner?.id)?.toString(),
            });
        } catch (err) {
            if (generation !== callGeneration.current) return;
            // If acceptance committed and its acknowledgement was lost, only
            // the bound owner can cancel the call. An unaccepted call expires.
            if (socket?.connected && !err.code) socket.emit("call:end", { callId: session.callId });
            failCall(err.message);
        } finally {
            if (generation === callGeneration.current) commandPending.current = false;
        }
    }, [acquireLocalMedia, createPeerConnection, failCall]);

    const acceptDirectCallRef = useRef(acceptDirectCall);
    acceptDirectCallRef.current = acceptDirectCall;

    // -------------------------------------------------------------
    // 3. DECLINE INCOMING CALL (Callee Action)
    // -------------------------------------------------------------
    const declineDirectCall = useCallback(() => {
        const session = callSessionRef.current;
        ringtone.stop();

        if (session && session.callId && socketRef.current) {
            const partnerId = session.partner?._id || session.partner?.id;
            socketRef.current.emit("call:decline", {
                callId: session.callId,
                targetUserId: partnerId ? partnerId.toString() : null,
            });
        }

        resetCallState();
    }, [resetCallState]);

    // -------------------------------------------------------------
    // 4. END ACTIVE CALL (Either Participant)
    // -------------------------------------------------------------
    const endDirectCall = useCallback(() => {
        const session = callSessionRef.current;
        ringtone.stop();

        if (session && session.callId && socketRef.current) {
            const partnerId = session.partner?._id || session.partner?.id;
            socketRef.current.emit("call:end", {
                callId: session.callId,
                targetUserId: partnerId ? partnerId.toString() : null,
            });
        }

        resetCallState();
        setStatusMessage("Call ended");
        setCallState("ended");
        scheduleAutoClose(1800);
    }, [resetCallState, scheduleAutoClose]);

    // -------------------------------------------------------------
    // Native Android Notification Action Handler (Accept / Open)
    // -------------------------------------------------------------
    const handleNativeAction = useCallback((actionData) => {
        if (!actionData?.callId || commandPending.current ||
            (callSessionRef.current && callSessionRef.current.callId !== actionData.callId) ||
            ["connecting", "connected"].includes(callStateRef.current)) return;

        if (actionData.action === "accept") {
            const newSession = {
                callId: actionData.callId,
                role: "callee",
                partner: {
                    _id: actionData.callerId,
                    name: actionData.callerName || "Engaze Match",
                    photos: actionData.callerPhoto ? [actionData.callerPhoto] : [],
                },
                conversationId: actionData.conversationId || null,
                callType: actionData.callType || "video",
            };

            setCallSession(newSession);
            callSessionRef.current = newSession;

            if (socketRef.current && socketRef.current.connected) {
                acceptDirectCall();
            } else {
                pendingAcceptCallRef.current = newSession;
            }
        } else if (actionData.action === "incoming") {
            const newSession = {
                callId: actionData.callId,
                role: "callee",
                partner: {
                    _id: actionData.callerId,
                    name: actionData.callerName || "Engaze Match",
                    photos: actionData.callerPhoto ? [actionData.callerPhoto] : [],
                },
                conversationId: actionData.conversationId || null,
                callType: actionData.callType || "video",
            };
            setCallSession(newSession);
            callSessionRef.current = newSession;
            setCallState("incoming_ringing");
            setStatusMessage(`Incoming call from ${actionData.callerName || "someone"}...`);
            ringtone.startRing("incoming");
        }
    }, [acceptDirectCall]);

    // Poll once on mount for initial action from Android intent & listen for background intents
    useEffect(() => {
        if (typeof window !== "undefined" && window.EngazeNativeNotifications?.getInitialAction) {
            try {
                const initialStr = window.EngazeNativeNotifications.getInitialAction();
                if (initialStr) {
                    const parsed = JSON.parse(initialStr);
                    handleNativeAction(parsed);
                }
            } catch (e) {
                console.warn("[DirectCall] Error parsing initial action:", e);
            }
        }

        const onNativeAction = (e) => {
            if (e.detail) {
                handleNativeAction(e.detail);
            }
        };

        window.addEventListener("nativeNotificationAction", onNativeAction);
        return () => {
            window.removeEventListener("nativeNotificationAction", onNativeAction);
        };
    }, [handleNativeAction]);

    // -------------------------------------------------------------
    // 5. MEDIA CONTROLS (Mute / Camera Toggle)
    // -------------------------------------------------------------
    const toggleAudio = useCallback(() => {
        if (localStreamRef.current) {
            const audioTracks = localStreamRef.current.getAudioTracks();
            if (audioTracks.length > 0) {
                const nextState = !audioTracks[0].enabled;
                audioTracks.forEach((t) => {
                    t.enabled = nextState;
                });
                setAudioEnabled(nextState);
            }
        }
    }, []);

    const toggleVideo = useCallback(() => {
        if (localStreamRef.current) {
            const videoTracks = localStreamRef.current.getVideoTracks();
            if (videoTracks.length > 0) {
                const nextState = !videoTracks[0].enabled;
                videoTracks.forEach((t) => {
                    t.enabled = nextState;
                });
                setVideoEnabled(nextState);
            }
        }
    }, []);

    // -------------------------------------------------------------
    // Call duration timer (Connected state)
    // -------------------------------------------------------------
    useEffect(() => {
        if (callState === "connected") {
            setCallDuration(0);
            timerRef.current = setInterval(() => {
                setCallDuration((prev) => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [callState]);

    // -------------------------------------------------------------
    // Socket.IO Connection & Event Handlers
    // -------------------------------------------------------------
    useEffect(() => {
        if (!token) {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            return;
        }

        let isMounted = true;
        let socket = null;
        let reconnectTimer;
        let restartDelay = 2000;

        import("socket.io-client").then((socketModule) => {
            if (!isMounted) return;
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            const ioConnect = socketModule.default || socketModule.io || socketModule;
            socket = ioConnect(server, {
                auth: { token: localStorage.getItem("token") || token },
                transports: ["polling", "websocket"],
                reconnection: true,
                reconnectionAttempts: 10,
                reconnectionDelay: 1000,
                timeout: 15000,
            });
            socketRef.current = socket;
            bindSocketEvents(socket);

        }).catch((err) => {
            console.warn("[DirectCall] Could not load socket.io-client:", err);
        });

        const bindSocketEvents = (socket) => {

        const interruptCall = () => {
            if (callSessionRef.current || commandPending.current) {
                failCall("Call interrupted. Please start a new call.");
            }
        };
        socket.on("server_restarting", ({ reconnectDelayMs } = {}) => {
            if (Number.isFinite(reconnectDelayMs)) restartDelay = Math.min(5000, Math.max(0, reconnectDelayMs));
            interruptCall();
        });
        socket.on("disconnect", (reason) => {
            if (!isMounted) return;
            interruptCall();
            if (reason === "io server disconnect") {
                clearTimeout(reconnectTimer);
                reconnectTimer = setTimeout(() => { if (isMounted) socket.connect(); }, restartDelay);
            }
        });

        socket.on("connect", () => {
            if (pendingAcceptCallRef.current && acceptDirectCallRef.current) {
                acceptDirectCallRef.current();
                pendingAcceptCallRef.current = null;
            }
            if (getUnreadChatCount) {
                getUnreadChatCount().catch(() => {});
            }
            if (getMissedCallCount) {
                getMissedCallCount().catch(() => {});
            }
            if (getUnreadNotificationCount) {
                getUnreadNotificationCount().catch(() => {});
            }
            if (getLikesYou) {
                getLikesYou(1, 1).catch(() => {});
            }
            if (getIncomingMatchRequests) {
                getIncomingMatchRequests().catch(() => {});
            }
        });

        // 0. REAL-TIME UNREAD CHAT COUNT UPDATE
        socket.on("chat:unread-count", (data) => {
            if (data && typeof data.unreadCount === "number" && setUnreadChatCount) {
                const activeId = activeChatConvIdRef.current;
                if (activeId && data.conversationsUnread && typeof data.conversationsUnread[activeId] === "number") {
                    setUnreadChatCount(Math.max(0, data.unreadCount - data.conversationsUnread[activeId]));
                } else {
                    setUnreadChatCount(data.unreadCount);
                }
            }
        });

        // 0b. REAL-TIME MISSED CALL COUNT UPDATE
        socket.on("call:missed-count", (data) => {
            if (data && typeof data.count === "number" && setUnseenMissedCallCount) {
                setUnseenMissedCallCount(data.count);
            }
        });

        socket.on("call:missed", (data) => {
            if (data && typeof data.count === "number" && setUnseenMissedCallCount) {
                setUnseenMissedCallCount(data.count);
            } else if (getMissedCallCount) {
                getMissedCallCount().catch(() => {});
            }
        });

        // 0c. REAL-TIME NOTIFICATION COUNTS UPDATE (Navbar bell, Likes You, Requests)
        socket.on("notification:counts", (data) => {
            if (data && typeof data.unreadCount === "number" && setUnreadNotificationCount) {
                setUnreadNotificationCount(data.unreadCount);
            }
            if (data && typeof data.unreadLikesCount === "number" && setUnreadLikesCount) {
                setUnreadLikesCount(data.unreadLikesCount);
            }
            if (data && typeof data.unreadRequestsCount === "number" && setUnreadRequestsCount) {
                setUnreadRequestsCount(data.unreadRequestsCount);
            }
        });

        // 0d. REAL-TIME IN-APP NOTIFICATION ARRIVAL
        socket.on("notification:new", (data) => {
            if (setUnreadNotificationCount) {
                setUnreadNotificationCount((prev) => prev + 1);
            }
            if (data?.notification?.type === "like") {
                if (setUnreadLikesCount) setUnreadLikesCount((prev) => prev + 1);
                if (setLikesYouCount) setLikesYouCount((prev) => prev + 1);
            } else if (data?.notification?.type === "match_request") {
                if (setUnreadRequestsCount) setUnreadRequestsCount((prev) => prev + 1);
                if (setIncomingRequestsCount) setIncomingRequestsCount((prev) => prev + 1);
            }
        });

        // 0e. REAL-TIME LIKE ARRIVAL
        socket.on("like:new", () => {
            if (setLikesYouCount) {
                setLikesYouCount((prev) => prev + 1);
            }
        });

        // 0f. REAL-TIME MATCH REQUEST ARRIVAL
        socket.on("match_request:new", () => {
            if (setIncomingRequestsCount) {
                setIncomingRequestsCount((prev) => prev + 1);
            }
        });

        // 0g. REAL-TIME MATCH REQUEST ACCEPTED OR DECLINED
        socket.on("match_request:accepted", () => {
            if (setIncomingRequestsCount) {
                setIncomingRequestsCount((prev) => Math.max(0, prev - 1));
            }
        });

        socket.on("match_request:declined", () => {
            if (setIncomingRequestsCount) {
                setIncomingRequestsCount((prev) => Math.max(0, prev - 1));
            }
        });

        // 0h. REAL-TIME LIKE MATCHED (removed from pending likes)
        socket.on("like:matched", () => {
            if (setLikesYouCount) {
                setLikesYouCount((prev) => Math.max(0, prev - 1));
            }
        });

        socket.on("connect_error", (err) => {
            console.warn("DirectCall socket connection error:", err.message);
            const freshToken = localStorage.getItem("token");
            if (freshToken) {
                socket.auth = { token: freshToken };
            }
        });

        socket.io.on("reconnect_attempt", () => {
            const freshToken = localStorage.getItem("token");
            if (freshToken) {
                socket.auth = { token: freshToken };
            }
        });

        // 1. INCOMING CALL EVENT (Callee received call from partner)
        socket.on("call:incoming", ({ callId, caller, conversationId, callType }) => {
            // Check if already accepting or connected to this call session
            if (callSessionRef.current?.callId === callId && (callStateRef.current === "connecting" || callStateRef.current === "connected")) {
                return;
            }

            // Trigger Android Native Incoming Call Heads-up & Ringtone notification
            if (typeof window !== "undefined" && window.EngazeNativeNotifications?.showCall) {
                window.EngazeNativeNotifications.showCall(caller?.name || "Match", callId);
            }

            // If already busy on another call or currently in random video pool, report busy
            const inRandomVideo = typeof window !== "undefined" && (
                window.location.pathname.startsWith("/random-video") ||
                window.location.pathname.startsWith("/random-call")
            );
            if (callSessionRef.current || commandPending.current || inRandomVideo) {
                socket.emit("call:busy", { targetUserId: caller?._id });
                return;
            }

            setCallSession({
                callId,
                role: "callee",
                partner: caller,
                conversationId,
            });
            setCallState("incoming_ringing");
            setStatusMessage(`Incoming video call from ${caller?.name || "someone"}...`);
            ringtone.startRing("incoming");
        });

        // 1b. INCOMING CHAT MESSAGE EVENT (Global background notification)
        socket.on("chat:new-message", (newMsg) => {
            if (!newMsg) return;
            const myId = userDataRef.current?._id?.toString();
            const senderId = (newMsg.sender?._id || newMsg.sender)?.toString();

            if (senderId && myId && senderId !== myId) {
                const activePath = typeof window !== "undefined" ? window.location.pathname : "";
                const isViewingChat = activePath.startsWith("/chat");

                // Trigger notification if app is minimized or user is on another screen
                if (!isViewingChat || (typeof document !== "undefined" && document.hidden)) {
                    const senderName = newMsg.sender?.name || "New Message";
                    const text = newMsg.content || (newMsg.mediaUrl ? "Sent a photo 📷" : "Sent a message");
                    const convId = newMsg.conversation?._id || newMsg.conversation || "";
                    if (typeof window !== "undefined" && window.EngazeNativeNotifications?.showMessage) {
                        window.EngazeNativeNotifications.showMessage(senderName, text, convId.toString());
                    }
                }
            }
        });

        // 2. CALL ACCEPTED EVENT (Caller notified that Callee accepted)
        socket.on("call:accepted", async ({ callId }) => {
            const session = callSessionRef.current;
            if (!session || session.callId !== callId) return;
            ringtone.stop();

            try {
                setStatusMessage("Partner connected. Setting up media...");
                setCallState("connecting");

                // Caller creates RTCPeerConnection and initiates SDP offer
                const pc = await createPeerConnection(session, localStreamRef.current);

                if (!pc) return;
                const offer = await pc.createOffer({
                    offerToReceiveAudio: true,
                    offerToReceiveVideo: true,
                });
                await pc.setLocalDescription(offer);

                if (callSessionRef.current?.callId !== callId) return;
                const partnerId = (session.partner?._id || session.partner?.id)?.toString();
                socket.emit("call:signal", {
                    callId,
                    targetUserId: partnerId,
                    signal: offer,
                });
            } catch (err) {
                console.error("[DirectCall] Error sending offer on call:accepted:", err);
                if (callSessionRef.current?.callId === callId) endDirectCall();
            }
        });

        const finishFromEvent = (callId, state, message) => {
            if (!callId || callSessionRef.current?.callId !== callId) return;
            resetCallState();
            setCallState(state);
            setStatusMessage(message);
            scheduleAutoClose();
        };
        socket.on("call:declined", ({ callId } = {}) => finishFromEvent(callId, "declined", "Call was declined."));
        socket.on("call:no-answer", ({ callId } = {}) => finishFromEvent(callId, "no_answer", "No answer."));
        socket.on("direct_call:ended", ({ callId } = {}) => finishFromEvent(callId, "ended", "Call ended."));
        socket.on("call:ended", ({ callId, reason } = {}) => finishFromEvent(
            callId, "ended", reason === "timeout" ? "Call timed out." : "Call ended by partner."
        ));

        // 7. WEBRTC SIGNALING ROUTING (Offer / Answer / ICE Candidates)
        socket.on("call:signal", async ({ callId, senderId, signal }) => {
            const session = callSessionRef.current;
            if (!session || session.callId !== callId) return;

            try {
                let pc = pcRef.current;

                if (signal.type === "offer") {
                    // Callee received offer from caller
                    if (!pc) {
                        pc = await createPeerConnection(session, localStreamRef.current);
                    }
                    if (!pc) return;
                    await pc.setRemoteDescription(new RTCSessionDescription(signal));
                    await flushPendingIceCandidates(pc);

                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);

                    if (callSessionRef.current?.callId !== callId) return;
                    socket.emit("call:signal", {
                        callId,
                        targetUserId: senderId?.toString(),
                        signal: answer,
                    });

                    setCallState("connected");
                    setStatusMessage("Connected");
                } else if (signal.type === "answer") {
                    // Caller received answer from callee
                    if (pc) {
                        await pc.setRemoteDescription(new RTCSessionDescription(signal));
                        await flushPendingIceCandidates(pc);
                        if (callSessionRef.current?.callId !== callId) return;
                        setCallState("connected");
                        setStatusMessage("Connected");
                    }
                } else if (signal.type === "candidate" && signal.candidate) {
                    // Either side received an ICE candidate
                    if (pc && pc.remoteDescription && pc.remoteDescription.type) {
                        try {
                            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
                        } catch (e) {
                            console.warn("[DirectCall] Error adding ICE candidate:", e);
                        }
                    } else {
                        // Queue candidate until remote description is set
                        pendingCandidatesRef.current.push(signal.candidate);
                    }
                }
            } catch (err) {
                console.error("[DirectCall] Signal handling error:", err);
            }
        });

        socket.on("call:error", (err) => {
            if (!err?.callId || callSessionRef.current?.callId !== err.callId || commandPending.current) return;
            if (["CALL_NOT_FOUND", "CALL_UNAUTHORIZED", "CALL_SIGNAL_FAILED", "SERVER_RESTARTING"].includes(err.code)) {
                failCall(err.message || "This call is no longer available.");
            }
        });

        }; // end bindSocketEvents

        return () => {
            isMounted = false;
            clearTimeout(reconnectTimer);
            if (callSessionRef.current || commandPending.current) resetCallState();
            if (socket) {
                socket.disconnect();
            }
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [
        token,
        createPeerConnection,
        flushPendingIceCandidates,
        scheduleAutoClose,
        resetCallState,
        failCall,
        endDirectCall,
        getUnreadChatCount,
        setUnreadChatCount,
        getMissedCallCount,
        setUnseenMissedCallCount,
        getIncomingMatchRequests,
        getLikesYou,
        getUnreadNotificationCount,
        setIncomingRequestsCount,
        setLikesYouCount,
        setUnreadLikesCount,
        setUnreadNotificationCount,
        setUnreadRequestsCount,
    ]);

    const value = useMemo(
        () => ({
            callState,
            callSession,
            localStream,
            remoteStream,
            audioEnabled,
            videoEnabled,
            callDuration,
            statusMessage,
            callError,
            initiateDirectCall,
            acceptDirectCall,
            declineDirectCall,
            endDirectCall,
            toggleAudio,
            toggleVideo,
            getSocket: () => socketRef.current,
        }),
        [
            callState,
            callSession,
            localStream,
            remoteStream,
            audioEnabled,
            videoEnabled,
            callDuration,
            statusMessage,
            callError,
            initiateDirectCall,
            acceptDirectCall,
            declineDirectCall,
            endDirectCall,
            toggleAudio,
            toggleVideo,
        ]
    );

    return (
        <DirectCallContext.Provider value={value}>
            {children}
        </DirectCallContext.Provider>
    );
};

export const useDirectCall = () => {
    return useContext(DirectCallContext);
};
