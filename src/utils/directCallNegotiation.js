const INITIAL_TIMEOUT_MS = 15000;
const DISCONNECT_GRACE_MS = 3000;
const RESTART_TIMEOUT_MS = 10000;
const MAX_RESTARTS = 2;
const MAX_CANDIDATES_PER_ROUND = 64;

function iceFragments(description) {
    return new Set(Array.from(description?.sdp?.matchAll(/^a=ice-ufrag:(\S+)/gm) || [], (match) => match[1]));
}

function matchesDescription(candidate, description) {
    const fragment = candidate.usernameFragment || /\bufrag (\S+)/.exec(candidate.candidate)?.[1];
    const fragments = iceFragments(description);
    return !fragment || !fragments.size || fragments.has(fragment);
}

// One offerer per call avoids glare. Round IDs distinguish SDP and candidates
// when the signaling server completes asynchronous checks out of order.
export function createDirectCallNegotiation({ pc, caller, send, refreshIce, onState, onFailure }) {
    let active = true;
    let round = 0;
    let remoteRound = 0;
    let localRound = 0;
    let restarts = 0;
    let recovering = false;
    let deadline;
    let grace;
    let recoveryLimit;
    let chain = Promise.resolve();
    let localBuffer = null;
    const remoteCandidates = new Map();

    function stop() {
        active = false;
        clearTimeout(deadline);
        clearTimeout(grace);
        clearTimeout(recoveryLimit);
        pc.onicecandidate = null;
        pc.onconnectionstatechange = null;
        pc.oniceconnectionstatechange = null;
        remoteCandidates.clear();
        localBuffer = null;
    }

    function fail() {
        if (!active) return;
        stop();
        onFailure();
    }

    function enqueue(task) {
        chain = chain.then(() => active && task()).catch(fail);
        return chain;
    }

    function setDeadline(task, delay) {
        clearTimeout(deadline);
        const id = setTimeout(() => enqueue(() => deadline === id && task()), delay);
        deadline = id;
    }

    function sendCandidate(candidate) {
        if (localRound && matchesDescription(candidate, pc.localDescription)) {
            send({ type: "candidate", candidate: candidate.toJSON?.() || candidate, round: localRound });
        }
    }

    async function sendDescription(description) {
        localBuffer = [];
        await pc.setLocalDescription(description);
        if (!active) return;
        localRound = round;
        send({ type: description.type, sdp: pc.localDescription.sdp, round });
        const candidates = localBuffer;
        localBuffer = null;
        candidates.forEach(sendCandidate);
    }

    async function addCandidate(candidate) {
        if (!matchesDescription(candidate, pc.remoteDescription)) return;
        try {
            await pc.addIceCandidate(candidate);
        } catch (error) {
            if (active) console.warn("[DirectCall] ICE candidate rejected:", error.name);
        }
    }

    async function setRemote(signal) {
        await pc.setRemoteDescription({ type: signal.type, sdp: signal.sdp });
        if (!active) return;
        remoteRound = round;
        for (const candidate of remoteCandidates.get(round) || []) {
            if (!active) return;
            await addCandidate(candidate);
        }
        for (const id of remoteCandidates.keys()) {
            if (id <= round) remoteCandidates.delete(id);
        }
    }

    async function offer(restart) {
        if (restart && pc.signalingState === "have-local-offer") {
            await pc.setLocalDescription({ type: "rollback" });
        }
        if (!active) return;
        if (pc.signalingState !== "stable") return fail();
        round += 1;
        const description = await pc.createOffer(restart ? { iceRestart: true } : { offerToReceiveAudio: true, offerToReceiveVideo: true });
        if (active) await sendDescription(description);
    }

    async function updateIce() {
        const config = await refreshIce();
        if (active && config) pc.setConfiguration(config);
    }

    function beginRecovery() {
        if (!recovering) {
            recovering = true;
            recoveryLimit = setTimeout(fail, MAX_RESTARTS * RESTART_TIMEOUT_MS);
            onState("recovering");
        }
        setDeadline(recover, RESTART_TIMEOUT_MS);
    }

    function recover() {
        if (!active) return;
        clearTimeout(grace);
        grace = null;
        if (!round || restarts >= MAX_RESTARTS) return fail();
        restarts += 1;
        beginRecovery();
        if (!caller) {
            send({ type: "restart-request", round });
            return;
        }
        return updateIce().then(() => active && offer(true));
    }

    function observe() {
        if (!active) return;
        const state = pc.connectionState;
        const iceState = pc.iceConnectionState;
        if (state === "connected" && iceState !== "failed" && iceState !== "disconnected") {
            if (!round || remoteRound !== round || pc.signalingState !== "stable" || localBuffer) return;
            clearTimeout(deadline);
            deadline = null;
            clearTimeout(grace);
            grace = null;
            clearTimeout(recoveryLimit);
            recovering = false;
            onState("connected");
        } else if (state === "failed" || state === "disconnected" ||
            iceState === "failed" || iceState === "disconnected") {
            if (!round || recovering || grace != null) return;
            onState("recovering");
            const failed = state === "failed" || iceState === "failed";
            const id = setTimeout(() => enqueue(() => grace === id && recover()), failed ? 0 : DISCONNECT_GRACE_MS);
            grace = id;
        }
    }

    pc.onconnectionstatechange = observe;
    pc.oniceconnectionstatechange = observe;
    pc.onicecandidate = ({ candidate }) => {
        if (!active || !candidate) return;
        if (localBuffer) {
            if (localBuffer.length < MAX_CANDIDATES_PER_ROUND) localBuffer.push(candidate);
        } else sendCandidate(candidate);
    };
    deadline = setTimeout(fail, INITIAL_TIMEOUT_MS);

    return {
        stop,
        start: () => enqueue(async () => {
            if (caller && !round) await offer(false);
        }),
        receive: (signal) => enqueue(async () => {
            // Legacy payloads are accepted for the initial round only.
            const id = signal?.round ?? 1;
            if (!Number.isSafeInteger(id) || id < 1 || id < round || id > 1 + MAX_RESTARTS) return;
            if (signal?.type === "restart-request") {
                if (caller && id === round && !recovering) await recover();
            } else if (signal?.type === "offer") {
                if (caller || id <= round || pc.signalingState !== "stable") return;
                const restart = id > 1;
                round = id;
                if (restart) {
                    beginRecovery();
                    await updateIce();
                }
                if (!active) return;
                await setRemote(signal);
                if (!active) return;
                const answer = await pc.createAnswer();
                if (active) await sendDescription(answer);
                observe();
            } else if (signal?.type === "answer") {
                if (!caller || id !== round || pc.signalingState !== "have-local-offer") return;
                await setRemote(signal);
                observe();
            } else if (signal?.type === "candidate" && signal.candidate) {
                if (id === round && remoteRound === round) {
                    await addCandidate(signal.candidate);
                    return;
                }
                const candidates = remoteCandidates.get(id) || [];
                if (candidates.length < MAX_CANDIDATES_PER_ROUND) candidates.push(signal.candidate);
                remoteCandidates.set(id, candidates);
            }
        }),
    };
}
