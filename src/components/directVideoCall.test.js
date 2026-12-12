jest.mock("axios", () => ({
    create: () => ({
        interceptors: {
            request: { use: jest.fn() },
            response: { use: jest.fn(), eject: jest.fn() },
        },
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn(),
    }),
    put: jest.fn(),
    post: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
}));

jest.mock("socket.io-client", () => jest.fn());

import React from "react";
import connectSocket from "socket.io-client";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import DirectVideoCallModal from "./DirectVideoCallModal";
import { AuthContext } from "../contexts/AuthContext";
import { DirectCallContext, DirectCallProvider } from "../contexts/DirectCallContext";

describe("Direct Video Calling Component Suite", () => {
    const mockPartner = {
        _id: "65cf22222222222222222222",
        name: "Jessica Miller",
        username: "jessica_m",
        age: 26,
        photos: ["https://example.com/jessica.jpg"],
    };

    const defaultCallContext = {
        callState: "idle",
        callSession: null,
        localStream: null,
        remoteStream: null,
        audioEnabled: true,
        videoEnabled: true,
        callDuration: 0,
        statusMessage: "",
        callError: null,
        initiateDirectCall: jest.fn(),
        acceptDirectCall: jest.fn(),
        declineDirectCall: jest.fn(),
        endDirectCall: jest.fn(),
        toggleAudio: jest.fn(),
        toggleVideo: jest.fn(),
    };

    const renderWithContext = (contextOverrides = {}) => {
        const contextValue = { ...defaultCallContext, ...contextOverrides };
        return render(
            <DirectCallContext.Provider value={contextValue}>
                <DirectVideoCallModal />
            </DirectCallContext.Provider>
        );
    };

    it("1. renders nothing when callState is 'idle'", () => {
        const { container } = renderWithContext({ callState: "idle" });
        expect(container.firstChild).toBeNull();
    });

    it("2. renders incoming call ringing dialog with caller details, Accept and Decline buttons", () => {
        const acceptSpy = jest.fn();
        const declineSpy = jest.fn();

        renderWithContext({
            callState: "incoming_ringing",
            callSession: {
                callId: "call_abc123",
                role: "callee",
                partner: mockPartner,
            },
            acceptDirectCall: acceptSpy,
            declineDirectCall: declineSpy,
        });

        expect(screen.getByText("Incoming Video Call")).toBeInTheDocument();
        expect(screen.getByText(/Jessica Miller/)).toBeInTheDocument();
        expect(screen.getByText(/Established Connection/)).toBeInTheDocument();

        // Check buttons
        const acceptBtn = screen.getByText("Accept");
        const declineBtn = screen.getByText("Decline");
        expect(acceptBtn).toBeInTheDocument();
        expect(declineBtn).toBeInTheDocument();

        // Fire Accept
        fireEvent.click(acceptBtn);
        expect(acceptSpy).toHaveBeenCalledTimes(1);

        // Fire Decline
        fireEvent.click(declineBtn);
        expect(declineSpy).toHaveBeenCalledTimes(1);
    });

    it("3. renders outgoing call ringing dialog with partner details and End Call button", () => {
        const endSpy = jest.fn();

        renderWithContext({
            callState: "outgoing_ringing",
            callSession: {
                callId: "call_abc123",
                role: "caller",
                partner: mockPartner,
            },
            endDirectCall: endSpy,
        });

        expect(screen.getByText("Direct Video Call")).toBeInTheDocument();
        expect(screen.getByText(/Calling Jessica Miller/)).toBeInTheDocument();
        expect(screen.getByText("Ringing partner's device")).toBeInTheDocument();

        const endCallBtn = screen.getByText("End Call");
        expect(endCallBtn).toBeInTheDocument();

        fireEvent.click(endCallBtn);
        expect(endSpy).toHaveBeenCalledTimes(1);
    });

    it("4. renders connecting dialog during media and peer connection setup", () => {
        const endSpy = jest.fn();

        renderWithContext({
            callState: "connecting",
            callSession: {
                callId: "call_abc123",
                role: "caller",
                partner: mockPartner,
            },
            endDirectCall: endSpy,
        });

        expect(screen.getByText(/Connecting with Jessica Miller/)).toBeInTheDocument();
        expect(screen.getByText("Establishing secure encrypted media stream")).toBeInTheDocument();
    });

    it("5. renders terminal status feedback for declined, busy, and ended calls", () => {
        // Declined
        const { unmount } = renderWithContext({
            callState: "declined",
            statusMessage: "Call was declined.",
        });
        expect(screen.getByText("Call was declined.")).toBeInTheDocument();
        unmount();

        // Busy
        const { unmount: unmountBusy } = renderWithContext({
            callState: "busy",
            statusMessage: "User is currently busy on another call.",
        });
        expect(screen.getByText("User is currently busy on another call.")).toBeInTheDocument();
        unmountBusy();

        // Ended
        renderWithContext({
            callState: "ended",
            statusMessage: "Call ended by partner.",
            callDuration: 75,
        });
        expect(screen.getByText("Call ended by partner.")).toBeInTheDocument();
        expect(screen.getByText("Call duration: 01:15")).toBeInTheDocument();
    });

    it("6. renders connected video call interface with controls and call timer", () => {
        const audioSpy = jest.fn();
        const videoSpy = jest.fn();
        const endSpy = jest.fn();

        renderWithContext({
            callState: "connected",
            callSession: {
                callId: "call_abc123",
                partner: mockPartner,
            },
            callDuration: 125,
            audioEnabled: true,
            videoEnabled: true,
            toggleAudio: audioSpy,
            toggleVideo: videoSpy,
            endDirectCall: endSpy,
        });

        expect(screen.getByText("Jessica Miller")).toBeInTheDocument();
        expect(screen.getByText(/Connected • 02:05/)).toBeInTheDocument();
        expect(screen.getByText("Direct 1-on-1 Call")).toBeInTheDocument();

        // Controls
        const muteBtn = screen.getByLabelText("Mute Microphone");
        expect(muteBtn).toBeInTheDocument();
        fireEvent.click(muteBtn);
        expect(audioSpy).toHaveBeenCalledTimes(1);

        const cameraBtn = screen.getByLabelText("Turn Off Camera");
        expect(cameraBtn).toBeInTheDocument();
        fireEvent.click(cameraBtn);
        expect(videoSpy).toHaveBeenCalledTimes(1);

        const endBtn = screen.getByLabelText("End Call");
        expect(endBtn).toBeInTheDocument();
        fireEvent.click(endBtn);
        expect(endSpy).toHaveBeenCalledTimes(1);
    });
});

