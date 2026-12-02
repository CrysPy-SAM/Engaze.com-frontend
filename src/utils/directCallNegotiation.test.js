import { createDirectCallNegotiation } from "./directCallNegotiation";
import { iceConfigCacheExpiry } from "./iceConfigCache";

const sdp = (type, fragment) => ({ type, sdp: `a=ice-ufrag:${fragment}\r\n` });
const candidate = (usernameFragment) => ({ candidate: "candidate:fixture", usernameFragment });

function fixture(caller = true) {
    const pc = {
        signalingState: "stable",
        connectionState: "new",
        iceConnectionState: "new",
        createOffer: jest.fn().mockResolvedValue(sdp("offer", "local")),
        createAnswer: jest.fn().mockResolvedValue(sdp("answer", "local")),
        setLocalDescription: jest.fn(async (description) => {
            pc.localDescription = description;
            pc.signalingState = description.type === "offer" ? "have-local-offer" : "stable";
        }),
        setRemoteDescription: jest.fn(async (description) => {
            pc.remoteDescription = description;
            pc.signalingState = description.type === "offer" ? "have-remote-offer" : "stable";
        }),
        addIceCandidate: jest.fn(),
        setConfiguration: jest.fn(),
    };
    const send = jest.fn();
    const onState = jest.fn();
    const onFailure = jest.fn();
    const refreshIce = jest.fn().mockResolvedValue({ iceServers: [] });
    const controller = createDirectCallNegotiation({ pc, caller, send, refreshIce, onState, onFailure });
    const state = (value) => {
        pc.connectionState = value;
        pc.iceConnectionState = value;
        pc.onconnectionstatechange();
    };
    return { controller, pc, send, onState, onFailure, refreshIce, state };
}

async function advance(ms, controller) {
    jest.advanceTimersByTime(ms);
    await controller.receive(null);
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it("keeps SDP completion in connecting until the peer transport connects", async () => {
    const { controller, onState, state, pc } = fixture();
    await Promise.all([controller.start(), controller.start()]);
    expect(pc.createOffer).toHaveBeenCalledTimes(1);
    await controller.receive({ ...sdp("answer", "remote"), round: 1 });
    expect(onState).not.toHaveBeenCalled();
    state("connected");
    expect(onState).toHaveBeenLastCalledWith("connected");
    controller.stop();
});

it("fails initial setup when SDP succeeds but the peer never connects", async () => {
    const { controller, onFailure } = fixture();
    await controller.start();
    await controller.receive(sdp("answer", "remote"));
    await advance(15000, controller);
    expect(onFailure).toHaveBeenCalledTimes(1);
});

it("allows a temporary disconnect to recover without creating another offer", async () => {
    const { controller, onState, state, pc } = fixture();
    await controller.start();
    await controller.receive(sdp("answer", "remote"));
    state("connected");
    state("disconnected");
    expect(onState).toHaveBeenLastCalledWith("recovering");
    state("connected");
    await advance(3000, controller);
    expect(onState).toHaveBeenLastCalledWith("connected");
    expect(pc.createOffer).toHaveBeenCalledTimes(1);
    controller.stop();
});

it("refreshes ICE, handles simultaneous recovery requests once, and reconnects", async () => {
    const { controller, onState, state, pc, refreshIce, send } = fixture();
    await controller.start();
    await controller.receive(sdp("answer", "old"));
    state("connected");
    state("failed");
    await Promise.all([
        controller.receive({ type: "restart-request", round: 1 }),
        controller.receive({ type: "restart-request", round: 1 }),
    ]);
    expect(refreshIce).toHaveBeenCalledTimes(1);
    expect(pc.createOffer).toHaveBeenLastCalledWith({ iceRestart: true });
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ type: "offer", round: 2 }));
    await controller.receive({ ...sdp("answer", "new"), round: 2 });
    expect(onState).toHaveBeenLastCalledWith("recovering");
    state("connected");
    await advance(20000, controller);
    expect(onState).toHaveBeenLastCalledWith("connected");
    controller.stop();
});

it("rolls back an unanswered restart and stops after two attempts", async () => {
    const { controller, onFailure, state, pc } = fixture();
    await controller.start();
    await controller.receive(sdp("answer", "old"));
    state("failed");
    await advance(0, controller);
    await advance(10000, controller);
    expect(pc.setLocalDescription).toHaveBeenCalledWith({ type: "rollback" });
    expect(pc.createOffer).toHaveBeenCalledTimes(3);
    await advance(10000, controller);
    expect(onFailure).toHaveBeenCalledTimes(1);
});

it("buffers candidates for their SDP, drops stale candidates, and ignores colliding offers", async () => {
    const { controller, pc, state } = fixture();
    await controller.start();
    await controller.receive({ ...sdp("offer", "glare"), round: 1 });
    expect(pc.setRemoteDescription).not.toHaveBeenCalled();
    await controller.receive(sdp("answer", "old"));
    state("failed");
    await advance(0, controller);
    await controller.receive({ type: "candidate", candidate: candidate("old"), round: 1 });
    await controller.receive({ type: "candidate", candidate: candidate("old"), round: 2 });
    await controller.receive({ type: "candidate", candidate: candidate("new"), round: 2 });
    expect(pc.addIceCandidate).not.toHaveBeenCalled();
    await controller.receive({ ...sdp("answer", "new"), round: 2 });
    expect(pc.addIceCandidate.mock.calls).toEqual([[candidate("new")]]);
    controller.stop();
});

it("lets the callee request recovery and accept a later round if the first offer was lost", async () => {
    const { controller, pc, state, send } = fixture(false);
    await controller.receive(sdp("offer", "old"));
    state("failed");
    await advance(0, controller);
    expect(send).toHaveBeenLastCalledWith({ type: "restart-request", round: 1 });
    await controller.receive({ ...sdp("offer", "new"), round: 3 });
    await controller.receive({ ...sdp("offer", "new"), round: 3 });
    expect(pc.createOffer).not.toHaveBeenCalled();
    expect(pc.createAnswer).toHaveBeenCalledTimes(2);
    controller.stop();
});

it("ignores in-flight work when a call terminates during refresh", async () => {
    const { controller, pc, state, send, refreshIce, onFailure } = fixture();
    let resolve;
    refreshIce.mockImplementation(() => new Promise((done) => { resolve = done; }));
    await controller.start();
    await controller.receive(sdp("answer", "old"));
    state("failed");
    jest.advanceTimersByTime(0);
    await Promise.resolve();
    controller.stop();
    resolve({ iceServers: [] });
    await advance(30000, controller);
    expect(pc.setConfiguration).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledTimes(1);
    expect(onFailure).not.toHaveBeenCalled();
});

it("caps cached TURN credentials at the earliest expiry, including legacy credentials", () => {
    const now = 1800000000000;
    expect(iceConfigCacheExpiry({ turnCredentialsExpireAt: now + 60000 }, now)).toBe(now + 59000);
    expect(iceConfigCacheExpiry({ iceServers: [{ username: "1800000020:user" }] }, now)).toBe(now + 19000);
    expect(iceConfigCacheExpiry({ turnCredentialsExpireAt: now }, now)).toBeLessThan(now);
    expect(iceConfigCacheExpiry({ iceServers: [{ username: "static" }] }, now)).toBe(now + 300000);
    expect(iceConfigCacheExpiry({ serverTime: now + 60000, turnCredentialsExpireAt: now + 80000 }, now, now - 500))
        .toBe(now + 18500);
});
