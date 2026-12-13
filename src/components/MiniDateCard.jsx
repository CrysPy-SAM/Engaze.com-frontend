import React, { useEffect, useRef, useState } from "react";
import {
    Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
    MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { useDirectCall } from "../contexts/DirectCallContext";

function defaultStart() {
    const start = new Date(Date.now() + 15 * 60_000);
    return new Date(start.getTime() - start.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export default function MiniDateCard({ conversationId, partner, userId, request, revision }) {
    const { callSession, joinMiniDate, leaveMiniDate, initiateDirectCall } = useDirectCall();
    const [date, setDate] = useState(undefined);
    const [serverOffset, setServerOffset] = useState(0);
    const [now, setNow] = useState(Date.now);
    const [waitingUntil, setWaitingUntil] = useState(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [loadError, setLoadError] = useState(false);
    const [refreshCount, setRefreshCount] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [replaceInviteId, setReplaceInviteId] = useState(null);
    const [startsAt, setStartsAt] = useState(defaultStart);
    const [callType, setCallType] = useState("video");
    const waitingInvite = useRef(null);
    const requestVersion = useRef(0);
    const lastReadVersion = useRef(0);
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            if (waitingInvite.current) leaveMiniDate(waitingInvite.current);
        };
    }, [leaveMiniDate]);

    function receiveDate(next) {
        setDate(next ?? null);
        const receivedAt = Date.now();
        setNow(receivedAt);
        if (next?.serverTime) setServerOffset(next.serverTime - receivedAt);
    }

    useEffect(() => {
        const version = ++requestVersion.current;
        let cancelled = false;
        request(conversationId).then(({ date: next }) => {
            if (cancelled || version !== requestVersion.current) return;
            lastReadVersion.current = version;
            receiveDate(next);
            setLoadError(false);
        }).catch((failure) => {
            if (cancelled || version !== requestVersion.current) return;
            if ([403, 404].includes(failure.response?.status)) {
                lastReadVersion.current = version;
                setDate(undefined);
                setLoadError(false);
            } else {
                setLoadError(true);
            }
        });
        return () => { cancelled = true; };
    }, [conversationId, request, revision, refreshCount]);

    const inviteId = date?.id;
    const inCall = Boolean(inviteId && callSession?.miniDateId === inviteId);
    const joinDeadline = Date.parse(date?.joinUntil);
    const live = ["pending", "accepted"].includes(date?.status) && now + serverOffset < joinDeadline;
    const accepted = date?.status === "accepted" && live;
    const waiting = Boolean(waitingUntil && waitingUntil > now && !inCall && accepted);
    const canJoin = accepted && now + serverOffset >= Date.parse(date.startsAt);

    useEffect(() => {
        if (!live && !waitingUntil) return undefined;
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, [live, waitingUntil]);

    useEffect(() => {
        if (!waitingUntil || waiting) return;
        if (waitingInvite.current && !inCall) leaveMiniDate(waitingInvite.current);
        waitingInvite.current = null;
        setWaitingUntil(null);
    }, [inCall, leaveMiniDate, waiting, waitingUntil]);

    async function perform(action) {
        if (pending) return;
        setPending(true);
        setError("");
        try {
            await action();
        } catch (failure) {
            if (mounted.current) setError(failure.response?.data?.message || failure.message);
        } finally {
            if (mounted.current) setPending(false);
        }
    }

    function update(method, payload) {
        return perform(async () => {
            const readAtStart = lastReadVersion.current;
            try {
                const { date: next } = await request(conversationId, method, payload);
                if (!mounted.current) return;
                requestVersion.current += 1;
                // A socket-triggered read may have received a newer reply during this write.
                if (lastReadVersion.current === readAtStart) receiveDate(next);
                setDialogOpen(false);
                setRefreshCount((count) => count + 1);
            } catch (failure) {
                const status = failure.response?.status;
                if (mounted.current && (!status || [403, 404, 409].includes(status) || status >= 500)) {
                    setRefreshCount((count) => count + 1);
                }
                throw failure;
            }
        });
    }

    function join() {
        return perform(async () => {
            waitingInvite.current = inviteId;
            try {
                const result = await joinMiniDate(inviteId);
                if (!mounted.current) {
                    leaveMiniDate(inviteId);
                    return;
                }
                if (result.waiting) {
                    setNow(Date.now());
                    setWaitingUntil(Date.now() + Math.max(0, result.expiresAt - result.serverTime));
                } else {
                    await initiateDirectCall(partner, conversationId, date.callType, inviteId);
                    waitingInvite.current = null;
                }
            } catch (failure) {
                leaveMiniDate(inviteId);
                waitingInvite.current = null;
                throw failure;
            }
        });
    }

    function openScheduler(existingInvite = null) {
        setStartsAt(defaultStart());
        setReplaceInviteId(existingInvite?.id ?? null);
        if (existingInvite) setCallType(existingInvite.callType);
        setError("");
        setDialogOpen(true);
    }

    if (date === undefined && !loadError) return null;
    const canRespond = live && date.status === "pending" && date.invitee === String(userId);
    const respond = (action) => update("PATCH", { inviteId, action });
    return (
        <Box sx={{ flexShrink: 0, px: { xs: 1.5, sm: 3 }, py: 0.75, borderBottom: 1, borderColor: "divider" }}>
            {loadError && (
                <Alert severity="warning" variant="outlined" action={
                    <Button size="small" color="inherit" onClick={() => setRefreshCount((count) => count + 1)}>Retry</Button>
                }>
                    Couldn’t load the latest date details.
                </Alert>
            )}
            {date !== undefined && (!live ? (
                <Button size="small" startIcon={<CalendarMonthIcon />} onClick={() => openScheduler()}>
                    Plan a 5-minute date
                </Button>
            ) : (
                <Stack spacing={0.75} sx={{ borderRadius: 2, p: 1.25, bgcolor: "action.hover" }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <CalendarMonthIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle2">5-minute {date.callType} date</Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                        {new Date(date.startsAt).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })}
                        {" · "}
                        {waiting ? "Waiting for your match to join" : accepted ? (canJoin ? "Ready to join" : "Confirmed") : canRespond ? "You’re invited" : "Awaiting a reply"}
                    </Typography>
                    <Stack direction="row" gap={0.75} flexWrap="wrap">
                        {canRespond && <Button size="small" variant="contained" disabled={pending} onClick={() => respond("accept")}>Accept</Button>}
                        {canRespond && <Button size="small" disabled={pending} onClick={() => respond("decline")}>Decline</Button>}
                        {canRespond && <Button size="small" disabled={pending} onClick={() => openScheduler(date)}>Suggest another time</Button>}
                        {canJoin && !waiting && <Button size="small" variant="contained" disabled={pending} onClick={join}>Join date</Button>}
                        {waiting && <Button size="small" onClick={() => {
                            leaveMiniDate(inviteId);
                            waitingInvite.current = null;
                            setWaitingUntil(null);
                        }}>Leave waiting room</Button>}
                        {!canRespond && !waiting && <Button size="small" disabled={pending} onClick={() => respond("cancel")}>Cancel date</Button>}
                    </Stack>
                </Stack>
            ))}
            {error && !dialogOpen && <Alert severity="error" variant="outlined" sx={{ mt: 0.5 }}>{error}</Alert>}
            <Dialog open={dialogOpen} onClose={() => !pending && setDialogOpen(false)} fullWidth maxWidth="xs">
                <Box component="form" onSubmit={(event) => {
                    event.preventDefault();
                    const start = new Date(startsAt);
                    if (!Number.isFinite(start.getTime())) {
                        setError("Choose a valid date and time.");
                        return;
                    }
                    update("POST", { startsAt: start.toISOString(), callType, ...(replaceInviteId ? { replaceInviteId } : {}) });
                }}>
                    <DialogTitle>{replaceInviteId ? "Suggest another time" : "Plan a 5-minute date"}</DialogTitle>
                    <DialogContent>
                        <Stack spacing={2} sx={{ pt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                Choose a time with {partner.name || "your match"}. The call starts after you both join.
                            </Typography>
                            <TextField select label="Call type" value={callType} onChange={(event) => setCallType(event.target.value)}>
                                <MenuItem value="video">Video</MenuItem>
                                <MenuItem value="audio">Audio</MenuItem>
                            </TextField>
                            <TextField required type="datetime-local" label="Your local time" InputLabelProps={{ shrink: true }}
                                value={startsAt} onChange={(event) => setStartsAt(event.target.value)} />
                            {error && <Alert severity="error">{error}</Alert>}
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button disabled={pending} onClick={() => setDialogOpen(false)}>Close</Button>
                        <Button type="submit" variant="contained" disabled={pending}>Send invite</Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </Box>
    );
}