it.each(["legacy", "legacy-server", "modern"])("waits for the authenticated socket for a %s cold-start Android notification", async (version) => {
    const callId = "notification-call-fixture";
    const callerId = "65cf22222222222222222222";
    const handlers = new Map();
    const socket = {
        connected: false,
        on: jest.fn((event, handler) => handlers.set(event, handler)),
        emit: jest.fn(),
        timeout: jest.fn(() => ({
            emitWithAck: (event, payload) => new Promise((resolve) => socket.emit(event, payload, resolve)),
        })),
        disconnect: jest.fn(),
        io: { on: jest.fn() },
    };
    connectSocket.mockReturnValue(socket);
    const bridge = window.EngazeNativeNotifications;
    const peerConnection = window.RTCPeerConnection;
    const mediaDescriptor = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
    window.EngazeNativeNotifications = {
        elapsedRealtime: () => 1000,
        getInitialAction: () => JSON.stringify({ action: "accept", callId, callerId,
            ...(version !== "legacy" ? { expiresAtElapsed: 6000, serverRingingCheck: version === "modern" } : {}),
        }),
    };
    window.RTCPeerConnection = jest.fn(() => ({ close: jest.fn(), addTrack: jest.fn() }));
    Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: { getUserMedia: jest.fn().mockResolvedValue({ getTracks: () => [] }) },
    });

    const view = render(
        <AuthContext.Provider value={{ token: "android-test-token" }}>
            <DirectCallProvider><div /></DirectCallProvider>
        </AuthContext.Provider>
    );
    try {
        await waitFor(() => expect(handlers.has("connect")).toBe(true));
        expect(socket.emit).not.toHaveBeenCalled();
        expect(connectSocket).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
            auth: { token: "android-test-token" },
        }));

        await act(async () => {
            socket.connected = true;
            handlers.get("connect")();
        });

        if (version === "modern") {
            expect(socket.emit).toHaveBeenCalledWith("call:check-ringing", { callId }, expect.any(Function));
            const [, , checkAck] = socket.emit.mock.calls.find(([event]) => event === "call:check-ringing");
            expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
            await act(async () => checkAck({ success: true, callId, expiresAt: 6000, serverTime: 1000 }));
        }
        expect(socket.emit).toHaveBeenCalledWith("call:accept", { callId }, expect.any(Function));
        const [, , acceptAck] = socket.emit.mock.calls.find(([event]) => event === "call:accept");
        await act(async () => acceptAck({ success: true, callId }));
        expect(socket.emit).toHaveBeenCalledWith("call:join", { callId, targetUserId: callerId });
    } finally {
        view.unmount();
        if (bridge === undefined) delete window.EngazeNativeNotifications;
        else window.EngazeNativeNotifications = bridge;
        if (peerConnection === undefined) delete window.RTCPeerConnection;
        else window.RTCPeerConnection = peerConnection;
        if (mediaDescriptor) Object.defineProperty(navigator, "mediaDevices", mediaDescriptor);
        else delete navigator.mediaDevices;
    }
});

