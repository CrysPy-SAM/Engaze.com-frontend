import React from "react";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import io from "socket.io-client";
import { AuthContext } from "../contexts/AuthContext";
import RandomVideoPage from "./randomVideo";

jest.mock("socket.io-client", () => jest.fn());
jest.mock("../contexts/AuthContext", () => ({ AuthContext: require("react").createContext({}) }));
jest.mock("../components/Navbar", () => () => null);

it("ignores stale termination and releases media that resolves after disconnect", async () => {
    const handlers = new Map();
    const socket = {
        on: (event, handler) => handlers.set(event, handler),
        off: (event) => handlers.delete(event),
        emit: jest.fn(),
        disconnect: jest.fn(),
    };
    io.mockReturnValue(socket);
    const previousMedia = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
    let resolveMedia;
    const track = { stop: jest.fn() };
    Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: { getUserMedia: jest.fn(() => new Promise(resolve => { resolveMedia = resolve; })) },
    });

    try {
        render(<MemoryRouter>
            <AuthContext.Provider value={{ userData: { _id: "self" }, token: "fixture-token", isAuthenticated: true }}>
                <RandomVideoPage />
            </AuthContext.Provider>
        </MemoryRouter>);
        act(() => handlers.get("random:matched")({ callId: "current", partner: { name: "Fixture Peer" } }));
        act(() => handlers.get("random:call-ended")({ callId: "previous", reason: "partner_disconnected" }));
        expect(screen.queryByText("Call Ended")).not.toBeInTheDocument();

        let pending;
        act(() => { pending = handlers.get("random:both-consented")({ callId: "current" }); });
        expect(resolveMedia).toBeDefined();
        act(() => handlers.get("disconnect")("transport close"));
        expect(screen.getByRole("button", { name: "Start Matchmaking" })).toBeInTheDocument();
        await act(async () => { resolveMedia({ getTracks: () => [track] }); await pending; });
        expect(track.stop).toHaveBeenCalledTimes(1);
        expect(socket.emit).not.toHaveBeenCalledWith("random:media-ready", expect.anything());
    } finally {
        if (previousMedia) Object.defineProperty(navigator, "mediaDevices", previousMedia);
        else delete navigator.mediaDevices;
    }
});
