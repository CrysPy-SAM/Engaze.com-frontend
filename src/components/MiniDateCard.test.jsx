import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { DirectCallContext } from "../contexts/DirectCallContext";
import MiniDateCard from "./MiniDateCard";

const partner = { _id: "alice", name: "Alice" };

function invite(status, startsIn = 180_000) {
    const serverTime = Date.now();
    return {
        id: "invite-1", proposer: "alice", invitee: "brian", callType: "audio", status, serverTime,
        startsAt: new Date(serverTime + startsIn).toISOString(),
        joinUntil: new Date(serverTime + startsIn + 600_000).toISOString(),
    };
}

function renderCard(date, overrides = {}) {
    const request = jest.fn().mockResolvedValue({ date });
    const call = {
        joinMiniDate: jest.fn(),
        leaveMiniDate: jest.fn(),
        initiateDirectCall: jest.fn(),
        ...overrides,
    };
    const view = render(
        <DirectCallContext.Provider value={call}>
            <MiniDateCard conversationId="conversation" partner={partner} userId="brian" request={request} revision={0} />
        </DirectCallContext.Provider>,
    );
    return { ...view, request, call };
}

test("lets the recipient accept an audio date without starting a call before its scheduled time", async () => {
    const pending = invite("pending");
    const { request, call } = renderCard(pending);
    const accept = await screen.findByRole("button", { name: "Accept" });
    request.mockResolvedValueOnce({ date: { ...pending, status: "accepted" } });
    fireEvent.click(accept);
    await screen.findByText(/Confirmed/);
    expect(request).toHaveBeenLastCalledWith("conversation", "PATCH", { action: "accept", inviteId: pending.id });
    expect(screen.queryByRole("button", { name: "Join date" })).not.toBeInTheDocument();
    expect(call.initiateDirectCall).not.toHaveBeenCalled();
});

test("keeps the first participant waiting without starting media and releases the lobby on exit", async () => {
    const serverTime = Date.now();
    const accepted = invite("accepted", -1000);
    const { call, unmount } = renderCard(accepted, {
        joinMiniDate: jest.fn().mockResolvedValue({ waiting: true, serverTime, expiresAt: serverTime + 90_000 }),
    });
    fireEvent.click(await screen.findByRole("button", { name: "Join date" }));
    await screen.findByText(/Waiting for your match/);
    expect(call.initiateDirectCall).not.toHaveBeenCalled();
    unmount();
    expect(call.leaveMiniDate).toHaveBeenCalledWith(accepted.id);
});

test("starts the existing direct-call flow only after the server grants the second join", async () => {
    const accepted = invite("accepted", -1000);
    const { call } = renderCard(accepted, {
        joinMiniDate: jest.fn().mockResolvedValue({ waiting: false }),
    });
    fireEvent.click(await screen.findByRole("button", { name: "Join date" }));
    await waitFor(() => expect(call.initiateDirectCall)
        .toHaveBeenCalledWith(partner, "conversation", "audio", accepted.id));
});

test("opens a prefilled counterproposal for the current invite", async () => {
    const pending = invite("pending");
    const { request } = renderCard(pending);
    fireEvent.click(await screen.findByRole("button", { name: "Suggest another time" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Call type" })).toHaveTextContent("Audio");
    request.mockResolvedValueOnce({ date: { ...pending, id: "counter-1", proposer: "brian", invitee: "alice" } });
    fireEvent.submit(screen.getByRole("button", { name: "Send invite" }).closest("form"));
    await waitFor(() => expect(request).toHaveBeenLastCalledWith("conversation", "POST", {
        callType: "audio", replaceInviteId: pending.id, startsAt: expect.any(String),
    }));
    await screen.findByText(/Awaiting a reply/);
});