async function withLifecycleProvider(assertions) {
    const handlers = new Map();
    const track = { stop: jest.fn() };
    const microphone = { stop: jest.fn() };
    const peer = { close: jest.fn(), addTrack: jest.fn() };
    const socket = {
        connected: true, on: (name, handler) => handlers.set(name, handler),
        connect: jest.fn(), disconnect: jest.fn(), emit: jest.fn(), io: { on: jest.fn() },
    };
    const command = jest.fn();
    socket.timeout = jest.fn(() => ({ emitWithAck: command }));
    connectSocket.mockReturnValue(socket);
    const originalPeer = window.RTCPeerConnection;
    const originalMedia = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
    window.RTCPeerConnection = jest.fn(() => peer);
    Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: { getUserMedia: jest.fn().mockResolvedValue({ getTracks: () => [track, microphone] }) },
    });
    let calls;
    function Probe() {
        calls = React.useContext(DirectCallContext);
        return null;
    }
    const view = render(
        <AuthContext.Provider value={{ token: "lifecycle-fixture" }}>
            <DirectCallProvider><Probe /></DirectCallProvider>
        </AuthContext.Provider>
    );
    try {
        await waitFor(() => expect(handlers.has("call:incoming")).toBe(true));
        await assertions({ handlers, current: () => calls, socket, track, microphone, peer, command });
    } finally {
        view.unmount();
        if (originalPeer === undefined) delete window.RTCPeerConnection;
        else window.RTCPeerConnection = originalPeer;
        if (originalMedia) Object.defineProperty(navigator, "mediaDevices", originalMedia);
        else delete navigator.mediaDevices;
    }
}

it("releases media on a lost initiation acknowledgement without resending the command", async () => {
    await withLifecycleProvider(async ({ current, socket, command, track }) => {
        command.mockRejectedValueOnce(new Error("operation has timed out"));
        await act(async () => current().initiateDirectCall({ _id: "target-user" }));
        expect(socket.timeout).toHaveBeenCalledWith(5000);
        expect(command).toHaveBeenCalledTimes(1);
        expect(current().callState).toBe("idle");
        expect(current().callError).toMatch(/did not respond/);
        expect(track.stop).toHaveBeenCalledTimes(1);
    });
});

it("rejects expired acceptance and releases the camera and peer connection", async () => {
    await withLifecycleProvider(async ({ handlers, current, command, track, peer }) => {
        act(() => handlers.get("call:incoming")({ callId: "expired", caller: { _id: "caller" } }));
        command.mockResolvedValueOnce({ success: false, code: "CALL_NOT_FOUND", message: "Call session already ended" });
        await act(async () => current().acceptDirectCall());
        expect(command).toHaveBeenCalledWith("call:accept", { callId: "expired" });
        expect(current().callState).toBe("idle");
        expect(current().callError).toMatch(/already ended/);
        expect(track.stop).toHaveBeenCalledTimes(1);
        expect(peer.close).toHaveBeenCalledTimes(1);
    });
});

