import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

function renderCard(date, overrides = {}, request = jest.fn().mockResolvedValue({ date })) {
    const call = {
        joinMiniDate: jest.fn(),
        leaveMiniDate: jest.fn(),
        initiateDirectCall: jest.fn(),
        ...overrides,
    };
    const card = (revision) => (
        <DirectCallContext.Provider value={call}>
            <MiniDateCard conversationId="conversation" partner={partner} userId="brian" request={request} revision={revision} />
        </DirectCallContext.Provider>
    );
    const view = render(card(0));
    return { ...view, request, call, refreshFromSocket: () => view.rerender(card(1)) };
}

test("lets the recipient accept an audio date without starting a call before its scheduled time", async () => {
    const pending = invite("pending");
    const { request, call } = renderCard(pending);
    const accept = await screen.findByRole("button", { name: "Accept" });
    request.mockResolvedValue({ date: { ...pending, status: "accepted" } });
    fireEvent.click(accept);
    await screen.findByText(/Confirmed/);
    expect(request).toHaveBeenCalledWith("conversation", "PATCH", { action: "accept", inviteId: pending.id });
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
    request.mockResolvedValue({ date: { ...pending, id: "counter-1", proposer: "brian", invitee: "alice" } });
    fireEvent.submit(screen.getByRole("button", { name: "Send invite" }).closest("form"));
    await waitFor(() => expect(request).toHaveBeenCalledWith("conversation", "POST", {
        callType: "audio", replaceInviteId: pending.id, startsAt: expect.any(String),
    }));
    await screen.findByText(/Awaiting a reply/);
});

test("offers a retry after a failed first load and shows the invite when it succeeds", async () => {
    const pending = invite("pending");
    const request = jest.fn().mockRejectedValueOnce(new Error("Network error")).mockResolvedValue({ date: pending });
    renderCard(null, {}, request);
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn’t load/i);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByRole("button", { name: "Accept" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(request.mock.calls).toEqual([["conversation"], ["conversation"]]);
});

test("keeps the latest invite after a socket refresh overtakes the send response", async () => {
    const pending = { ...invite("pending"), proposer: "brian", invitee: "alice" };
    const accepted = { ...pending, status: "accepted" };
    const request = jest.fn().mockResolvedValueOnce({ date: null });
    const { refreshFromSocket } = renderCard(null, {}, request);
    let finishSend;
    request.mockImplementation((conversationId, method) => method === "POST"
        ? new Promise((resolve) => { finishSend = resolve; })
        : Promise.resolve({ date: accepted }));
    fireEvent.click(await screen.findByRole("button", { name: "Plan a 5-minute date" }));
    fireEvent.submit(screen.getByRole("button", { name: "Send invite" }).closest("form"));
    refreshFromSocket();
    await screen.findByText(/Confirmed/);
    request.mockRejectedValueOnce(new Error("Refresh unavailable"));
    await act(async () => finishSend({ date: pending }));
    expect(screen.getByText(/Confirmed/)).toBeInTheDocument();
    expect(screen.queryByText(/Awaiting a reply/)).not.toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn’t load/i);
});

test("refreshes the invite after the server rejects a stale response", async () => {
    const pending = invite("pending");
    const request = jest.fn().mockResolvedValueOnce({ date: pending })
        .mockRejectedValueOnce({ response: { status: 409, data: { message: "This invite has changed." } } })
        .mockResolvedValue({ date: { ...pending, status: "cancelled" } });
    renderCard(pending, {}, request);
    fireEvent.click(await screen.findByRole("button", { name: "Accept" }));
    await screen.findByRole("button", { name: "Plan a 5-minute date" });
    expect(screen.getByRole("alert")).toHaveTextContent("This invite has changed.");
    expect(screen.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
});
