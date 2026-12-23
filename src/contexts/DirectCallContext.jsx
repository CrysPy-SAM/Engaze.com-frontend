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
import { createDirectCallNegotiation } from "../utils/directCallNegotiation";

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
    }
}

const CALL_ACK_TIMEOUT_MS = 5000;

function dismissNativeCall(callId, allowLegacy = false) {
    const native = window.EngazeNativeNotifications;
    if (!callId || !native) return;
    if (native.cancelCallById) native.cancelCallById(callId);
    else if (allowLegacy) native.cancelCall?.();
}

function ringingBudget({ expiresAt, serverTime }) {
    if (!Number.isFinite(expiresAt) || !Number.isFinite(serverTime)) return null;
    return Math.min(35000, expiresAt - serverTime);
}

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
    const [miniDateClock, setMiniDateClock] = useState(null);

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
    const negotiationRef = useRef(null);
    const earlyCandidates = useRef([]);
    const callerStarting = useRef(false);
    const callSessionRef = useRef(null);
    const callStateRef = useRef(callState);
    callStateRef.current = callState;
    const pendingNativeAction = useRef(null);
    const nativeCheck = useRef(null);
    const closedCalls = useRef(new Set());
    const ringingTimer = useRef(null);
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
        negotiationRef.current?.stop();
        negotiationRef.current = null;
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
        earlyCandidates.current = [];
        callerStarting.current = false;
        setRemoteStream(null);
    }, []);

    // -------------------------------------------------------------
    // Reset all call state back to idle
    // -------------------------------------------------------------
    const resetCallState = useCallback(() => {
        callGeneration.current += 1;
        commandPending.current = false;
        dismissNativeCall(callSessionRef.current?.callId, true);
        callSessionRef.current = null;
        pendingNativeAction.current = null;
        nativeCheck.current = null;
        clearTimeout(ringingTimer.current);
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
        setMiniDateClock(null);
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

    const rememberClosedCall = useCallback((callId) => {
        if (!callId) return;
        const closed = closedCalls.current;
        closed.add(callId);
        if (closed.size > 64) closed.delete(closed.values().next().value);
        dismissNativeCall(callId, callSessionRef.current?.callId === callId);
        if (pendingNativeAction.current?.callId === callId) pendingNativeAction.current = null;
    }, []);

    const scheduleRingingExpiry = useCallback((callId, remaining) => {
        clearTimeout(ringingTimer.current);
        if (remaining === null) return;
        ringingTimer.current = setTimeout(() => {
            if (callSessionRef.current?.callId !== callId) return;
            rememberClosedCall(callId);
            failCall("This call is no longer ringing.");
        }, remaining);
    }, [failCall, rememberClosedCall]);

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
    const acquireLocalMedia = useCallback(async (generation, callType) => {
        try {
            if (localStreamRef.current && localStreamRef.current.active) {
                return localStreamRef.current;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: callType !== "audio" && { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });

            if (generation !== callGeneration.current) {
                stream.getTracks().forEach((track) => track.stop());
                return null;
            }
            localStreamRef.current = stream;
            setLocalStream(stream);
            setAudioEnabled(true);
            setVideoEnabled(callType !== "audio");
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
    const createPeerConnection = useCallback(async (session, myStream, caller = false) => {
        const generation = callGeneration.current;
        const current = () => generation === callGeneration.current &&
            callSessionRef.current?.callId === session.callId;
        const loadIce = async (forceRefresh) => {
            const config = await getIceServers?.({ forceRefresh, timeout: 4000 });
            if (!config?.iceServers?.length || (forceRefresh && config.success === false)) return null;
            return { iceServers: config.iceServers, iceTransportPolicy: config.iceTransportPolicy || "all" };
        };
        const config = await loadIce(false);
        if (!current()) return null;
        const pc = new RTCPeerConnection(config || { iceServers: DEFAULT_ICE_SERVERS });
        pcRef.current = pc;
        for (const track of myStream?.getTracks() || []) pc.addTrack(track, myStream);
        pc.ontrack = ({ streams }) => {
            if (current() && streams?.[0]) setRemoteStream(streams[0]);
        };

        const partnerId = session.partner?._id || session.partner?.id || session.partner;
        const negotiation = createDirectCallNegotiation({
            pc,
            caller,
            send: (signal) => {
                if (current()) socketRef.current?.emit("call:signal", {
                    callId: session.callId, targetUserId: partnerId?.toString(), signal,
                });
            },
            refreshIce: () => loadIce(true),
            onState: (state) => {
                if (!current()) return;
                if (state === "connected" && session.miniDateId) {
                    socketRef.current?.emit("mini-date:media-ready", { callId: session.callId });
                }
                setCallState(state === "connected" ? "connected" : "connecting");
                setStatusMessage(state === "connected" ? "Connected" : "Reconnecting?");
            },
            onFailure: () => {
                if (!current()) return;
                socketRef.current?.emit("call:end", { callId: session.callId });
                failCall("The media connection could not be established. Please start a new call.");
            },
        });
        negotiationRef.current = negotiation;
        for (const signal of earlyCandidates.current) negotiation.receive(signal);
        earlyCandidates.current = [];
        return negotiation;
    }, [failCall, getIceServers]);

    // -------------------------------------------------------------
    // 1. INITIATE DIRECT CALL (Caller Action)
    // -------------------------------------------------------------
    const joinMiniDate = useCallback((inviteId) => {
        if (commandPending.current || callSessionRef.current) throw new Error("End your current call before joining.");
        return sendCallCommand(socketRef.current, "mini-date:join", { inviteId });
    }, []);

    const leaveMiniDate = useCallback((inviteId) => {
        socketRef.current?.emit("mini-date:leave", { inviteId });
    }, []);

    const continueMiniDate = useCallback(async () => {
        const session = callSessionRef.current;
        if (!session?.miniDateId) return;
        await sendCallCommand(socketRef.current, "mini-date:continue", { callId: session.callId });
        if (callSessionRef.current?.callId === session.callId) {
            setMiniDateClock((clock) => clock && { ...clock, voted: true });
        }
    }, []);

    const initiateDirectCall = useCallback(async (targetUser, conversationId = null, callType = "video", miniDateId) => {
        const targetId = targetUser?._id || targetUser?.id;
        if (!targetId || commandPending.current || callSessionRef.current) return;

        resetCallState();
        const generation = ++callGeneration.current;
        commandPending.current = true;
        const socket = socketRef.current;
        try {
            if (!socket?.connected) throw new Error("Call connection unavailable. Please try again.");
            await acquireLocalMedia(generation, callType);
            if (generation !== callGeneration.current) return;
            setCallError(null);
            setStatusMessage(`Calling ${targetUser.name || "user"}...`);
            setCallState("outgoing_ringing");
            ringtone.startRing("outgoing");

            const response = await sendCallCommand(socket, "call:initiate", {
                targetUserId: String(targetId), conversationId, callType,
                ...(miniDateId ? { miniDateId } : {}),
            });
            if (generation !== callGeneration.current) return;
            const session = { callId: response.callId, role: "caller", partner: targetUser, conversationId, callType, miniDateId };
            callSessionRef.current = session;
            setCallSession(session);
        } catch (err) {
            if (generation !== callGeneration.current) return;
            if (miniDateId) leaveMiniDate(miniDateId);
            failCall(err.message);
            if (err.code === "USER_BUSY" || err.code === "CALL_UNAUTHORIZED" || err.code === "BLOCKED_USER") {
                setStatusMessage(err.message);
                setCallState(err.code === "USER_BUSY" ? "busy" : "declined");
                scheduleAutoClose();
            }
        } finally {
            if (generation === callGeneration.current) commandPending.current = false;
        }
    }, [acquireLocalMedia, failCall, leaveMiniDate, resetCallState, scheduleAutoClose]);

    const acceptDirectCall = useCallback(async () => {
        const session = callSessionRef.current;
        if (!session?.callId || commandPending.current ||
            callStateRef.current === "connecting" || callStateRef.current === "connected") return;
        const generation = ++callGeneration.current;
        const socket = socketRef.current;
        commandPending.current = true;
        dismissNativeCall(session.callId, true);
        ringtone.stop();

        try {
            if (!socket?.connected) throw new Error("Call connection unavailable. Please try again.");
            setStatusMessage(`Connecting ${session.callType} call...`);
            setCallState("connecting");
            const stream = await acquireLocalMedia(generation, session.callType);
            if (generation !== callGeneration.current) return;
            const pc = await createPeerConnection(session, stream);
            if (!pc || generation !== callGeneration.current) return;

            // The server can commit acceptance once this command is sent. Until then,
            // retain the ringing deadline even if media permission remains unanswered.
            clearTimeout(ringingTimer.current);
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
            if (socket?.connected && !err.code) {
                socket.emit("call:end", { callId: session.callId });
                if (session.miniDateId) socket.emit("call:decline", { callId: session.callId });
            }
            failCall(err.message);
        } finally {
            if (generation === callGeneration.current) commandPending.current = false;
        }
    }, [acquireLocalMedia, createPeerConnection, failCall]);

    useEffect(() => {
        if (callState === "incoming_ringing" && callSession?.miniDateId) void acceptDirectCall();
    }, [acceptDirectCall, callSession, callState]);


    // -------------------------------------------------------------
    // 3. DECLINE INCOMING CALL (Callee Action)
    // -------------------------------------------------------------
    const declineDirectCall = useCallback(() => {
        const session = callSessionRef.current;
        ringtone.stop();

        if (session && session.callId && socketRef.current) {
            rememberClosedCall(session.callId);
            const partnerId = session.partner?._id || session.partner?.id;
            socketRef.current.emit("call:decline", {
                callId: session.callId,
                targetUserId: partnerId ? partnerId.toString() : null,
            });
        }

        resetCallState();
    }, [rememberClosedCall, resetCallState]);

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
    const handleNativeAction = useCallback(async (actionData) => {
        const { callId, action, expiresAtElapsed } = actionData || {};
        const conflict = () => closedCalls.current.has(callId) || commandPending.current ||
            (callSessionRef.current && callSessionRef.current.callId !== callId) ||
            ["connecting", "connected"].includes(callStateRef.current);
        if (!callId || !["accept", "incoming"].includes(action) || conflict()) return;

        const native = window.EngazeNativeNotifications;
        const hasNativeDeadline = Number.isFinite(expiresAtElapsed) && typeof native?.elapsedRealtime === "function";
        const expired = () => hasNativeDeadline && expiresAtElapsed <= native.elapsedRealtime();
        if (expired()) {
            rememberClosedCall(callId);
            if (!callSessionRef.current || callSessionRef.current.callId === callId) {
                failCall("This call is no longer ringing.");
            }
            return;
        }

        const socket = socketRef.current;
        if (!socket?.connected && (hasNativeDeadline || action === "accept")) {
            if (pendingNativeAction.current?.action !== "accept" || action === "accept") {
                pendingNativeAction.current = actionData;
            }
            return;
        }

        let remaining = hasNativeDeadline ? expiresAtElapsed - native.elapsedRealtime() : null;
        if (hasNativeDeadline && actionData.serverRingingCheck !== false) {
            if (nativeCheck.current?.callId === callId) {
                // A tap on Accept supersedes a pending notification open for the same call.
                if (action === "accept") nativeCheck.current.action = "accept";
                return;
            }
            const check = { callId, action };
            nativeCheck.current = check;
            const started = performance.now();
            try {
                const response = await sendCallCommand(socket, "call:check-ringing", { callId });
                if (nativeCheck.current !== check) return;
                remaining = Math.min(
                    expiresAtElapsed - native.elapsedRealtime(),
                    (ringingBudget(response) ?? 0) - (performance.now() - started)
                );
                if (remaining <= 0) throw new Error("This call is no longer ringing.");
            } catch (error) {
                if (nativeCheck.current === check && !conflict()) {
                    if (error.code === "CALL_NOT_FOUND") rememberClosedCall(callId);
                    failCall(error.message);
                }
                return;
            } finally {
                if (nativeCheck.current === check) nativeCheck.current = null;
            }
            actionData = { ...actionData, action: check.action };
            if (conflict()) return;
        }

        const session = {
            callId,
            role: "callee",
            partner: {
                _id: actionData.callerId,
                name: actionData.callerName || "Engaze Match",
                photos: actionData.callerPhoto ? [actionData.callerPhoto] : [],
            },
            conversationId: actionData.conversationId || null,
            callType: actionData.callType || "video",
        };
        clearTimeout(autoCloseTimeoutRef.current);
        callSessionRef.current = session;
        setCallSession(session);
        if (remaining !== null) scheduleRingingExpiry(callId, remaining);
        if (actionData.action === "accept") {
            acceptDirectCall();
        } else {
            setCallState("incoming_ringing");
            setStatusMessage(`Incoming ${session.callType} call from ${session.partner.name}...`);
            ringtone.startRing("incoming");
        }
    }, [acceptDirectCall, failCall, rememberClosedCall, scheduleRingingExpiry]);
    const handleNativeActionRef = useRef(handleNativeAction);
    handleNativeActionRef.current = handleNativeAction;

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
                transports: ["websocket", "polling"],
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

        let hasConnectedOnce = false;
        socket.on("connect", () => {
            const pending = pendingNativeAction.current;
            pendingNativeAction.current = null;
            if (pending) handleNativeActionRef.current(pending);
            const isReconnect = hasConnectedOnce;
            hasConnectedOnce = true;
            if (getUnreadChatCount) {
                getUnreadChatCount({ force: isReconnect }).catch(() => {});
            }
            if (getMissedCallCount) {
                getMissedCallCount({ force: isReconnect }).catch(() => {});
            }
            if (getUnreadNotificationCount) {
                getUnreadNotificationCount({ force: isReconnect }).catch(() => {});
            }
            if (getLikesYou) {
                getLikesYou(1, 1, { force: isReconnect }).catch(() => {});
            }
            if (getIncomingMatchRequests) {
                getIncomingMatchRequests({ force: isReconnect }).catch(() => {});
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
        socket.on("call:incoming", ({ callId, caller, conversationId, callType = "video", expiresAt, serverTime, miniDateId }) => {
            if (!callId || closedCalls.current.has(callId) || callSessionRef.current?.callId === callId) return;
            const remaining = ringingBudget({ expiresAt, serverTime });
            if (remaining !== null && remaining <= 0) {
                rememberClosedCall(callId);
                return;
            }
            const inRandomVideo = window.location.pathname.startsWith("/random-video") ||
                window.location.pathname.startsWith("/random-call");
            if (callSessionRef.current || commandPending.current || inRandomVideo) {
                socket.emit("call:busy", { targetUserId: caller?._id });
                return;
            }

            clearTimeout(autoCloseTimeoutRef.current);
            const session = { callId, role: "callee", partner: caller, conversationId, callType, miniDateId };
            callSessionRef.current = session;
            setCallSession(session);
            setCallState("incoming_ringing");
            setStatusMessage(`Incoming ${callType} call from ${caller?.name || "someone"}...`);
            ringtone.startRing("incoming");
            scheduleRingingExpiry(callId, remaining);
        });
        socket.on("mini-date:clock", ({ callId, endsAt, serverTime }) => {
            if (callSessionRef.current?.callId !== callId || !callSessionRef.current?.miniDateId) return;
            setMiniDateClock({ endsAt: Date.now() + Math.max(0, endsAt - serverTime), voted: false, extended: false });
        });
        socket.on("mini-date:extended", ({ callId }) => {
            if (callSessionRef.current?.callId !== callId || !callSessionRef.current?.miniDateId) return;
            setMiniDateClock((clock) => ({ ...clock, extended: true }));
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
            if (!session || session.callId !== callId || callerStarting.current || negotiationRef.current) return;
            callerStarting.current = true;
            ringtone.stop();
            try {
                setStatusMessage("Setting up media...");
                setCallState("connecting");
                const negotiation = await createPeerConnection(session, localStreamRef.current, true);
                await negotiation?.start();
            } catch (err) {
                console.error("[DirectCall] Error starting peer connection:", err);
                if (callSessionRef.current?.callId === callId) endDirectCall();
            }
        });

        const finishFromEvent = (callId, state, message) => {
            rememberClosedCall(callId);
            if (!callId || callSessionRef.current?.callId !== callId) return;
            resetCallState();
            setCallState(state);
            setStatusMessage(message);
            scheduleAutoClose();
        };
        socket.on("call:ringing-ended", ({ callId, reason } = {}) => finishFromEvent(
            callId, "ended", reason === "accepted" ? "Call answered on another device." : "Call is no longer ringing."
        ));
        socket.on("call:declined", ({ callId } = {}) => finishFromEvent(callId, "declined", "Call was declined."));
        socket.on("call:no-answer", ({ callId } = {}) => finishFromEvent(callId, "no_answer", "No answer."));
        socket.on("direct_call:ended", ({ callId } = {}) => finishFromEvent(callId, "ended", "Call ended."));
        socket.on("call:ended", ({ callId, reason } = {}) => finishFromEvent(
            callId, "ended", {
                timeout: "Call timed out.",
                mini_date_complete: "Your five-minute date is complete.",
                mini_date_setup_timeout: "The date could not connect.",
            }[reason] || "Call ended by partner."
        ));

        // 7. WEBRTC SIGNALING ROUTING (Offer / Answer / ICE Candidates)
        socket.on("call:signal", ({ callId, signal }) => {
            if (!callId || callSessionRef.current?.callId !== callId) return;
            if (negotiationRef.current) negotiationRef.current.receive(signal);
            else if (signal?.type === "candidate" && earlyCandidates.current.length < 64) {
                earlyCandidates.current.push(signal);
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
        rememberClosedCall,
        scheduleRingingExpiry,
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
            miniDateClock,
            joinMiniDate,
            leaveMiniDate,
            continueMiniDate,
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
            miniDateClock,
            joinMiniDate,
            leaveMiniDate,
            continueMiniDate,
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