it("joins an invited audio date without a camera and reports readiness only after ICE connects", async () => {
    await withLifecycleProvider(async ({ handlers, current, socket, command, peer, microphone }) => {
        const callId = "scheduled-audio";
        command.mockResolvedValueOnce({ success: true, callId });
        await act(async () => handlers.get("call:incoming")({
            callId, caller: { _id: "caller" }, callType: "audio", miniDateId: "invite-1",
        }));
        expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ video: false }));
        expect(command).toHaveBeenCalledWith("call:accept", { callId });
        peer.signalingState = "stable";
        peer.setRemoteDescription = jest.fn();
        peer.createAnswer = jest.fn().mockResolvedValue({ type: "answer", sdp: "mock-answer" });
        peer.setLocalDescription = jest.fn((description) => { peer.localDescription = description; });
        await act(async () => handlers.get("call:signal")({
            callId, signal: { type: "offer", sdp: "mock-offer", round: 1 },
        }));
        expect(socket.emit).not.toHaveBeenCalledWith("mini-date:media-ready", { callId });
        act(() => {
            peer.connectionState = "connected";
            peer.iceConnectionState = "connected";
            peer.oniceconnectionstatechange();
        });
        expect(socket.emit).toHaveBeenCalledWith("mini-date:media-ready", { callId });
        act(() => handlers.get("mini-date:clock")({ callId: "old", endsAt: 300000, serverTime: 0 }));
        expect(current().miniDateClock).toBeNull();
        act(() => handlers.get("mini-date:clock")({ callId, endsAt: 300000, serverTime: 0 }));
        expect(current().miniDateClock).toMatchObject({ voted: false, extended: false });
        command.mockResolvedValueOnce({ success: true });
        await act(async () => current().continueMiniDate());
        expect(command).toHaveBeenCalledWith("mini-date:continue", { callId });
        expect(current().miniDateClock.voted).toBe(true);
        act(() => handlers.get("call:ended")({ callId, reason: "mini_date_complete" }));
        expect(microphone.stop).toHaveBeenCalledTimes(1);
        expect(current().miniDateClock).toBeNull();
    });
});

it("releases the waiting partner if media permission is refused on a scheduled date", async () => {
    await withLifecycleProvider(async ({ handlers, current, socket, command }) => {
        const logging = jest.spyOn(console, "error").mockImplementation(() => {});
        try {
            navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
            await act(async () => handlers.get("call:incoming")({
                callId: "permission-denied", caller: { _id: "caller" }, miniDateId: "invite-2",
            }));
            expect(socket.emit).toHaveBeenCalledWith("call:decline", { callId: "permission-denied" });
            expect(command).not.toHaveBeenCalled();
            expect(current().callError).toMatch(/permissions were denied/);
        } finally {
            logging.mockRestore();
        }
    });
});

it.each(["ringing", "negotiation"])("ignores stale terminal events and interrupts %s on restart", async (stage) => {
    await withLifecycleProvider(async ({ handlers, current, socket, command, track, peer }) => {
        if (stage === "ringing") {
            command.mockResolvedValueOnce({ success: true, callId: "current" });
            await act(async () => current().initiateDirectCall({ _id: "callee" }));
        } else {
            act(() => handlers.get("call:incoming")({ callId: "current", caller: { _id: "caller" } }));
            command.mockResolvedValueOnce({ success: true, callId: "current" });
            await act(async () => current().acceptDirectCall());
        }
        act(() => {
            handlers.get("call:declined")({ callId: "previous" });
            handlers.get("call:no-answer")({ callId: "previous" });
            handlers.get("call:ended")({ callId: "previous" });
        });
        expect(current().callSession.callId).toBe("current");
        expect(track.stop).not.toHaveBeenCalled();

        act(() => handlers.get("server_restarting")({ reconnectDelayMs: 0 }));
        expect(current().callSession).toBeNull();
        expect(track.stop).toHaveBeenCalledTimes(1);
        if (stage === "negotiation") expect(peer.close).toHaveBeenCalledTimes(1);
        act(() => handlers.get("disconnect")("io server disconnect"));
        await waitFor(() => expect(socket.connect).toHaveBeenCalledTimes(1));
        command.mockResolvedValueOnce({ success: true, callId: "fresh" });
        await act(async () => current().initiateDirectCall({ _id: "callee" }));
        expect(current().callSession.callId).toBe("fresh");
    });
});

it("closes the peer and stops all media when initial ICE connectivity times out", async () => {
    await withLifecycleProvider(async ({ handlers, current, socket, command, track, microphone, peer }) => {
        jest.useFakeTimers();
        try {
            act(() => handlers.get("call:incoming")({ callId: "ice-timeout", caller: { _id: "caller" } }));
            command.mockResolvedValueOnce({ success: true, callId: "ice-timeout" });
            await act(async () => current().acceptDirectCall());
            expect(current().callState).toBe("connecting");
            await act(async () => jest.advanceTimersByTime(15000));
            expect(current().callState).toBe("idle");
            expect(current().callError).toMatch(/media connection/);
            expect(socket.emit).toHaveBeenCalledWith("call:end", { callId: "ice-timeout" });
            expect(peer.close).toHaveBeenCalledTimes(1);
            expect(track.stop).toHaveBeenCalledTimes(1);
            expect(microphone.stop).toHaveBeenCalledTimes(1);
        } finally {
            jest.useRealTimers();
        }
    });
});

