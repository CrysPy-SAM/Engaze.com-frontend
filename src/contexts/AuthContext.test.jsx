import axios from "axios";
import React from "react";
import { act, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthContext, AuthProvider } from "./AuthContext";

jest.mock("axios", () => {
    const client = {
        get: jest.fn(),
        post: jest.fn(),
        delete: jest.fn(),
        interceptors: {
            request: { use: jest.fn() },
            response: { use: jest.fn(), eject: jest.fn() },
        },
    };
    return { create: () => client };
});
const mockClient = axios.create();
const [assignRequest] = mockClient.interceptors.request.use.mock.calls[0];

let current;
function Probe() {
    current = React.useContext(AuthContext);
    return null;
}

beforeEach(() => {
    localStorage.clear();
    mockClient.get.mockReset();
    mockClient.post.mockReset();
    mockClient.delete.mockReset();
});

afterEach(() => {
    localStorage.clear();
    delete window.EngazeNativeNotifications;
});

it("ignores a previous account's bootstrap response and unauthorized error", async () => {
    localStorage.setItem("token", "old-session");
    let resolveProfile;
    mockClient.get.mockReturnValueOnce(new Promise(resolve => { resolveProfile = resolve; }));
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    const [, rejectResponse] = mockClient.interceptors.response.use.mock.calls.at(-1);
    localStorage.setItem("token", "new-session");
    const previousError = { config: { engazeRequestToken: "old-session" }, response: { status: 401 } };
    await expect(rejectResponse(previousError)).rejects.toBe(previousError);
    await act(async () => resolveProfile({ data: { profile: { name: "Previous account" } } }));
    expect(localStorage.getItem("token")).toBe("new-session");
    expect(current.userData).toBeNull();
    expect(mockClient.get).toHaveBeenCalledTimes(1);
});

it("clears private badges and sends the old bearer and push token for logout", async () => {
    localStorage.setItem("token", "logout-session");
    mockClient.get.mockImplementation((route) => Promise.resolve({
        data: route === "/users/profile/me" ? { profile: { name: "Fixture" } } : { unreadCount: 3, count: 2 },
    }));
    mockClient.post.mockResolvedValue({});
    window.EngazeNativeNotifications = { getFcmToken: () => "device-fixture" };
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    await waitFor(() => expect(current.unreadChatCount).toBe(3));
    act(() => current.handleLogout());
    expect(mockClient.post).toHaveBeenCalledWith("/users/logout", { deviceToken: "device-fixture" }, {
        headers: { Authorization: "Bearer logout-session" },
        timeout: 5000,
    });
    expect(localStorage.getItem("token")).toBeNull();
    expect(current.userData).toBeNull();
    expect(current.unreadChatCount).toBe(0);
    expect(current.unreadNotificationCount).toBe(0);
});

it("rejects previous-generation responses even when sign-in reuses the identical JWT", async () => {
    localStorage.setItem("token", "same-token");
    mockClient.get.mockImplementation((route) => Promise.resolve({
        data: route === "/users/profile/me" ? { profile: { name: "Previous" } } : {},
    }));
    mockClient.post.mockResolvedValue({ status: 200, data: { token: "same-token", user: { name: "Current" } } });
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    await waitFor(() => expect(current.userData?.name).toBe("Previous"));
    const [acceptResponse, rejectResponse] = mockClient.interceptors.response.use.mock.calls.at(-1);
    const oldConfig = assignRequest({ headers: {} });

    await act(async () => current.handleLogin("fixture", "fixture-password"));
    expect(localStorage.getItem("token")).toBe("same-token");
    expect(() => acceptResponse({ config: oldConfig })).toThrow(/Session changed/);
    const lateError = { config: oldConfig, response: { status: 401 } };
    await expect(rejectResponse(lateError)).rejects.toBe(lateError);
    expect(current.userData.name).toBe("Current");
    expect(acceptResponse({ config: assignRequest({ headers: {} }) })).toBeDefined();
});

it("retries an offline logout and warns when remote sign-out is unconfirmed", async () => {
    localStorage.setItem("token", "offline-session");
    mockClient.get.mockResolvedValue({ data: { profile: { name: "Fixture" } } });
    mockClient.post.mockRejectedValue(new Error("Offline"));
    const view = render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    await waitFor(() => expect(current.userData).toBeTruthy());
    act(() => current.handleLogout());
    expect(localStorage.getItem("token")).toBeNull();
    await view.findByText(/Server sign-out could not be confirmed/, {}, { timeout: 3500 });
    expect(mockClient.post.mock.calls.filter(([url]) => url === "/users/logout")).toHaveLength(3);
});

it("combines cursor pages before updating the inbox badge", async () => {
    mockClient.get.mockResolvedValueOnce({ data: {
        conversations: [{ _id: "first", unreadCount: 1 }], next: { beforeId: "first", beforeAt: "2026-01-01" },
    } }).mockResolvedValueOnce({ data: { conversations: [{ _id: "next", unreadCount: 2 }] } });
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>);
    await act(async () => {
        expect((await current.getConversations()).conversations).toHaveLength(2);
    });
    expect(current.unreadChatCount).toBe(3);
});