it.each(["accepts", "expires", "cancelled"])("handles a cold-start notification that %s", async (outcome) => {
    const originalBridge = window.EngazeNativeNotifications;
    await withLifecycleProvider(async ({ handlers, current, socket, command }) => {
        let now = 1000;
        const detail = { action: "accept", callId: "cold-fcm", callerId: "caller", expiresAtElapsed: 5000 };
        window.EngazeNativeNotifications = { elapsedRealtime: () => now, cancelCallById: jest.fn() };
        socket.connected = false;
        act(() => window.dispatchEvent(new CustomEvent("nativeNotificationAction", { detail })));
        expect(command).not.toHaveBeenCalled();

        if (outcome === "expires") now = 5000;
        if (outcome === "accepts") {
            command.mockResolvedValueOnce({ success: true, callId: detail.callId, expiresAt: 90000, serverTime: 88000 });
            command.mockResolvedValueOnce({ success: true, callId: detail.callId });
        } else if (outcome === "cancelled") {
            command.mockResolvedValueOnce({ success: false, code: "CALL_NOT_FOUND", message: "Call is no longer ringing" });
        }
        await act(async () => {
            socket.connected = true;
            handlers.get("connect")();
        });
        if (outcome === "accepts") {
            expect(command.mock.calls.map(([event]) => event)).toEqual(["call:check-ringing", "call:accept"]);
            expect(socket.emit).toHaveBeenCalledWith("call:join", expect.objectContaining({ callId: detail.callId }));
            await act(async () => window.dispatchEvent(new CustomEvent("nativeNotificationAction", { detail })));
            expect(command).toHaveBeenCalledTimes(2);
        } else {
            expect(current().callState).toBe("idle");
            expect(current().callError).toMatch(/no longer ringing/);
            expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
            expect(command.mock.calls.map(([event]) => event)).toEqual(outcome === "expires" ? [] : ["call:check-ringing"]);
        }
    }).finally(() => {
        if (originalBridge === undefined) delete window.EngazeNativeNotifications;
        else window.EngazeNativeNotifications = originalBridge;
    });
});

it("ignores old cancellation and expired socket events without dismissing a newer audio call", async () => {
    const bridge = window.EngazeNativeNotifications;
    const cancelCallById = jest.fn();
    window.EngazeNativeNotifications = { cancelCallById };
    try {
        await withLifecycleProvider(async ({ handlers, current, command }) => {
            act(() => {
                handlers.get("call:incoming")({ callId: "expired", caller: { _id: "one" }, expiresAt: 10, serverTime: 11 });
                handlers.get("call:incoming")({ callId: "new", caller: { _id: "two" }, callType: "audio",
                    expiresAt: 120000, serverTime: 119000 });
                handlers.get("call:ended")({ callId: "old", reason: "cancelled" });
            });
            expect(current().callSession).toMatchObject({ callId: "new", callType: "audio" });
            expect(current().callState).toBe("incoming_ringing");
            expect(cancelCallById.mock.calls).toEqual([["expired"], ["old"]]);
            expect(command).not.toHaveBeenCalled();
        });
    } finally {
        if (bridge === undefined) delete window.EngazeNativeNotifications;
        else window.EngazeNativeNotifications = bridge;
    }
});

it("leaves connecting when permission is unanswered past the ringing deadline", async () => {
    await withLifecycleProvider(async ({ handlers, current, command, track }) => {
        jest.useFakeTimers();
        try {
            let releaseMedia;
            navigator.mediaDevices.getUserMedia.mockImplementationOnce(
                () => new Promise((resolve) => { releaseMedia = resolve; })
            );
            act(() => handlers.get("call:incoming")({
                callId: "media-pending", caller: { _id: "caller" }, expiresAt: 35000, serverTime: 34000,
            }));
            let accepting;
            await act(async () => { accepting = current().acceptDirectCall(); });
            expect(current().callState).toBe("connecting");

            // No terminal socket event is delivered while the permission dialog is open.
            await act(async () => jest.advanceTimersByTime(1000));
            expect(current().callState).toBe("idle");
            expect(current().callError).toMatch(/no longer ringing/);

            await act(async () => {
                releaseMedia({ getTracks: () => [track] });
                await accepting;
            });
            expect(track.stop).toHaveBeenCalledTimes(1);
            expect(command).not.toHaveBeenCalled();
        } finally {
            jest.useRealTimers();
        }
    });
});
