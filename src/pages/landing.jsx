import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { AuthContext } from "../contexts/AuthContext";
import NativeMobileWelcome from "../components/NativeMobileWelcome";
import "../App.css";
import {
    Box,
    Button,
    Container,
    Grid,
    Paper,
    Stack,
    Typography,
    IconButton,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Drawer,
    List,
    ListItem,
    ListItemButton,
} from "@mui/material";
import EngazeLogo from "../components/EngazeLogo";

// Icons
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import LocalCafeRoundedIcon from "@mui/icons-material/LocalCafeRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import VerifiedUserRoundedIcon from "@mui/icons-material/VerifiedUserRounded";
import InstagramIcon from "@mui/icons-material/Instagram";
import AndroidRoundedIcon from "@mui/icons-material/AndroidRounded";

const BurstLines = ({ sx = {}, rotation = 0, color = "#0A6CFF" }) => (
    <Box
        component="svg"
        viewBox="0 0 44 44"
        sx={{
            width: 36,
            height: 36,
            transform: `rotate(${rotation}deg)`,
            pointerEvents: "none",
            userSelect: "none",
            ...sx,
        }}
    >
        <path d="M8 8L16 16M22 4V14M36 8L28 16" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </Box>
);

const HeartDoodle = ({ sx = {}, rotation = 0, color = "#F06C9B" }) => (
    <Box
        component="svg"
        viewBox="0 0 48 48"
        sx={{
            width: 38,
            height: 38,
            transform: `rotate(${rotation}deg)`,
            pointerEvents: "none",
            userSelect: "none",
            ...sx,
        }}
    >
        <path
            d="M24 37.5C24 37.5 10 27.5 10 18.5C10 13.5 14 9.5 19 9.5C22 9.5 24 11.5 24 11.5C24 11.5 26 9.5 29 9.5C34 9.5 38 13.5 38 18.5C38 27.5 24 37.5 24 37.5Z"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
        />
    </Box>
);

const SquiggleDoodle = ({ sx = {}, color = "#8FA8FF" }) => (
    <Box
        component="svg"
        viewBox="0 0 64 110"
        sx={{
            width: 40,
            height: 70,
            pointerEvents: "none",
            userSelect: "none",
            ...sx,
        }}
    >
        <path
            d="M18 10C34 25 36 38 22 52C8 66 12 82 28 92C36 97 42 102 38 106"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="4 7"
            fill="none"
        />
    </Box>
);


// ============================================================
// 3D LIQUID PEACH ORGANIC WAVES & SPECULAR HIGHLIGHTS
// ============================================================
const LiquidWaveTopLeft = () => (
    <Box
        component="svg"
        viewBox="0 0 620 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="engaze-liquid-1"
        sx={{
            position: "absolute",
            top: -50,
            left: -70,
            width: { xs: 320, sm: 460, md: 560, lg: 640 },
            height: { xs: 260, sm: 380, md: 460, lg: 520 },
            pointerEvents: "none",
            zIndex: 1,
            filter: "drop-shadow(0 20px 42px rgba(255, 175, 155, 0.32))",
            opacity: 0.95,
        }}
    >
        <defs>
            <linearGradient id="peachGradTL1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE8DE" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#FFC8B5" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#FFB39E" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="peachGradTL2" x1="15%" y1="10%" x2="85%" y2="85%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
                <stop offset="45%" stopColor="#FFD5C6" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FFAA94" stopOpacity="0.2" />
            </linearGradient>
            <filter id="liquidGlowTL" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
        </defs>
        <path
            d="M-50 -30 Q 120 40 220 180 T 420 280 C 490 350 480 430 380 470 C 260 520 80 440 -30 400 Z"
            fill="url(#peachGradTL1)"
        />
        <path
            d="M-40 -20 Q 90 60 170 170 T 320 260 C 370 310 330 370 240 370 C 140 370 40 320 -40 280 Z"
            fill="url(#peachGradTL2)"
        />
        <path
            d="M-20 10 Q 70 80 130 160 T 240 230"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeOpacity="0.65"
            filter="url(#liquidGlowTL)"
        />
    </Box>
);

const LiquidWaveTopRight = () => (
    <Box
        component="svg"
        viewBox="0 0 650 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="engaze-liquid-2"
        sx={{
            position: "absolute",
            top: -60,
            right: -80,
            width: { xs: 320, sm: 460, md: 580, lg: 660 },
            height: { xs: 260, sm: 380, md: 470, lg: 530 },
            pointerEvents: "none",
            zIndex: 1,
            filter: "drop-shadow(0 22px 45px rgba(255, 160, 140, 0.32))",
            opacity: 0.92,
        }}
    >
        <defs>
            <linearGradient id="peachGradTR1" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFEAE3" stopOpacity="0.96" />
                <stop offset="40%" stopColor="#FFC8B4" stopOpacity="0.88" />
                <stop offset="85%" stopColor="#FFAE97" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFE0D6" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="peachGradTR2" x1="85%" y1="10%" x2="20%" y2="85%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                <stop offset="55%" stopColor="#FFD8CB" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#FFB8A5" stopOpacity="0.15" />
            </linearGradient>
            <filter id="liquidGlowTR" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
        </defs>
        <path
            d="M700 -40 Q 520 60 410 190 T 210 300 C 130 370 160 450 260 480 C 390 520 560 420 690 370 Z"
            fill="url(#peachGradTR1)"
        />
        <path
            d="M680 -20 Q 540 80 450 180 T 290 270 C 230 320 280 370 370 365 C 470 360 590 310 680 260 Z"
            fill="url(#peachGradTR2)"
        />
        <path
            d="M660 10 Q 550 90 480 165 T 350 240"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeOpacity="0.6"
            filter="url(#liquidGlowTR)"
        />
    </Box>
);

const LiquidWaveBottomLeft = () => (
    <Box
        component="svg"
        viewBox="0 0 650 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="engaze-liquid-2"
        sx={{
            position: "absolute",
            bottom: -70,
            left: -90,
            width: { xs: 330, sm: 480, md: 600, lg: 680 },
            height: { xs: 260, sm: 380, md: 470, lg: 520 },
            pointerEvents: "none",
            zIndex: 1,
            filter: "drop-shadow(0 -16px 38px rgba(255, 170, 150, 0.28))",
            opacity: 0.9,
        }}
    >
        <defs>
            <linearGradient id="peachGradBL1" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFD4C2" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#FFBEA8" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFF0E8" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="peachGradBL2" x1="10%" y1="90%" x2="80%" y2="20%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#FFD7C9" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#FFAE98" stopOpacity="0.12" />
            </linearGradient>
        </defs>
        <path
            d="M-60 550 C 60 520 180 470 260 380 C 350 280 340 180 260 130 C 170 80 50 140 -50 220 Z"
            fill="url(#peachGradBL1)"
        />
        <path
            d="M-40 500 C 60 470 160 410 220 340 C 280 260 270 190 200 160 C 130 130 40 180 -40 240 Z"
            fill="url(#peachGradBL2)"
        />
        <path
            d="M-20 440 C 60 410 140 360 190 300"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.55"
        />
    </Box>
);

const LiquidWaveBottomRight = () => (
    <Box
        component="svg"
        viewBox="0 0 650 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="engaze-liquid-1"
        sx={{
            position: "absolute",
            bottom: -70,
            right: -90,
            width: { xs: 330, sm: 480, md: 600, lg: 680 },
            height: { xs: 260, sm: 380, md: 470, lg: 520 },
            pointerEvents: "none",
            zIndex: 1,
            filter: "drop-shadow(0 -18px 40px rgba(255, 165, 145, 0.3))",
            opacity: 0.92,
        }}
    >
        <defs>
            <linearGradient id="peachGradBR1" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#FFD1BF" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#FFBAA2" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#FFF2EB" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="peachGradBR2" x1="90%" y1="90%" x2="20%" y2="10%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
                <stop offset="50%" stopColor="#FFD5C6" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#FFAA92" stopOpacity="0.12" />
            </linearGradient>
        </defs>
        <path
            d="M710 550 C 590 520 470 470 390 380 C 300 280 310 180 390 130 C 480 80 600 140 700 220 Z"
            fill="url(#peachGradBR1)"
        />
        <path
            d="M690 500 C 590 470 490 410 430 340 C 370 260 380 190 450 160 C 520 130 610 180 690 240 Z"
            fill="url(#peachGradBR2)"
        />
        <path
            d="M670 440 C 590 410 510 360 460 300"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.55"
        />
    </Box>
);

// 3D Translucent Glossy Liquid Pearl Droplet
const LiquidPearlDrop = ({ sx = {}, size = 26 }) => (
    <Box
        sx={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: "50%",
            background: "radial-gradient(circle at 32% 30%, #FFFFFF 0%, #FFE2D6 40%, #FFB6A0 80%, #FF9E85 100%)",
            boxShadow: "0 8px 20px rgba(235, 130, 110, 0.35), inset 0 2px 5px rgba(255, 255, 255, 0.85), inset -1px -2px 4px rgba(220, 100, 80, 0.25)",
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 1,
            ...sx,
        }}
    />
);

// ============================================================
// Modern Mobile Overlapping Fan-Shaped Feature Carousel
// 3000ms Automatic Rotation, Touch Drag/Swipe, Pause on Interaction,
// Reduced-Motion Support & Pagination Controls
// ============================================================
function MobileFanFeatureCarousel() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isInteracting, setIsInteracting] = useState(false);
    const touchStartX = React.useRef(0);
    const touchStartY = React.useRef(0);
    const resumeTimeoutRef = React.useRef(null);

    const featureItems = [
        {
            num: "01",
            bg: "#24C5F7",
            textColor: "#0D0E15",
            icon: <VideocamRoundedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />,
            title: "Live 1-on-1 Video Dates",
            desc: "Instant WebRTC video calls right in your browser. Test real-world vibes and authentic chemistry before ever giving out your phone number or socials.",
            badge: "Peer-to-Peer Encrypted",
            badgeBg: "#FFFFFF",
            badgeColor: "#0D0E15",
        },
        {
            num: "02",
            bg: "#FFD233",
            textColor: "#0D0E15",
            icon: <FavoriteRoundedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />,
            title: "Mutual Match Shield",
            desc: "Zero unsolicited cold messages, zero spam. Conversations and video calls only unlock when both singles mutually like each other. Total control over your inbox.",
            badge: "100% Consent-Driven",
            badgeBg: "#FFFFFF",
            badgeColor: "#0D0E15",
        },
        {
            num: "03",
            bg: "#FF7A29",
            textColor: "#FFFFFF",
            icon: <ChatBubbleRoundedIcon sx={{ fontSize: 22, color: "#FF7A29" }} />,
            title: "High-Speed Live Chat",
            desc: "High-speed WebSocket messaging with instant typing indicators, read receipts, and photo previews. Say goodbye to laggy messaging that feels like sending emails.",
            badge: "Live WebSockets",
            badgeBg: "#0D0E15",
            badgeColor: "#FFFFFF",
        },
        {
            num: "04",
            bg: "#FFFFFF",
            textColor: "#0D0E15",
            icon: <StarRoundedIcon sx={{ fontSize: 24, color: "#FFD233" }} />,
            title: "Rich Portrait Discovery",
            desc: "Edge-to-edge candidate cards with verified bio highlights, interests, and smart age/gender filters. Swipe with full context instead of tiny cropped thumbnails.",
            badge: "Full-Screen Cards",
            badgeBg: "#FCEEF2",
            badgeColor: "#FD2E7A",
        },
        {
            num: "05",
            bg: "#FD2E7A",
            textColor: "#FFFFFF",
            icon: <ShieldOutlinedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />,
            title: "18+ Adult Safety & Active Moderation",
            desc: "Strict age verification, automated GPS metadata stripping, one-tap instant reporting, and real-time moderation for bad actors.",
            badge: "Safe & Moderated",
            badgeBg: "#0D0E15",
            badgeColor: "#FFFFFF",
        },
    ];

    const totalCards = featureItems.length;

    const nextSlide = React.useCallback(() => {
        setActiveIndex((prev) => (prev + 1) % totalCards);
    }, [totalCards]);

    const prevSlide = React.useCallback(() => {
        setActiveIndex((prev) => (prev - 1 + totalCards) % totalCards);
    }, [totalCards]);

    const goToSlide = React.useCallback((idx) => {
        setActiveIndex(idx);
    }, []);

    // 3000ms Automatic Rotation Loop
    React.useEffect(() => {
        if (isInteracting) return;
        const interval = setInterval(() => {
            nextSlide();
        }, 3000);

        return () => clearInterval(interval);
    }, [isInteracting, nextSlide]);

    // Cleanup timer on unmount
    React.useEffect(() => {
        return () => {
            if (resumeTimeoutRef.current) {
                clearTimeout(resumeTimeoutRef.current);
            }
        };
    }, []);

    // Touch Swipe Handlers with Pause & Resume
    const handleTouchStart = (e) => {
        setIsInteracting(true);
        if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const diffX = touchStartX.current - endX;
        const diffY = touchStartY.current - endY;

        // Register horizontal swipe if larger than vertical threshold
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 35) {
            if (diffX > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }

        // Resume automatic rotation after 3.5s
        resumeTimeoutRef.current = setTimeout(() => {
            setIsInteracting(false);
        }, 3500);
    };

    const handleMouseEnter = () => {
        setIsInteracting(true);
        if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    };

    const handleMouseLeave = () => {
        resumeTimeoutRef.current = setTimeout(() => {
            setIsInteracting(false);
        }, 2000);
    };

    const handleDotClick = (idx) => {
        setIsInteracting(true);
        if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
        goToSlide(idx);
        resumeTimeoutRef.current = setTimeout(() => {
            setIsInteracting(false);
        }, 3500);
    };

    const handleCardClick = (diff, cardIdx) => {
        if (diff !== 0) {
            setIsInteracting(true);
            if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
            goToSlide(cardIdx);
            resumeTimeoutRef.current = setTimeout(() => {
                setIsInteracting(false);
            }, 3500);
        }
    };

    // Calculate circular relative offset (-2, -1, 0, 1, 2)
    const getDiff = (idx) => {
        let diff = (idx - activeIndex + totalCards) % totalCards;
        if (diff > 2) diff -= totalCards;
        return diff;
    };

    // Visual styles for fan stack positions
    const getCardStyle = (diff) => {
        switch (diff) {
            case 0:
                return {
                    transform: "translate(-50%, -50%) scale(1) rotate(0deg)",
                    zIndex: 10,
                    opacity: 1,
                    boxShadow: "6px 6px 0px #0D0E15",
                    filter: "none",
                    cursor: "default",
                };
            case 1:
                return {
                    transform: "translate(calc(-50% + 32px), calc(-50% + 6px)) scale(0.93) rotate(5deg)",
                    zIndex: 8,
                    opacity: 0.9,
                    boxShadow: "4px 4px 0px #0D0E15",
                    filter: "brightness(0.98)",
                    cursor: "pointer",
                };
            case -1:
                return {
                    transform: "translate(calc(-50% - 32px), calc(-50% + 6px)) scale(0.93) rotate(-5deg)",
                    zIndex: 8,
                    opacity: 0.9,
                    boxShadow: "4px 4px 0px #0D0E15",
                    filter: "brightness(0.98)",
                    cursor: "pointer",
                };
            case 2:
                return {
                    transform: "translate(calc(-50% + 62px), calc(-50% + 14px)) scale(0.86) rotate(10deg)",
                    zIndex: 5,
                    opacity: 0.72,
                    boxShadow: "3px 3px 0px #0D0E15",
                    filter: "brightness(0.94)",
                    cursor: "pointer",
                };
            case -2:
                return {
                    transform: "translate(calc(-50% - 62px), calc(-50% + 14px)) scale(0.86) rotate(-10deg)",
                    zIndex: 5,
                    opacity: 0.72,
                    boxShadow: "3px 3px 0px #0D0E15",
                    filter: "brightness(0.94)",
                    cursor: "pointer",
                };
            default:
                return {
                    transform: "translate(-50%, -50%) scale(0.8) rotate(0deg)",
                    zIndex: 1,
                    opacity: 0,
                    cursor: "default",
                };
        }
    };

    return (
        <Box
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            sx={{
                width: "100%",
                maxWidth: 420,
                mx: "auto",
                position: "relative",
                userSelect: "none",
            }}
        >
            {/* The Fan-Shaped Stack Stage */}
            <Box
                sx={{
                    position: "relative",
                    width: "100%",
                    height: { xs: 345, sm: 355 },
                    overflow: "visible",
                }}
            >
                {featureItems.map((item, idx) => {
                    const diff = getDiff(idx);
                    const style = getCardStyle(diff);
                    const isActive = diff === 0;

                    return (
                        <Paper
                            key={idx}
                            elevation={0}
                            onClick={() => handleCardClick(diff, idx)}
                            className="neo-card"
                            sx={{
                                position: "absolute",
                                left: "50%",
                                top: "50%",
                                width: { xs: "275px", sm: "305px" },
                                height: { xs: "315px", sm: "325px" },
                                backgroundColor: item.bg,
                                color: item.textColor,
                                p: { xs: 2.6, sm: 3 },
                                borderRadius: "24px",
                                border: "2.5px solid #0D0E15",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                boxSizing: "border-box",
                                transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.5s ease, z-index 0.5s ease, box-shadow 0.5s ease",
                                "@media (prefers-reduced-motion: reduce)": {
                                    transition: "opacity 0.2s ease",
                                    transform: isActive ? "translate(-50%, -50%)" : "translate(-50%, -50%) scale(0.9)",
                                },
                                ...style,
                            }}
                        >
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                    <Typography sx={{ fontWeight: 900, fontSize: "1.35rem", opacity: 0.7 }}>
                                        {item.num}
                                    </Typography>
                                    <Box
                                        sx={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: "50%",
                                            backgroundColor: item.num === "04" ? "#FD2E7A" : "#FFFFFF",
                                            border: "2px solid #0D0E15",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "2px 2px 0px #0D0E15",
                                        }}
                                    >
                                        {item.icon}
                                    </Box>
                                </Box>
                                <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.25rem", lineHeight: 1.25, mb: 1.2 }}>
                                    {item.title}
                                </Typography>
                                <Typography
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: "0.86rem",
                                        lineHeight: 1.5,
                                        color: item.textColor === "#FFFFFF" ? "rgba(255,255,255,0.95)" : "#142B45",
                                    }}
                                >
                                    {item.desc}
                                </Typography>
                            </Box>
                            <Box sx={{ pt: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <Box
                                    className="sticker-tag"
                                    sx={{
                                        backgroundColor: item.badgeBg,
                                        color: item.badgeColor,
                                        fontSize: "0.78rem",
                                        py: 0.45,
                                        px: 1.4,
                                        border: "1.5px solid #0D0E15",
                                    }}
                                >
                                    {item.badge}
                                </Box>
                                <Typography sx={{ fontSize: "0.75rem", fontWeight: 800, opacity: 0.65 }}>
                                    {idx + 1} / {totalCards}
                                </Typography>
                            </Box>
                        </Paper>
                    );
                })}
            </Box>

            {/* Pagination Indicators (5 dots) */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1.2,
                    mt: 2.5,
                }}
            >
                {featureItems.map((item, dotIdx) => {
                    const isActive = dotIdx === activeIndex;
                    return (
                        <Box
                            key={dotIdx}
                            onClick={() => handleDotClick(dotIdx)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Go to feature ${dotIdx + 1}: ${item.title}`}
                            sx={{
                                height: 8,
                                width: isActive ? 30 : 8,
                                borderRadius: "9999px",
                                backgroundColor: isActive ? "#2589D8" : "rgba(20, 43, 69, 0.2)",
                                transition: "all 0.35s cubic-bezier(0.25, 1, 0.5, 1)",
                                cursor: "pointer",
                                "&:hover": {
                                    backgroundColor: isActive ? "#2589D8" : "rgba(20, 43, 69, 0.4)",
                                },
                            }}
                        />
                    );
                })}
            </Box>
        </Box>
    );
}

// Senior-Developer Segmented Control Switcher for The Difference Section
function MobileDifferenceSwitch() {
    const [selectedTab, setSelectedTab] = useState("engaze");

    return (
        <Box sx={{ width: "100%", maxWidth: 420, mx: "auto" }}>
            <Box
                sx={{
                    display: "flex",
                    p: 0.6,
                    backgroundColor: "rgba(10, 26, 74, 0.06)",
                    borderRadius: "9999px",
                    border: "1.5px solid rgba(10, 26, 74, 0.12)",
                    mb: 2.5,
                }}
            >
                <Button
                    onClick={() => setSelectedTab("traditional")}
                    sx={{
                        flex: 1,
                        py: 0.85,
                        borderRadius: "9999px",
                        fontWeight: 800,
                        fontSize: "0.80rem",
                        textTransform: "none",
                        color: selectedTab === "traditional" ? "#0A1A4A" : "#62748A",
                        backgroundColor: selectedTab === "traditional" ? "#FFFFFF" : "transparent",
                        boxShadow: selectedTab === "traditional" ? "0 4px 12px rgba(10, 26, 74, 0.1)" : "none",
                        transition: "all 0.2s ease",
                    }}
                >
                    Traditional Apps
                </Button>
                <Button
                    onClick={() => setSelectedTab("engaze")}
                    sx={{
                        flex: 1,
                        py: 0.85,
                        borderRadius: "9999px",
                        fontWeight: 800,
                        fontSize: "0.80rem",
                        textTransform: "none",
                        color: selectedTab === "engaze" ? "#FFFFFF" : "#62748A",
                        backgroundColor: selectedTab === "engaze" ? "#0A6CFF" : "transparent",
                        boxShadow: selectedTab === "engaze" ? "0 4px 14px rgba(10, 108, 255, 0.3)" : "none",
                        transition: "all 0.2s ease",
                    }}
                >
                    The Engaze Way ✨
                </Button>
            </Box>

            {selectedTab === "traditional" ? (
                <Paper
                    elevation={0}
                    className="neo-card"
                    sx={{
                        border: "2.5px solid #0D0E15",
                        borderRadius: "24px",
                        p: 2.8,
                        backgroundColor: "#F3F4F6",
                        color: "#0D0E15",
                        boxShadow: "3px 3px 0px #D1D5DB",
                    }}
                >
                    <Typography variant="h5" sx={{ fontWeight: 900, fontSize: "1.2rem", mb: 2, opacity: 0.85 }}>
                        Traditional Dating Apps
                    </Typography>
                    <Stack spacing={1.6}>
                        {[
                            "Endless superficial swiping that leads nowhere",
                            "Awkward text chats that drag on for weeks",
                            "Catfishing & profiles from 5 years ago",
                            "Unwanted cold DMs and spam requests",
                            "Giving out your phone number on day one",
                        ].map((point, i) => (
                            <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 1.2 }}>
                                <CancelRoundedIcon sx={{ color: "#EF4444", fontSize: 18, mt: 0.2 }} />
                                <Typography sx={{ fontWeight: 600, color: "#4B4E63", fontSize: "0.85rem" }}>
                                    {point}
                                </Typography>
                            </Box>
                        ))}
                    </Stack>
                </Paper>
            ) : (
                <Paper
                    elevation={0}
                    className="neo-card"
                    sx={{
                        border: "3px solid #0D0E15 !important",
                        borderRadius: "24px",
                        p: 2.8,
                        backgroundColor: "#FFFFFF",
                        color: "#0D0E15",
                        boxShadow: "4px 4px 0px #0D0E15 !important",
                    }}
                >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                        <Typography variant="h5" sx={{ fontWeight: 900, fontSize: "1.2rem", color: "#FD2E7A" }}>
                            The Engaze Way
                        </Typography>
                        <Box className="sticker-tag" sx={{ backgroundColor: "#FFD233", fontSize: "0.74rem", py: 0.3, px: 1.2 }}>
                            Next-Gen
                        </Box>
                    </Box>
                    <Stack spacing={1.6}>
                        {[
                            "Immediate 1-on-1 video dates right in your browser",
                            "Mutual likes only — zero unsolicited messages",
                            "Encrypted peer-to-peer WebRTC video",
                            "Test the real vibe before exchanging numbers",
                            "Strict 18+ adult community with active moderation",
                        ].map((point, i) => (
                            <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 1.2 }}>
                                <CheckCircleRoundedIcon sx={{ color: "#10B981", fontSize: 18, mt: 0.2 }} />
                                <Typography sx={{ fontWeight: 700, color: "#0D0E15", fontSize: "0.85rem" }}>
                                    {point}
                                </Typography>
                            </Box>
                        ))}
                    </Stack>
                </Paper>
            )}
        </Box>
    );
}

export default function LandingPage() {
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useContext(AuthContext);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // If user is already authenticated, take them straight to discovery
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            navigate("/discovery", { replace: true });
        }
    }, [authLoading, isAuthenticated, navigate]);

    // Inside native mobile app (Capacitor APK), present true native mobile onboarding
    if (Capacitor.isNativePlatform()) {
        return <NativeMobileWelcome />;
    }

    const scrollToSection = (id) => {
        setMobileMenuOpen(false);
        const elem = document.getElementById(id);
        if (elem) {
            elem.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <Box sx={{ minHeight: "var(--screen-height)", backgroundColor: "#FFFDF9", color: "#0D0E15", overflowX: "clip" }}>
            {/* ============================================================
                1. FLOATING PILL NAVIGATION BAR
                Clean, rounded pill with 2.5px dark border & pop shadow.
                ============================================================ */}
            <Box
                component="header"
                sx={{
                    position: "sticky",
                    top: { xs: "calc(var(--safe-top, 0px) + 8px)", md: 16 },
                    zIndex: 1100,
                    pl: { xs: "max(12px, var(--safe-left))", sm: 3, md: 4 },
                    pr: { xs: "max(12px, var(--safe-right))", sm: 3, md: 4 },
                    display: "flex",
                    justifyContent: "center",
                    pointerEvents: "none",
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        pointerEvents: "auto",
                        width: "100%",
                        maxWidth: 1040,
                        backgroundColor: "#FFFFFF",
                        border: "1.5px solid rgba(20, 43, 69, 0.08)",
                        borderRadius: "9999px",
                        boxShadow: "0 8px 24px rgba(37, 137, 216, 0.10)",
                        px: { xs: 1.5, sm: 3, md: 3.5 },
                        py: { xs: 0.5, md: 1.0 },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    {/* Official Brand Logo */}
                    <Box
                        component={Link}
                        to="/"
                        aria-label="Engaze Dating Platform Homepage"
                        sx={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}
                    >
                        <EngazeLogo size={30} fontSize="1.3rem" textColor="#142B45" />
                    </Box>

                    {/* Desktop Navigation Links */}
                    <Stack
                        component="nav"
                        aria-label="Main Navigation"
                        direction="row"
                        spacing={3}
                        sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center" }}
                    >
                        {[
                            { label: "Features", id: "features" },
                            { label: "Live Video", id: "video-dating" },
                            { label: "Why Engaze", id: "difference" },
                            { label: "Safety & Trust", id: "safety" },
                            { label: "FAQ", id: "faq" },
                        ].map((link) => (
                            <Box
                                key={link.id}
                                component="a"
                                href={`#${link.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToSection(link.id);
                                }}
                                sx={{
                                    color: "#142B45",
                                    fontWeight: 700,
                                    textDecoration: "none",
                                    fontSize: "0.88rem",
                                    letterSpacing: "-0.01em",
                                    transition: "color 0.18s ease",
                                    "&:hover": { color: "#2589D8" },
                                }}
                            >
                                {link.label}
                            </Box>
                        ))}
                    </Stack>

                    {/* Right Action CTA Buttons */}
                    <Stack direction="row" spacing={{ xs: 0.5, sm: 1.2 }} alignItems="center">
                        <Button
                            component={Link}
                            to="/auth"
                            variant="text"
                            sx={{
                                display: { xs: "none", sm: "inline-flex" },
                                color: "#142B45",
                                fontWeight: 800,
                                fontSize: "0.88rem",
                                textTransform: "none",
                                px: { sm: 1.8 },
                                "&:hover": { color: "#2589D8", backgroundColor: "transparent" },
                            }}
                        >
                            Sign In
                        </Button>

                        <Button
                            component="a"
                            href="https://github.com/CrysPy-SAM/Engaze.com-frontend/releases/latest/download/Engaze.apk"
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            startIcon={<AndroidRoundedIcon sx={{ color: "#0A8A42", fontSize: 18 }} />}
                            sx={{
                                display: { xs: "none", md: "inline-flex" },
                                borderColor: "rgba(10, 138, 66, 0.35)",
                                color: "#0D2B45",
                                px: 1.8,
                                py: 0.65,
                                fontSize: "0.82rem",
                                fontWeight: 700,
                                textTransform: "none",
                                borderRadius: "9999px",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    borderColor: "#0A8A42",
                                    backgroundColor: "rgba(10, 138, 66, 0.05)",
                                },
                            }}
                        >
                            Get App
                        </Button>

                        <Button
                            component={Link}
                            to="/auth"
                            className="engaze-btn-primary"
                            variant="contained"
                            sx={{
                                backgroundColor: "#2589D8",
                                color: "#FFFFFF",
                                px: { xs: 1.5, sm: 2.8 },
                                py: { xs: 0.75, sm: 0.95 },
                                minHeight: { xs: 44, sm: "auto" },
                                whiteSpace: "nowrap",
                                fontSize: { xs: "0.82rem", sm: "0.90rem" },
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.8,
                                textTransform: "none",
                                borderRadius: "9999px",
                                boxShadow: "0 6px 18px rgba(37, 137, 216, 0.28)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    backgroundColor: "#1E73B9",
                                    transform: "translateY(-1px)",
                                },
                            }}
                        >
                            <span>Get Started</span>
                            <Box
                                component="span"
                                sx={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: "50%",
                                    backgroundColor: "#FFFFFF",
                                    display: { xs: "none", sm: "flex" },
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#2589D8",
                                    fontSize: "0.80rem",
                                    lineHeight: 1,
                                    fontWeight: 900,
                                }}
                            >
                                →
                            </Box>
                        </Button>

                        {/* Mobile Menu Hamburger */}
                        <IconButton
                            aria-label="Open navigation menu"
                            onClick={() => setMobileMenuOpen(true)}
                            sx={{
                                display: { xs: "inline-flex", lg: "none" },
                                color: "#0A1A4A",
                                width: 44,
                                height: 44,
                            }}
                        >
                            <MenuRoundedIcon sx={{ fontSize: 24 }} />
                        </IconButton>
                    </Stack>
                </Paper>
            </Box>

            {/* Modern Senior-Developer Mobile Floating Menu Card */}
            <Drawer
                anchor="top"
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                PaperProps={{
                    sx: {
                        top: { xs: "calc(var(--safe-top, 0px) + 10px)", sm: 16 },
                        mx: "auto",
                        width: { xs: "calc(100% - 24px)", sm: "calc(100% - 36px)" },
                        maxWidth: 400,
                        backgroundColor: "rgba(255, 255, 255, 0.96)",
                        backdropFilter: "blur(20px)",
                        border: "1.5px solid rgba(20, 43, 69, 0.09)",
                        borderRadius: "24px",
                        boxShadow: "0 20px 48px rgba(20, 43, 69, 0.16), 0 4px 12px rgba(255, 216, 200, 0.4)",
                        p: { xs: 2, sm: 2.5 },
                        maxHeight: "calc(var(--screen-height) - var(--safe-top) - var(--safe-bottom) - 20px)",
                        overflowY: "auto",
                    },
                }}
                ModalProps={{
                    BackdropProps: {
                        sx: {
                            backgroundColor: "rgba(10, 26, 74, 0.28)",
                            backdropFilter: "blur(3px)",
                        },
                    },
                }}
            >
                {/* Header Row: Logo & Compact Close Button */}
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1.5, borderBottom: "1px solid rgba(20, 43, 69, 0.06)" }}>
                    <EngazeLogo size={28} fontSize="1.25rem" textColor="#142B45" />
                    <IconButton
                        aria-label="Close navigation menu"
                        onClick={() => setMobileMenuOpen(false)}
                        sx={{
                            color: "#142B45",
                            backgroundColor: "rgba(20, 43, 69, 0.04)",
                            p: 0.8,
                            "&:hover": { backgroundColor: "rgba(20, 43, 69, 0.08)" },
                        }}
                    >
                        <CloseRoundedIcon sx={{ fontSize: 20 }} />
                    </IconButton>
                </Box>

                {/* Sleek Navigation Items */}
                <List sx={{ py: 1 }}>
                    {[
                        { label: "Features", id: "features", icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 17, color: "#2589D8" }} /> },
                        { label: "Live Video Dating", id: "video-dating", icon: <VideocamRoundedIcon sx={{ fontSize: 17, color: "#2589D8" }} /> },
                        { label: "Why Engaze", id: "difference", icon: <FavoriteRoundedIcon sx={{ fontSize: 16, color: "#FF8F9C" }} /> },
                        { label: "Safety & Trust", id: "safety", icon: <ShieldOutlinedIcon sx={{ fontSize: 17, color: "#10B981" }} /> },
                        { label: "FAQ", id: "faq", icon: <HelpOutlineRoundedIcon sx={{ fontSize: 17, color: "#B8A7FF" }} /> },
                    ].map((item) => (
                        <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                            <ListItemButton
                                onClick={() => scrollToSection(item.id)}
                                sx={{
                                    borderRadius: "14px",
                                    py: 0.9,
                                    px: 1.5,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    transition: "all 0.16s ease",
                                    "&:hover": {
                                        backgroundColor: "rgba(37, 137, 216, 0.06)",
                                        transform: "translateX(3px)",
                                    },
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.4 }}>
                                    <Box
                                        sx={{
                                            width: 30,
                                            height: 30,
                                            borderRadius: "10px",
                                            backgroundColor: "rgba(20, 43, 69, 0.035)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        {item.icon}
                                    </Box>
                                    <Typography sx={{ fontWeight: 700, fontSize: "0.90rem", color: "#142B45" }}>
                                        {item.label}
                                    </Typography>
                                </Box>
                                <ChevronRightRoundedIcon sx={{ fontSize: 18, color: "#8E9BAE" }} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>

                {/* Compact Actions Row */}
                <Stack direction="row" spacing={1.2} sx={{ pt: 1, borderTop: "1px solid rgba(20, 43, 69, 0.06)" }}>
                    <Button
                        component={Link}
                        to="/auth"
                        variant="outlined"
                        onClick={() => setMobileMenuOpen(false)}
                        sx={{
                            flex: 1,
                            py: 1,
                            borderRadius: "9999px",
                            borderColor: "rgba(20, 43, 69, 0.16)",
                            color: "#142B45",
                            fontWeight: 700,
                            fontSize: "0.85rem",
                            textTransform: "none",
                            "&:hover": { borderColor: "#142B45", backgroundColor: "#F7FAFE" },
                        }}
                    >
                        Sign In
                    </Button>
                    <Button
                        component={Link}
                        to="/auth"
                        variant="contained"
                        className="engaze-btn-primary"
                        onClick={() => setMobileMenuOpen(false)}
                        sx={{
                            flex: 1.3,
                            py: 1,
                            borderRadius: "9999px",
                            backgroundColor: "#2589D8",
                            color: "#FFFFFF",
                            fontWeight: 800,
                            fontSize: "0.85rem",
                            textTransform: "none",
                            boxShadow: "0 4px 14px rgba(37, 137, 216, 0.28)",
                            "&:hover": { backgroundColor: "#1E73B9" },
                        }}
                    >
                        Get Started →
                    </Button>
                </Stack>

                {/* Mobile Drawer APK Download */}
                <Button
                    component="a"
                    href="https://github.com/CrysPy-SAM/Engaze.com-frontend/releases/latest/download/Engaze.apk"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    startIcon={<AndroidRoundedIcon sx={{ color: "#0A8A42", fontSize: 19 }} />}
                    sx={{
                        mt: 1.5,
                        width: "100%",
                        py: 1,
                        borderRadius: "9999px",
                        borderColor: "rgba(10, 138, 66, 0.4)",
                        color: "#0D2B45",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        textTransform: "none",
                        justifyContent: "center",
                        "&:hover": { borderColor: "#0A8A42", backgroundColor: "rgba(10, 138, 66, 0.05)" },
                    }}
                >
                    Download Android App
                </Button>
            </Drawer>

            {/* ============================================================
                2. HERO SECTION
                Peach, blush pink & warm ivory 3D liquid background with
                flowing organic wave contours, specular highlights, floating
                circular profile portraits, playful chat bubbles & clear CTAs.
                STRICTLY CONFINED to this hero section.
                ============================================================ */}
            <Box
                component="section"
                sx={{
                    position: "relative",
                    background: "radial-gradient(ellipse 85% 75% at 50% 28%, #FFFDFB 0%, #FFF5EE 30%, #FFE9E2 60%, #FFD8C8 100%)",
                    color: "#142B45",
                    pt: { xs: 4, sm: 6, md: 8 },
                    pb: { xs: 5, sm: 6, md: 7.5 },
                    px: { xs: 2, sm: 3, md: 5 },
                    overflow: "hidden",
                    borderBottom: "1px solid rgba(225, 160, 145, 0.22)",
                    minHeight: { xs: "auto", md: 540, lg: 600 },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {/* 3D Liquid Waves on Corners */}
                <LiquidWaveTopLeft />
                <LiquidWaveTopRight />
                <LiquidWaveBottomLeft />
                <LiquidWaveBottomRight />

                {/* Soft Radial 3D Liquid Glow Blurs */}
                <Box
                    sx={{
                        position: "absolute",
                        top: -90,
                        left: -90,
                        width: { xs: 240, md: 400 },
                        height: { xs: 240, md: 400 },
                        borderRadius: "50%",
                        background: "radial-gradient(circle, rgba(255, 216, 200, 0.75) 0%, rgba(255, 248, 242, 0) 70%)",
                        pointerEvents: "none",
                        filter: "blur(20px)",
                    }}
                />
                <Box
                    sx={{
                        position: "absolute",
                        bottom: -90,
                        right: -90,
                        width: { xs: 240, md: 420 },
                        height: { xs: 240, md: 420 },
                        borderRadius: "50%",
                        background: "radial-gradient(circle, rgba(255, 193, 181, 0.7) 0%, rgba(255, 229, 232, 0) 70%)",
                        pointerEvents: "none",
                        filter: "blur(24px)",
                    }}
                />
                {/* Central Soft Translucent Glow behind text for crisp contrast */}
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: { xs: "90%", md: 740 },
                        height: { xs: 340, md: 440 },
                        borderRadius: "50%",
                        background: "radial-gradient(ellipse, rgba(255, 255, 255, 0.75) 0%, rgba(255, 252, 249, 0.5) 50%, rgba(255, 248, 242, 0) 80%)",
                        pointerEvents: "none",
                        zIndex: 1,
                    }}
                />

                {/* 3D Glossy Liquid Pearl Droplets */}
                <LiquidPearlDrop sx={{ top: { xs: 25, md: 55 }, left: { xs: "8%", md: "15%" }, display: { xs: "none", sm: "block" } }} size={24} />
                <LiquidPearlDrop sx={{ bottom: { xs: 30, md: 70 }, right: { xs: "8%", md: "15%" }, display: { xs: "none", sm: "block" } }} size={28} />

                {/* Decorative Hand-Drawn Vector Doodles (Desktop/Tablet sm+) */}
                <Box sx={{ display: { xs: "none", md: "block" }, pointerEvents: "none", zIndex: 2 }}>
                    <BurstLines sx={{ position: "absolute", top: { sm: 25, md: 40 }, left: { sm: 40, md: "6%" } }} rotation={0} color="#FF8F9C" />
                    <HeartDoodle sx={{ position: "absolute", top: { sm: 80, md: 100 }, left: { sm: 160, md: "16%" } }} rotation={15} color="#FF6B81" />
                    <SquiggleDoodle sx={{ position: "absolute", top: { md: 210, lg: 235 }, left: { md: "5%", lg: "6%" } }} color="#FFB39E" />
                    <BurstLines sx={{ position: "absolute", top: { sm: 25, md: 40 }, right: { sm: 40, md: "6%" } }} rotation={120} color="#2589D8" />
                    <BurstLines sx={{ position: "absolute", bottom: { sm: 30, md: 45 }, left: { sm: 80, md: "8%" } }} rotation={60} color="#2589D8" />
                    <HeartDoodle sx={{ position: "absolute", bottom: { sm: 160, md: 180 }, right: { sm: 110, md: "14%" } }} rotation={-15} color="#FF6B81" />
                    <BurstLines sx={{ position: "absolute", bottom: { sm: 140, md: 160 }, right: { sm: 15, md: "3%" } }} rotation={120} color="#FF8F9C" />
                </Box>

                {/* Four Circular Profile Portraits (Framing the Corners on sm+) */}
                {/* 1. Upper-Left Avatar (Smiling Woman on Periwinkle Circle #8FA8FF) */}
                <Box
                    component="img"
                    src={process.env.PUBLIC_URL + "/images/hero_top_left.png"}
                    alt="Engaze member smiling"
                    className="engaze-hero-portrait engaze-float-1"
                    sx={{
                        position: "absolute",
                        top: { sm: 25, md: 35, lg: 42 },
                        left: { sm: 15, md: "3%", lg: "4%" },
                        width: { sm: 85, md: 108, lg: 120 },
                        height: { sm: 85, md: 108, lg: 120 },
                        borderRadius: "50%",
                        border: "5px solid #FFFFFF",
                        boxShadow: "0 14px 34px rgba(220, 120, 100, 0.22)",
                        backgroundColor: "#8FA8FF",
                        objectFit: "cover",
                        zIndex: 3,
                        display: { xs: "none", sm: "block" },
                    }}
                />

                {/* 2. Upper-Right Avatar (Smiling Man on Purple Circle #A98BFF) */}
                <Box
                    component="img"
                    src={process.env.PUBLIC_URL + "/images/hero_top_right.png"}
                    alt="Engaze member laughing"
                    className="engaze-hero-portrait engaze-float-2"
                    sx={{
                        position: "absolute",
                        top: { sm: 25, md: 35, lg: 42 },
                        right: { sm: 15, md: "3%", lg: "4%" },
                        width: { sm: 90, md: 114, lg: 126 },
                        height: { sm: 90, md: 114, lg: 126 },
                        borderRadius: "50%",
                        border: "5px solid #FFFFFF",
                        boxShadow: "0 14px 34px rgba(220, 120, 100, 0.22)",
                        backgroundColor: "#A98BFF",
                        objectFit: "cover",
                        zIndex: 3,
                        display: { xs: "none", sm: "block" },
                    }}
                />

                {/* 3. Lower-Left Avatar (Smiling Man on Yellow Circle #FFD84D) */}
                <Box
                    component="img"
                    src={process.env.PUBLIC_URL + "/images/hero_bottom_left.png"}
                    alt="Engaze member profile"
                    className="engaze-hero-portrait engaze-float-2"
                    sx={{
                        position: "absolute",
                        bottom: { sm: 20, md: 30, lg: 40 },
                        left: { sm: 15, md: "3%", lg: "4%" },
                        width: { sm: 94, md: 120, lg: 132 },
                        height: { sm: 94, md: 120, lg: 132 },
                        borderRadius: "50%",
                        border: "5px solid #FFFFFF",
                        boxShadow: "0 14px 34px rgba(220, 120, 100, 0.22)",
                        backgroundColor: "#FFD84D",
                        objectFit: "cover",
                        zIndex: 3,
                        display: { xs: "none", sm: "block" },
                    }}
                />

                {/* 4. Lower-Right Avatar (Smiling Woman on Pink Circle #F06C9B) */}
                <Box
                    component="img"
                    src={process.env.PUBLIC_URL + "/images/hero_bottom_right.png"}
                    alt="Engaze member connecting"
                    className="engaze-hero-portrait engaze-float-1"
                    sx={{
                        position: "absolute",
                        bottom: { sm: 20, md: 30, lg: 40 },
                        right: { sm: 15, md: "3%", lg: "4%" },
                        width: { sm: 98, md: 124, lg: 136 },
                        height: { sm: 98, md: 124, lg: 136 },
                        borderRadius: "50%",
                        border: "5px solid #FFFFFF",
                        boxShadow: "0 14px 34px rgba(220, 120, 100, 0.22)",
                        backgroundColor: "#F06C9B",
                        objectFit: "cover",
                        zIndex: 3,
                        display: { xs: "none", sm: "block" },
                    }}
                />

                {/* Floating Tilted Conversation Bubbles (Desktop lg+ only) */}
                {/* Bubble 1: White with Navy Text (-12deg) */}
                <Box
                    className="engaze-chat-bubble engaze-float-2"
                    sx={{
                        position: "absolute",
                        top: { lg: 122 },
                        left: { lg: "11%", xl: "12%" },
                        backgroundColor: "#FFFFFF",
                        color: "#142B45",
                        border: "1px solid rgba(37, 137, 216, 0.16)",
                        borderRadius: "16px",
                        transform: "rotate(-12deg)",
                        boxShadow: "0 8px 24px rgba(37, 137, 216, 0.12)",
                        px: 2,
                        py: 0.8,
                        fontSize: "0.82rem",
                        zIndex: 3,
                        display: { xs: "none", lg: "inline-flex" },
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    <VideocamRoundedIcon sx={{ fontSize: 17, color: "#2589D8" }} />
                    <Typography component="span" sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#142B45" }}>
                        Face-to-face vibe check? 📹
                    </Typography>
                </Box>

                {/* Bubble 2: Lavender (#F0ECFF) (+8deg) */}
                <Box
                    className="engaze-chat-bubble engaze-float-1"
                    sx={{
                        position: "absolute",
                        top: { lg: 118 },
                        right: { lg: "11%", xl: "12%" },
                        backgroundColor: "#F0ECFF",
                        color: "#142B45",
                        border: "1px solid rgba(184, 167, 255, 0.28)",
                        borderRadius: "16px",
                        transform: "rotate(8deg)",
                        boxShadow: "0 8px 24px rgba(184, 167, 255, 0.16)",
                        px: 2,
                        py: 0.8,
                        fontSize: "0.82rem",
                        zIndex: 3,
                        display: { xs: "none", lg: "inline-flex" },
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    <LocalCafeRoundedIcon sx={{ fontSize: 17, color: "#142B45" }} />
                    <Typography component="span" sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#142B45" }}>
                        Coffee & banter this weekend? ☕
                    </Typography>
                </Box>

                {/* Bubble 3: Coral / Pink (#FFE5EA) (-10deg) */}
                <Box
                    className="engaze-chat-bubble engaze-float-1"
                    sx={{
                        position: "absolute",
                        bottom: { lg: 125 },
                        left: { lg: "11%", xl: "12%" },
                        backgroundColor: "#FFE5EA",
                        color: "#142B45",
                        border: "1px solid rgba(255, 143, 156, 0.3)",
                        borderRadius: "16px",
                        transform: "rotate(-10deg)",
                        boxShadow: "0 8px 24px rgba(255, 143, 156, 0.14)",
                        px: 2,
                        py: 0.8,
                        fontSize: "0.82rem",
                        zIndex: 3,
                        display: { xs: "none", lg: "inline-flex" },
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    <Typography component="span" sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#142B45" }}>
                        That playlist is a vibe 🎵
                    </Typography>
                </Box>

                {/* Bubble 4: Yellow (#FFF4CC) (-8deg) */}
                <Box
                    className="engaze-chat-bubble engaze-float-2"
                    sx={{
                        position: "absolute",
                        bottom: { lg: 130 },
                        right: { lg: "11%", xl: "12%" },
                        backgroundColor: "#FFF4CC",
                        color: "#142B45",
                        border: "1px solid rgba(255, 216, 77, 0.35)",
                        borderRadius: "16px",
                        transform: "rotate(-8deg)",
                        boxShadow: "0 8px 24px rgba(255, 216, 77, 0.15)",
                        px: 2,
                        py: 0.8,
                        fontSize: "0.82rem",
                        zIndex: 3,
                        display: { xs: "none", lg: "inline-flex" },
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    <FavoriteRoundedIcon sx={{ fontSize: 15, color: "#FF3366" }} />
                    <Typography component="span" sx={{ fontWeight: 700, fontSize: "0.82rem", color: "#142B45" }}>
                        Mutual match unlocked! 💖
                    </Typography>
                </Box>

                {/* Central Hero Content Column */}
                <Container maxWidth={false} sx={{ maxWidth: { xs: "100%", sm: 520, md: 620, lg: 700 }, position: "relative", zIndex: 5, textAlign: "center", py: { xs: 2, sm: 3, md: 4 } }}>
                    {/* Eyebrow Pill */}
                    <Box
                        sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.8,
                            backgroundColor: "#FFFFFF",
                            color: "#2589D8",
                            border: "1.5px solid rgba(37, 137, 216, 0.22)",
                            boxShadow: "0 4px 12px rgba(37, 137, 216, 0.08)",
                            px: 2,
                            py: 0.5,
                            borderRadius: "9999px",
                            fontSize: "0.74rem",
                            fontWeight: 800,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            mb: 2.2,
                        }}
                    >
                        <AutoAwesomeRoundedIcon sx={{ fontSize: 14, color: "#2589D8" }} />
                        <span>A Modern Dating Platform</span>
                    </Box>

                    {/* Compact Headline (Well-Proportioned) */}
                    <Typography
                        variant="h1"
                        sx={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: { xs: "1.95rem", sm: "2.6rem", md: "3.2rem", lg: "3.75rem" },
                            fontWeight: 900,
                            lineHeight: { xs: 1.1, md: 1.05 },
                            letterSpacing: "-0.03em",
                            mb: 2,
                        }}
                    >
                        <Box component="span" sx={{ color: "#142B45", display: "block" }}>
                            Real Connections.
                        </Box>
                        <Box component="span" sx={{ color: "#2589D8", display: "block" }}>
                            Real Conversations.
                        </Box>
                    </Typography>

                    {/* Sub-headline */}
                    <Typography
                        variant="body1"
                        sx={{
                            color: "#62748A",
                            fontSize: { xs: "0.90rem", sm: "0.98rem", md: "1.05rem" },
                            lineHeight: 1.6,
                            fontWeight: 500,
                            maxWidth: 540,
                            mx: "auto",
                            mb: 3.5,
                            px: { xs: 1, sm: 0 },
                        }}
                    >
                        Engaze is built for authentic romantic chemistry. Discover compatible singles, chat with mutual likes only, and connect through secure 1-on-1 video dates — before exchanging numbers.
                    </Typography>

                    {/* Call to Action Buttons */}
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="center"
                        alignItems="center"
                        sx={{ mt: { xs: 2, sm: 4 }, width: "100%", flexWrap: "wrap", gap: 1.5 }}
                    >
                        <Button
                            component={Link}
                            to="/auth"
                            className="engaze-btn-primary"
                            variant="contained"
                            sx={{
                                background: "#2589D8 !important",
                                backgroundColor: "#2589D8 !important",
                                color: "#FFFFFF !important",
                                px: { xs: 3.2, sm: 3.8 },
                                py: { xs: 1.15, sm: 1.3 },
                                fontSize: { xs: "0.95rem", sm: "1.0rem" },
                                fontWeight: 800,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 1.2,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                maxWidth: { xs: 300, sm: "none" },
                                borderRadius: "9999px",
                                boxShadow: "0 8px 24px rgba(37, 137, 216, 0.32)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    backgroundColor: "#1E73B9 !important",
                                    transform: "translateY(-2px)",
                                    boxShadow: "0 10px 28px rgba(37, 137, 216, 0.40)",
                                },
                            }}
                        >
                            <span>Start Discovering Free</span>
                            <Box
                                component="span"
                                sx={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: "50%",
                                    backgroundColor: "#FFFFFF",
                                    color: "#2589D8",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "0.85rem",
                                    fontWeight: 900,
                                }}
                            >
                                →
                            </Box>
                        </Button>

                        <Button
                            component="a"
                            href="https://github.com/CrysPy-SAM/Engaze.com-frontend/releases/latest/download/Engaze.apk"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="engaze-btn-download-apk"
                            variant="outlined"
                            startIcon={<AndroidRoundedIcon sx={{ color: "#0A8A42", fontSize: 21 }} />}
                            sx={{
                                display: { xs: "none", sm: "inline-flex" },
                                backgroundColor: "rgba(255, 255, 255, 0.95)",
                                backdropFilter: "blur(6px)",
                                color: "#0D2B45",
                                borderColor: "rgba(10, 138, 66, 0.35)",
                                px: { xs: 2.8, sm: 3.2 },
                                py: { xs: 1.05, sm: 1.2 },
                                fontSize: { xs: "0.90rem", sm: "0.95rem" },
                                fontWeight: 700,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                maxWidth: { xs: 300, sm: "none" },
                                borderRadius: "9999px",
                                boxShadow: "0 4px 14px rgba(10, 138, 66, 0.12)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    backgroundColor: "#FFFFFF",
                                    borderColor: "#0A8A42",
                                    transform: "translateY(-2px)",
                                    boxShadow: "0 6px 18px rgba(10, 138, 66, 0.22)",
                                },
                            }}
                        >
                            Download Android App (.apk)
                        </Button>

                        <Button
                            component="a"
                            href="#video-dating"
                            onClick={(e) => {
                                e.preventDefault();
                                scrollToSection("video-dating");
                            }}
                            className="engaze-btn-secondary"
                            variant="outlined"
                            sx={{
                                backgroundColor: "#FFFFFF",
                                color: "#142B45",
                                borderColor: "rgba(20, 43, 69, 0.16)",
                                px: { xs: 2.8, sm: 3.4 },
                                py: { xs: 1.05, sm: 1.2 },
                                fontSize: { xs: "0.90rem", sm: "0.95rem" },
                                fontWeight: 700,
                                textTransform: "none",
                                width: { xs: "100%", sm: "auto" },
                                maxWidth: { xs: 300, sm: "none" },
                                borderRadius: "9999px",
                                boxShadow: "0 4px 12px rgba(20, 43, 69, 0.05)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    backgroundColor: "#F7FAFE",
                                    borderColor: "#142B45",
                                    transform: "translateY(-2px)",
                                },
                            }}
                        >
                            How Video Dating Works ↗
                        </Button>
                    </Stack>

                    {/* Trust Indicators Row */}
                    <Stack
                        direction="row"
                        spacing={{ xs: 1.5, sm: 2.5 }}
                        justifyContent="center"
                        alignItems="center"
                        sx={{
                            mt: 3.5,
                            flexWrap: "wrap",
                            gap: { xs: 1, sm: 0 },
                        }}
                    >
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Box
                                sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(37, 137, 216, 0.14)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#2589D8",
                                }}
                            >
                                <ShieldOutlinedIcon sx={{ fontSize: 15 }} />
                            </Box>
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: "0.78rem", sm: "0.85rem" }, color: "#142B45" }}>
                                100% Verified Profiles
                            </Typography>
                        </Stack>

                        <Box sx={{ width: "1.5px", height: 16, backgroundColor: "rgba(20, 43, 69, 0.16)", display: { xs: "none", sm: "block" } }} />

                        <Stack direction="row" spacing={1} alignItems="center">
                            <Box
                                sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(184, 167, 255, 0.28)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#B8A7FF",
                                }}
                            >
                                <FavoriteRoundedIcon sx={{ fontSize: 13 }} />
                            </Box>
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: "0.78rem", sm: "0.85rem" }, color: "#142B45" }}>
                                Mutual Matches Only
                            </Typography>
                        </Stack>

                        <Box sx={{ width: "1.5px", height: 16, backgroundColor: "rgba(20, 43, 69, 0.16)", display: { xs: "none", sm: "block" } }} />

                        <Stack direction="row" spacing={1} alignItems="center">
                            <Box
                                sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(255, 143, 156, 0.26)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#FF8F9C",
                                }}
                            >
                                <VideocamRoundedIcon sx={{ fontSize: 15 }} />
                            </Box>
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: "0.78rem", sm: "0.85rem" }, color: "#0A1A4A" }}>
                                Secure 1-on-1 Video
                            </Typography>
                        </Stack>
                    </Stack>

                    {/* Mobile-Only Social Proof Card (Visible on xs only) */}
                    <Box
                        sx={{
                            display: { xs: "inline-flex", sm: "none" },
                            alignItems: "center",
                            gap: 1.2,
                            mt: 3,
                            backgroundColor: "rgba(255, 255, 255, 0.8)",
                            backdropFilter: "blur(4px)",
                            border: "1px solid rgba(10, 108, 255, 0.16)",
                            borderRadius: "9999px",
                            px: 2,
                            py: 0.6,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                            {[1, 2, 3, 4].map((n) => (
                                <Box
                                    key={n}
                                    component="img"
                                    src={process.env.PUBLIC_URL + `/images/hero-${n}.png`}
                                    alt="Engaze member"
                                    sx={{
                                        width: 22,
                                        height: 22,
                                        borderRadius: "50%",
                                        border: "2px solid #FFFFFF",
                                        ml: n === 1 ? 0 : -0.8,
                                        objectFit: "cover",
                                    }}
                                />
                            ))}
                        </Box>
                        <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "#0A1A4A" }}>
                            10,000+ singles connected
                        </Typography>
                    </Box>
                </Container>

                {/* Organic Liquid Wave Transition cleanly capping the Hero section into Section 3 (#FFFCF8) */}
                <Box
                    component="svg"
                    viewBox="0 0 1440 54"
                    preserveAspectRatio="none"
                    sx={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        width: "100%",
                        height: { xs: 20, sm: 30, md: 42 },
                        zIndex: 2,
                        pointerEvents: "none",
                        display: "block",
                    }}
                >
                    <path
                        d="M0,28 C280,48 480,10 720,28 C960,46 1160,12 1440,28 L1440,54 L0,54 Z"
                        fill="#FFFCF8"
                    />
                </Box>
            </Box>
                         

            {/* ============================================================
                3. SECTION: "A REAL CONNECTION. NOT AN ENDLESS SWIPE TRAP."
                Warm Cream background, asymmetric fanned/stacked feature cards
                with thick 2.5px dark borders and vibrant pop palettes.
                ============================================================ */}
            <Box
                id="features"
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#FFFCF8",
                    borderBottom: "1px solid rgba(20, 43, 69, 0.08)",
                }}
            >
                <Container maxWidth="xl">
                    {/* Header Row with Tilted Pill & Editorial Description (Desktop >= 900px) */}
                    <Grid container spacing={{ xs: 4, md: 8 }} alignItems="flex-end" sx={{ mb: { xs: 3.5, md: 5 }, display: { xs: "none", md: "flex" } }}>
                        <Grid item xs={12} md={7}>
                            <Box
                                sx={{
                                    display: "inline-block",
                                    backgroundColor: "#2589D8",
                                    color: "#FFFFFF",
                                    px: 2,
                                    py: 0.6,
                                    borderRadius: "9999px",
                                    fontSize: "0.78rem",
                                    fontWeight: 900,
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    mb: 2.5,
                                }}
                            >
                                WHAT IS ENGAZE
                            </Box>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                                    fontWeight: 900,
                                    lineHeight: 1.05,
                                    letterSpacing: "-0.035em",
                                    color: "#142B45",
                                }}
                            >
                                A real connection.{" "}
                                <Box component="span" sx={{ color: "#2589D8", display: "inline" }}>
                                    Not an endless swipe trap.
                                </Box>
                            </Typography>
                        </Grid>

                        <Grid item xs={12} md={5}>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                <Box
                                    sx={{
                                        alignSelf: "flex-start",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 1,
                                        backgroundColor: "rgba(255, 233, 226, 0.75)",
                                        backdropFilter: "blur(10px)",
                                        color: "#142B45",
                                        border: "1px solid rgba(255, 193, 181, 0.55)",
                                        boxShadow: "0 4px 14px rgba(255, 160, 140, 0.12)",
                                        borderRadius: "9999px",
                                        px: 2,
                                        py: 0.75,
                                        fontWeight: 700,
                                        fontSize: "0.85rem",
                                    }}
                                >
                                    <Box component="span" sx={{ color: "#2589D8" }}>✨</Box>
                                    <span>No paywalled chats or fake bots</span>
                                </Box>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        fontSize: { xs: "1.05rem", md: "1.15rem" },
                                        color: "#4B4E63",
                                        lineHeight: 1.6,
                                        fontWeight: 600,
                                    }}
                                >
                                    Engaze brings people together for authentic human connection through live face-to-face video, mutual match safety, and seamless real-time conversations.
                                </Typography>
                                <Box>
                                    <Button
                                        component={Link}
                                        to="/auth"
                                        className="pop-pill"
                                        sx={{
                                            backgroundColor: "#0D0E15",
                                            color: "#FFFFFF",
                                            px: 3,
                                            py: 1.1,
                                            fontSize: "0.92rem",
                                            textTransform: "none",
                                            "&:hover": { backgroundColor: "#1C1D2B" },
                                        }}
                                    >
                                        Explore Features →
                                    </Button>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>

                    {/* Mobile Features Section with Header, Overlapping Fan Stack Carousel & CTA (< 900px) */}
                    <Box sx={{ display: { xs: "block", md: "none" }, my: 1 }}>
                        {/* 1. Mobile Section Header */}
                        <Box sx={{ textAlign: "center", mb: 3.5 }}>
                            <Box
                                sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.8,
                                    backgroundColor: "rgba(37, 137, 216, 0.12)",
                                    color: "#2589D8",
                                    border: "1.5px solid rgba(37, 137, 216, 0.3)",
                                    px: 2,
                                    py: 0.6,
                                    borderRadius: "9999px",
                                    fontSize: "0.78rem",
                                    fontWeight: 800,
                                    letterSpacing: "0.06em",
                                    textTransform: "uppercase",
                                    mb: 1.8,
                                }}
                            >
                                ✨ CORE FEATURES
                            </Box>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: { xs: "1.75rem", sm: "2.15rem" },
                                    fontWeight: 900,
                                    lineHeight: 1.15,
                                    letterSpacing: "-0.03em",
                                    color: "#142B45",
                                    mb: 1.5,
                                    px: 1,
                                }}
                            >
                                Everything you need for genuine connections
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: { xs: "0.95rem", sm: "1.05rem" },
                                    color: "#4B4E63",
                                    lineHeight: 1.55,
                                    fontWeight: 600,
                                    maxWidth: 420,
                                    mx: "auto",
                                    px: 1.5,
                                }}
                            >
                                A safe, modern and fun way to meet, chat and go on real video dates.
                            </Typography>
                        </Box>

                        {/* 2. Overlapping Fan-Shaped Stack with 3000ms Auto-Rotation */}
                        <MobileFanFeatureCarousel />

                        {/* 3. Heading: All core features at a glance! */}
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 900,
                                fontSize: { xs: "1.3rem", sm: "1.45rem" },
                                lineHeight: 1.25,
                                letterSpacing: "-0.025em",
                                color: "#142B45",
                                textAlign: "center",
                                mt: 3.5,
                                mb: 2,
                            }}
                        >
                            All core features at a glance!
                        </Typography>

                        {/* 4. Prominent blue gradient CTA button: Start Discovering Free → */}
                        <Box sx={{ maxWidth: 360, mx: "auto", px: 1 }}>
                            <Button
                                component={Link}
                                to="/auth"
                                variant="contained"
                                fullWidth
                                sx={{
                                    background: "linear-gradient(135deg, #2589D8 0%, #1D6FB0 100%)",
                                    color: "#FFFFFF",
                                    fontWeight: 800,
                                    fontSize: "1rem",
                                    py: 1.35,
                                    px: 3,
                                    borderRadius: "16px",
                                    border: "2px solid #0D0E15",
                                    boxShadow: "4px 4px 0px #0D0E15",
                                    textTransform: "none",
                                    letterSpacing: "-0.01em",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 1,
                                    transition: "all 0.15s ease",
                                    "&:hover": {
                                        background: "linear-gradient(135deg, #1E73B9 0%, #175B92 100%)",
                                        transform: "translateY(-1px)",
                                        boxShadow: "5px 5px 0px #0D0E15",
                                    },
                                    "&:active": {
                                        transform: "translate(2px, 2px)",
                                        boxShadow: "2px 2px 0px #0D0E15",
                                    },
                                }}
                            >
                                Start Discovering Free →
                            </Button>
                        </Box>
                    </Box>

                    {/* Asymmetric Neo-Pop Feature Cards Grid (Desktop >= 900px) */}
                    <Grid container spacing={3.5} sx={{ display: { xs: "none", md: "flex" } }}>
                        {/* Card 1: Cyan (Live Video) */}
                        <Grid item xs={12} sm={6} lg={4}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    backgroundColor: "#24C5F7",
                                    color: "#0D0E15",
                                    p: { xs: 2.5, md: 3 },
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    minHeight: { xs: "auto", sm: 260, md: 280 },
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: "1.4rem", opacity: 0.65 }}>01</Typography>
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "50%",
                                                backgroundColor: "#FFFFFF",
                                                border: "2px solid #0D0E15",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: "2px 2px 0px #0D0E15",
                                            }}
                                        >
                                            <VideocamRoundedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />
                                        </Box>
                                    </Box>
                                    <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, mb: 1.8 }}>
                                        Live 1-on-1 Video Dates
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.98rem", lineHeight: 1.55, color: "#111422" }}>
                                        Instant WebRTC video calls right in your browser. Test real-world vibes and authentic face-to-face chemistry before ever giving out your phone number or socials.
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 3 }}>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#FFFFFF", fontSize: "0.82rem", py: 0.5, px: 1.5 }}>
                                        Peer-to-Peer Encrypted
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>

                        {/* Card 2: Butter Yellow (Mutual Matches) */}
                        <Grid item xs={12} sm={6} lg={4}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    backgroundColor: "#FFD233",
                                    color: "#0D0E15",
                                    p: { xs: 2.5, md: 3 },
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    minHeight: { xs: "auto", sm: 260, md: 280 },
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: "1.4rem", opacity: 0.65 }}>02</Typography>
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "50%",
                                                backgroundColor: "#FFFFFF",
                                                border: "2px solid #0D0E15",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: "2px 2px 0px #0D0E15",
                                            }}
                                        >
                                            <FavoriteRoundedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />
                                        </Box>
                                    </Box>
                                    <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, mb: 1.8 }}>
                                        Mutual Match Shield
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.98rem", lineHeight: 1.55, color: "#111422" }}>
                                        Zero unsolicited cold messages, zero spam. Conversations and video calls only unlock when both singles mutually like each other. Total control over who enters your inbox.
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 3 }}>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#FFFFFF", fontSize: "0.82rem", py: 0.5, px: 1.5 }}>
                                        100% Consent-Driven
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>

                        {/* Card 3: Tangerine Orange (Real-Time Chat) */}
                        <Grid item xs={12} sm={6} lg={4}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    backgroundColor: "#FF7A29",
                                    color: "#FFFFFF",
                                    p: { xs: 2.5, md: 3 },
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    minHeight: { xs: "auto", sm: 260, md: 280 },
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: "1.4rem", opacity: 0.75 }}>03</Typography>
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "50%",
                                                backgroundColor: "#FFFFFF",
                                                border: "2px solid #0D0E15",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: "2px 2px 0px #0D0E15",
                                            }}
                                        >
                                            <ChatBubbleRoundedIcon sx={{ fontSize: 22, color: "#FF7A29" }} />
                                        </Box>
                                    </Box>
                                    <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, mb: 1.8 }}>
                                        High-Speed Live Chat
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.98rem", lineHeight: 1.55, color: "#FFFFFF" }}>
                                        High-speed WebSocket messaging with instant typing indicators, read receipts, and photo previews. Say goodbye to laggy messaging that feels like sending emails.
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 3 }}>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#0D0E15", color: "#FFFFFF", fontSize: "0.82rem", py: 0.5, px: 1.5 }}>
                                        Live WebSockets
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>

                        {/* Card 4: Clean White (Portrait Discovery) */}
                        <Grid item xs={12} sm={6} lg={6}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    backgroundColor: "#FFFFFF",
                                    color: "#0D0E15",
                                    p: { xs: 2.5, md: 3 },
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    minHeight: { xs: "auto", sm: 240, md: 260 },
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: "1.4rem", opacity: 0.5 }}>04</Typography>
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "50%",
                                                backgroundColor: "#FD2E7A",
                                                border: "2px solid #0D0E15",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: "2px 2px 0px #0D0E15",
                                            }}
                                        >
                                            <StarRoundedIcon sx={{ fontSize: 24, color: "#FFD233" }} />
                                        </Box>
                                    </Box>
                                    <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, mb: 1.8 }}>
                                        Rich Portrait Discovery
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.98rem", lineHeight: 1.55, color: "#4B4E63" }}>
                                        Edge-to-edge candidate cards with verified bio highlights, interests, and smart age/gender filters. Swipe with full context instead of tiny cropped thumbnails.
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 3 }}>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#FCEEF2", color: "#FD2E7A", fontSize: "0.82rem", py: 0.5, px: 1.5 }}>
                                        Full-Screen Cards
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>

                        {/* Card 5: Hot Magenta / Pink (Safety & Moderation) */}
                        <Grid item xs={12} sm={12} lg={6}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    backgroundColor: "#FD2E7A",
                                    color: "#FFFFFF",
                                    p: { xs: 2.5, md: 3 },
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between",
                                    minHeight: { xs: "auto", sm: 240, md: 260 },
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: "1.4rem", opacity: 0.75 }}>05</Typography>
                                        <Box
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                borderRadius: "50%",
                                                backgroundColor: "#FFFFFF",
                                                border: "2px solid #0D0E15",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                boxShadow: "2px 2px 0px #0D0E15",
                                            }}
                                        >
                                            <ShieldOutlinedIcon sx={{ fontSize: 24, color: "#FD2E7A" }} />
                                        </Box>
                                    </Box>
                                    <Typography variant="h4" sx={{ fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, mb: 1.8 }}>
                                        18+ Adult Safety & Active Moderation
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.98rem", lineHeight: 1.55, color: "#FFFFFF" }}>
                                        Strict age verification, automated EXIF/GPS metadata stripping from uploaded photos, one-tap instant reporting, and real-time session termination for bad actors.
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 3 }}>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#0D0E15", color: "#FFFFFF", fontSize: "0.82rem", py: 0.5, px: 1.5 }}>
                                        Safe & Moderated
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>

            </Box>

            {/* ============================================================
                4. SECTION: "YOUR AUTHENTIC VIBE IS THE WHOLE POINT"
                Soft Blush Pink background with tactile, playful sticker pills.
                ============================================================ */}
            <Box
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#F0ECFF",
                    borderBottom: "1px solid rgba(20, 43, 69, 0.08)",
                    textAlign: "center",
                }}
            >
                <Container maxWidth="md">
                    <Box
                        sx={{
                            display: "inline-block",
                            backgroundColor: "#B8A7FF",
                            color: "#142B45",
                            px: 2,
                            py: 0.6,
                            borderRadius: "9999px",
                            fontSize: "0.78rem",
                            fontWeight: 900,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            mb: 2.5,
                        }}
                    >
                        GENUINE VIBES
                    </Box>

                    <Typography
                        variant="h2"
                        sx={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                            fontWeight: 900,
                            lineHeight: 1.05,
                            letterSpacing: "-0.035em",
                            color: "#142B45",
                            mb: 3,
                        }}
                    >
                        Your{" "}
                        <Box component="span" sx={{ color: "#2589D8" }}>
                            authentic vibe
                        </Box>{" "}
                        is the whole point.
                    </Typography>

                    <Typography
                        variant="body1"
                        sx={{
                            fontSize: { xs: "1.05rem", md: "1.2rem" },
                            color: "#4B4E63",
                            lineHeight: 1.6,
                            fontWeight: 600,
                            maxWidth: 620,
                            mx: "auto",
                            mb: 6,
                        }}
                    >
                        Dating isn't a job interview or a corporate checklist. Whether you're here for deep 2 AM talks, coffee banter, or testing instant face-to-face chemistry — Engaze brings people together who actually click.
                    </Typography>

                    {/* Mobile Continuous Auto-Scrolling Marquee Vibes (< 600px, FRND-style) */}
                    <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5, mx: -2.5, overflow: "hidden" }}>
                        <Box className="engaze-marquee-container">
                            <Box className="engaze-marquee-track" sx={{ gap: 1.2, py: 0.5, pr: 1.2 }}>
                                {[
                                    { label: "1-on-1 Video Dating 📹", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                                    { label: "Coffee & Banter ☕", bg: "#FFD233", color: "#0D0E15", rotate: "2deg" },
                                    { label: "Mutual Likes Only 🔒", bg: "#24C5F7", color: "#0D0E15", rotate: "-1deg" },
                                    { label: "Late Night Talks 🌙", bg: "#FD2E7A", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "Concerts & Gigs 🎸", bg: "#7C5CFC", color: "#FFFFFF", rotate: "-2deg" },
                                    { label: "Foodie Adventures 🍕", bg: "#FF7A29", color: "#FFFFFF", rotate: "1deg" },
                                    { label: "1-on-1 Video Dating 📹", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                                    { label: "Coffee & Banter ☕", bg: "#FFD233", color: "#0D0E15", rotate: "2deg" },
                                    { label: "Mutual Likes Only 🔒", bg: "#24C5F7", color: "#0D0E15", rotate: "-1deg" },
                                    { label: "Late Night Talks 🌙", bg: "#FD2E7A", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "Concerts & Gigs 🎸", bg: "#7C5CFC", color: "#FFFFFF", rotate: "-2deg" },
                                    { label: "Foodie Adventures 🍕", bg: "#FF7A29", color: "#FFFFFF", rotate: "1deg" },
                                ].map((item, idx) => (
                                    <Box
                                        key={idx}
                                        className="sticker-tag"
                                        sx={{
                                            backgroundColor: item.bg,
                                            color: item.color,
                                            transform: `rotate(${item.rotate})`,
                                            fontSize: "0.85rem",
                                            py: 0.7,
                                            px: 1.8,
                                            whiteSpace: "nowrap",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {item.label}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                        <Box className="engaze-marquee-container">
                            <Box className="engaze-marquee-track-reverse" sx={{ gap: 1.2, py: 0.5, pr: 1.2 }}>
                                {[
                                    { label: "Weekend Getaways ✈️", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                                    { label: "Zero Ghosting 🚫", bg: "#10B981", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "Film & Cinema 🎬", bg: "#FFD233", color: "#0D0E15", rotate: "-1deg" },
                                    { label: "Dog Lovers 🐕", bg: "#0D0E15", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "+ your unique spark ✨", bg: "#FD2E7A", color: "#FFFFFF", rotate: "-2deg", big: true },
                                    { label: "Weekend Getaways ✈️", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                                    { label: "Zero Ghosting 🚫", bg: "#10B981", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "Film & Cinema 🎬", bg: "#FFD233", color: "#0D0E15", rotate: "-1deg" },
                                    { label: "Dog Lovers 🐕", bg: "#0D0E15", color: "#FFFFFF", rotate: "2deg" },
                                    { label: "+ your unique spark ✨", bg: "#FD2E7A", color: "#FFFFFF", rotate: "-2deg", big: true },
                                ].map((item, idx) => (
                                    <Box
                                        key={idx}
                                        className="sticker-tag"
                                        sx={{
                                            backgroundColor: item.bg,
                                            color: item.color,
                                            transform: `rotate(${item.rotate})`,
                                            fontSize: item.big ? "0.90rem" : "0.85rem",
                                            py: item.big ? 0.8 : 0.7,
                                            px: item.big ? 2.2 : 1.8,
                                            whiteSpace: "nowrap",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {item.label}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </Box>

                    {/* Desktop/Tablet Playful Sticker Pills Cluster (>= 600px) */}
                    <Box
                        sx={{
                            display: { xs: "none", sm: "flex" },
                            flexWrap: "wrap",
                            gap: 2,
                            justifyContent: "center",
                            alignItems: "center",
                            maxWidth: 780,
                            mx: "auto",
                        }}
                    >
                        {[
                            { label: "1-on-1 Video Dating 📹", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                            { label: "Coffee & Banter ☕", bg: "#FFD233", color: "#0D0E15", rotate: "3deg" },
                            { label: "Mutual Likes Only 🔒", bg: "#24C5F7", color: "#0D0E15", rotate: "-1deg" },
                            { label: "Late Night Talks 🌙", bg: "#FD2E7A", color: "#FFFFFF", rotate: "2deg" },
                            { label: "Concerts & Gigs 🎸", bg: "#7C5CFC", color: "#FFFFFF", rotate: "-3deg" },
                            { label: "Foodie Adventures 🍕", bg: "#FF7A29", color: "#FFFFFF", rotate: "1deg" },
                            { label: "Weekend Getaways ✈️", bg: "#FFFFFF", color: "#0D0E15", rotate: "-2deg" },
                            { label: "Zero Ghosting 🚫", bg: "#10B981", color: "#FFFFFF", rotate: "2deg" },
                            { label: "Film & Cinema 🎬", bg: "#FFD233", color: "#0D0E15", rotate: "-1deg" },
                            { label: "Dog Lovers 🐕", bg: "#0D0E15", color: "#FFFFFF", rotate: "2deg" },
                            { label: "+ your unique spark ✨", bg: "#FD2E7A", color: "#FFFFFF", rotate: "-2deg", big: true },
                        ].map((item, idx) => (
                            <Box
                                key={idx}
                                className="sticker-tag"
                                sx={{
                                    backgroundColor: item.bg,
                                    color: item.color,
                                    transform: `rotate(${item.rotate})`,
                                    fontSize: item.big ? "1.05rem" : "0.95rem",
                                    py: item.big ? 1.2 : 0.9,
                                    px: item.big ? 3 : 2.2,
                                    cursor: "pointer",
                                }}
                            >
                                {item.label}
                            </Box>
                        ))}
                    </Box>
                </Container>

            </Box>

            {/* ============================================================
                5. SECTION: "WHY ENGAZE HITS DIFFERENT"
                Comparison of traditional text-only dating vs Engaze video-first.
                ============================================================ */}
            <Box
                id="difference"
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#FFFCF8",
                    borderBottom: "1px solid rgba(20, 43, 69, 0.08)",
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 5 } }}>
                        <Box
                            sx={{
                                display: "inline-block",
                                backgroundColor: "#FFD84D",
                                color: "#142B45",
                                px: 2,
                                py: 0.6,
                                borderRadius: "9999px",
                                fontSize: "0.78rem",
                                fontWeight: 900,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                mb: 2.5,
                            }}
                        >
                            THE DIFFERENCE
                        </Box>
                        <Typography
                            variant="h2"
                            sx={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                                fontWeight: 900,
                                lineHeight: 1.05,
                                letterSpacing: "-0.035em",
                                color: "#142B45",
                            }}
                        >
                            Dating platforms evolved.{" "}
                            <Box component="span" sx={{ color: "#2589D8" }}>
                                See how we compare.
                            </Box>
                        </Typography>
                    </Box>

                    {/* Mobile Modern Segmented Comparison Switcher (< 900px) */}
                    <Box sx={{ display: { xs: "block", md: "none" }, px: 0.5, py: 1 }}>
                        <MobileDifferenceSwitch />
                    </Box>

                    {/* Side-by-Side Neo-Brutalist Comparison Cards (Desktop >= 900px) */}
                    <Grid container spacing={4} alignItems="stretch" sx={{ display: { xs: "none", md: "flex" } }}>
                        {/* Traditional Apps Card */}
                        <Grid item xs={12} md={6}>
                            <Paper
                                elevation={0}
                                sx={{
                                    border: "2.5px solid #0D0E15",
                                    borderRadius: "28px",
                                    p: { xs: 2.5, sm: 3.2 },
                                    backgroundColor: "#F3F4F6",
                                    color: "#0D0E15",
                                    height: "100%",
                                    boxShadow: "4px 4px 0px #D1D5DB",
                                }}
                            >
                                <Typography variant="h5" sx={{ fontWeight: 900, fontSize: "1.45rem", mb: 3, opacity: 0.85 }}>
                                    Traditional Dating Apps
                                </Typography>
                                <Stack spacing={2.5}>
                                    {[
                                        "Endless superficial swiping that leads nowhere",
                                        "Awkward text chats that drag on for weeks",
                                        "Catfishing & profiles from 5 years ago",
                                        "Unwanted cold DMs and spam requests",
                                        "Having to give out your personal phone number on day one",
                                    ].map((point, i) => (
                                        <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                                            <CancelRoundedIcon sx={{ color: "#EF4444", fontSize: 22, mt: 0.2 }} />
                                            <Typography sx={{ fontWeight: 600, color: "#4B4E63", fontSize: "0.98rem" }}>
                                                {point}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Stack>
                            </Paper>
                        </Grid>

                        {/* The Engaze Way Card */}
                        <Grid item xs={12} md={6}>
                            <Paper
                                elevation={0}
                                className="neo-card"
                                sx={{
                                    border: "3px solid #0D0E15 !important",
                                    borderRadius: "28px",
                                    p: { xs: 2.5, sm: 3.2 },
                                    backgroundColor: "#FFFFFF",
                                    color: "#0D0E15",
                                    height: "100%",
                                    boxShadow: "6px 6px 0px #0D0E15 !important",
                                }}
                            >
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                    <Typography variant="h5" sx={{ fontWeight: 900, fontSize: "1.5rem", color: "#FD2E7A" }}>
                                        The Engaze Experience
                                    </Typography>
                                    <Box className="sticker-tag" sx={{ backgroundColor: "#FFD233", fontSize: "0.78rem", py: 0.4, px: 1.4 }}>
                                        Next-Gen
                                    </Box>
                                </Box>
                                <Stack spacing={2.5}>
                                    {[
                                        "Immediate 1-on-1 video dates right from your browser",
                                        "Mutual likes only — zero unsolicited messages",
                                        "Encrypted peer-to-peer WebRTC video that is never recorded",
                                        "Complete privacy: test the vibe before giving out your number",
                                        "Strict 18+ adult community with active moderation",
                                    ].map((point, i) => (
                                        <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                                            <CheckCircleRoundedIcon sx={{ color: "#10B981", fontSize: 22, mt: 0.2 }} />
                                            <Typography sx={{ fontWeight: 700, color: "#0D0E15", fontSize: "0.98rem" }}>
                                                {point}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Stack>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>

            </Box>

            {/* ============================================================
                6. SECTION: LIVE 1-ON-1 VIDEO DATING DEEP DIVE
                Highlighting browser-based WebRTC dating mechanics.
                ============================================================ */}
            <Box
                id="video-dating"
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#0D0E15",
                    color: "#FFFFFF",
                    borderBottom: "3px solid #0D0E15",
                }}
            >
                <Container maxWidth="xl">
                    <Grid container spacing={{ xs: 6, md: 8 }} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Box
                                sx={{
                                    display: "inline-block",
                                    backgroundColor: "#7C5CFC",
                                    color: "#FFFFFF",
                                    px: 2,
                                    py: 0.6,
                                    borderRadius: "9999px",
                                    fontSize: "0.78rem",
                                    fontWeight: 900,
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    mb: 2.5,
                                }}
                            >
                                REAL-TIME DATING
                            </Box>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                                    fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                                    fontWeight: 900,
                                    lineHeight: 1.05,
                                    letterSpacing: "-0.035em",
                                    color: "#FFFFFF",
                                    mb: 3,
                                }}
                            >
                                Test the chemistry.{" "}
                                <Box component="span" sx={{ color: "#FD2E7A" }}>
                                    Skip the bad dates.
                                </Box>
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{
                                    fontSize: { xs: "1.05rem", md: "1.18rem" },
                                    color: "#A1A4B8",
                                    lineHeight: 1.65,
                                    fontWeight: 500,
                                    mb: 4.5,
                                }}
                            >
                                A five-minute video date reveals what five hundred text messages never could: their laugh, their real smile, and your natural conversational flow. All without ever leaving your web browser.
                            </Typography>

                            <Stack spacing={2.5} sx={{ mb: 5 }}>
                                {[
                                    { title: "No Phone Number Needed", desc: "Initiate direct video calls with mutual matches right inside the Engaze app." },
                                    { title: "Encrypted & Private", desc: "Peer-to-peer WebRTC connections are direct between browsers and are never recorded." },
                                    { title: "One-Tap Call Controls", desc: "Easily toggle camera, mute microphone, or end the session with a single tap." },
                                ].map((feature, i) => (
                                    <Box key={i} sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                                        <Box
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: "50%",
                                                backgroundColor: "#FD2E7A",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: "#FFFFFF",
                                                flexShrink: 0,
                                                fontWeight: 900,
                                                fontSize: "0.85rem",
                                            }}
                                        >
                                            ✓
                                        </Box>
                                        <Box>
                                            <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", color: "#FFFFFF" }}>
                                                {feature.title}
                                            </Typography>
                                            <Typography sx={{ fontWeight: 500, fontSize: "0.92rem", color: "#9CA3AF" }}>
                                                {feature.desc}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>

                            <Button
                                component={Link}
                                to="/auth"
                                className="pop-pill"
                                variant="contained"
                                sx={{
                                    backgroundColor: "#FD2E7A",
                                    color: "#FFFFFF",
                                    px: 4,
                                    py: 1.6,
                                    fontSize: "1.05rem",
                                    textTransform: "none",
                                    "&:hover": { backgroundColor: "#E61C68" },
                                }}
                            >
                                Try Video Dating Free →
                            </Button>
                        </Grid>

                        {/* Interactive UI Mockup Card */}
                        <Grid item xs={12} md={6}>
                            <Box sx={{ position: "relative", p: 2 }}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        border: "3px solid #2B2D3D",
                                        borderRadius: "32px",
                                        backgroundColor: "#161822",
                                        p: { xs: 3, sm: 4 },
                                        boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                >
                                    {/* Video Stream Preview Frame */}
                                    <Box
                                        sx={{
                                            position: "relative",
                                            width: "100%",
                                            height: { xs: 210, sm: 320 },
                                            borderRadius: "20px",
                                            overflow: "hidden",
                                            border: "2px solid rgba(255, 255, 255, 0.12)",
                                        }}
                                    >
                                        <Box
                                            component="img"
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80"
                                            alt="Live 1-on-1 Video Call Date"
                                            sx={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                            }}
                                        />

                                        {/* Status Tag Overlay */}
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                top: 14,
                                                left: 14,
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: 0.8,
                                                backgroundColor: "rgba(13, 14, 21, 0.75)",
                                                backdropFilter: "blur(10px)",
                                                border: "1px solid rgba(255, 255, 255, 0.2)",
                                                borderRadius: "9999px",
                                                px: 1.5,
                                                py: 0.5,
                                                color: "#FFFFFF",
                                                fontSize: "0.78rem",
                                                fontWeight: 800,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: "50%",
                                                    backgroundColor: "#10B981",
                                                    animation: "radarPulse 2s infinite",
                                                }}
                                            />
                                            <span>LIVE VIBE CHECK • 04:18</span>
                                        </Box>

                                        {/* Floating Call Reaction Bubble */}
                                        <Box
                                            className="pop-bubble"
                                            sx={{
                                                position: "absolute",
                                                bottom: 20,
                                                left: 20,
                                                backgroundColor: "#FFD233",
                                                color: "#0D0E15",
                                            }}
                                        >
                                            <span>"You have the best laugh! 😂"</span>
                                        </Box>
                                    </Box>

                                    {/* Action Bar Beneath Stream */}
                                    <Box
                                        sx={{
                                            mt: 3,
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Box>
                                            <Typography sx={{ fontWeight: 800, fontSize: "1.1rem", color: "#FFFFFF" }}>
                                                Ananya, 24
                                            </Typography>
                                            <Typography sx={{ fontWeight: 500, fontSize: "0.85rem", color: "#9CA3AF" }}>
                                                Mutual Match • Active Now
                                            </Typography>
                                        </Box>

                                        <Stack direction="row" spacing={1.5}>
                                            <Box
                                                sx={{
                                                    width: 44,
                                                    height: 44,
                                                    borderRadius: "50%",
                                                    backgroundColor: "#2B2D3D",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    color: "#FFFFFF",
                                                }}
                                            >
                                                <VideocamRoundedIcon sx={{ fontSize: 20 }} />
                                            </Box>
                                            <Box
                                                sx={{
                                                    width: 44,
                                                    height: 44,
                                                    borderRadius: "50%",
                                                    backgroundColor: "#EF4444",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    color: "#FFFFFF",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                ✕
                                            </Box>
                                        </Stack>
                                    </Box>
                                </Paper>
                            </Box>
                        </Grid>
                    </Grid>
                </Container>

            </Box>

            {/* ============================================================
                7. SECTION: TRUST, SAFETY & COMMUNITY GUIDELINES
                Clear safety pillars, EXIF privacy, and reporting transparency.
                ============================================================ */}
            <Box
                id="safety"
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#FFFCF8",
                    borderBottom: "1px solid rgba(20, 43, 69, 0.08)",
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 5 } }}>
                        <Box
                            sx={{
                                display: "inline-block",
                                backgroundColor: "#10B981",
                                color: "#FFFFFF",
                                px: 2,
                                py: 0.6,
                                borderRadius: "9999px",
                                fontSize: "0.78rem",
                                fontWeight: 900,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                mb: 2.5,
                            }}
                        >
                            TRUST & SAFETY
                        </Box>
                        <Typography
                            variant="h2"
                            sx={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                                fontWeight: 900,
                                lineHeight: 1.05,
                                letterSpacing: "-0.035em",
                                color: "#142B45",
                            }}
                        >
                            Dating should feel exciting.{" "}
                            <Box component="span" sx={{ color: "#2589D8" }}>
                                Never unsafe.
                            </Box>
                        </Typography>
                    </Box>

                    {/* Mobile Modern 2x2 Compact Safety Grid (< 600px) */}
                    <Grid container spacing={1.5} sx={{ display: { xs: "flex", sm: "none" }, mb: 1 }}>
                        {[
                            {
                                icon: <VerifiedUserRoundedIcon sx={{ fontSize: 22, color: "#FD2E7A" }} />,
                                title: "18+ Adult Policy",
                                desc: "Strictly for adults aged 18+. Age verification required during onboarding.",
                            },
                            {
                                icon: <LockOutlinedIcon sx={{ fontSize: 22, color: "#7C5CFC" }} />,
                                title: "GPS EXIF Stripped",
                                desc: "Photo GPS metadata automatically stripped to safeguard your location.",
                            },
                            {
                                icon: <ShieldOutlinedIcon sx={{ fontSize: 22, color: "#10B981" }} />,
                                title: "One-Tap Reporting",
                                desc: "Instant reporting and blocking on profiles and in live video calls.",
                            },
                            {
                                icon: <VideocamRoundedIcon sx={{ fontSize: 22, color: "#24C5F7" }} />,
                                title: "Private Video Dates",
                                desc: "Secure browser video streams without giving out your phone number.",
                            },
                        ].map((card, i) => (
                            <Grid item xs={6} key={i}>
                                <Paper
                                    elevation={0}
                                    className="neo-card"
                                    sx={{
                                        p: 1.8,
                                        backgroundColor: "#FFFFFF",
                                        color: "#0D0E15",
                                        borderRadius: "18px",
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        boxShadow: "3px 3px 0px #0D0E15",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: "12px",
                                            backgroundColor: "#FCEEF2",
                                            border: "2px solid #0D0E15",
                                            boxShadow: "2px 2px 0px #0D0E15",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            mb: 1.2,
                                        }}
                                    >
                                        {card.icon}
                                    </Box>
                                    <Typography variant="h6" sx={{ fontWeight: 900, fontSize: "0.88rem", mb: 0.6, lineHeight: 1.25 }}>
                                        {card.title}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.74rem", color: "#4B4E63", lineHeight: 1.4 }}>
                                        {card.desc}
                                    </Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>

                    {/* Tablet/Desktop Grid Layout (>= 600px) */}
                    <Grid container spacing={3.5} sx={{ display: { xs: "none", sm: "flex" } }}>
                        {[
                            {
                                icon: <VerifiedUserRoundedIcon sx={{ fontSize: 28, color: "#FD2E7A" }} />,
                                title: "Strict 18+ Adult Policy",
                                desc: "Engaze is exclusively for adults aged 18 and older. Age confirmation is required during onboarding to maintain an authentic, mature dating environment.",
                            },
                            {
                                icon: <LockOutlinedIcon sx={{ fontSize: 28, color: "#7C5CFC" }} />,
                                title: "GPS EXIF Data Stripped",
                                desc: "Every profile photo uploaded to Engaze has its location metadata (GPS coordinates) automatically sanitized to safeguard your real-world whereabouts.",
                            },
                            {
                                icon: <ShieldOutlinedIcon sx={{ fontSize: 28, color: "#10B981" }} />,
                                title: "One-Tap Reporting & Blocking",
                                desc: "If someone makes you uncomfortable, reporting and blocking is available directly on member profiles and in live video calls. Moderation acts immediately.",
                            },
                            {
                                icon: <VideocamRoundedIcon sx={{ fontSize: 28, color: "#24C5F7" }} />,
                                title: "No Phone Number Sharing",
                                desc: "Video dates occur over secure peer-to-peer browser streams. You never have to surrender your personal phone number, home address, or social handles.",
                            },
                        ].map((card, i) => (
                            <Grid item xs={12} sm={6} key={i}>
                                <Paper
                                    elevation={0}
                                    className="neo-card"
                                    sx={{
                                        p: { xs: 2.5, sm: 3.2 },
                                        backgroundColor: "#FFFFFF",
                                        color: "#0D0E15",
                                        height: "100%",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 52,
                                            height: 52,
                                            borderRadius: "16px",
                                            backgroundColor: "#FCEEF2",
                                            border: "2px solid #0D0E15",
                                            boxShadow: "2px 2px 0px #0D0E15",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            mb: 2.5,
                                        }}
                                    >
                                        {card.icon}
                                    </Box>
                                    <Typography variant="h5" sx={{ fontWeight: 900, fontSize: "1.35rem", mb: 1.5 }}>
                                        {card.title}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 600, fontSize: "0.95rem", color: "#4B4E63", lineHeight: 1.6 }}>
                                        {card.desc}
                                    </Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Container>

            </Box>

            {/* ============================================================
                8. SECTION: INTERACTIVE FAQ ACCORDION
                Matching Schema.org FAQPage structured data accurately.
                ============================================================ */}
            <Box
                id="faq"
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#FFFFFF",
                    borderBottom: "1px solid rgba(20, 43, 69, 0.08)",
                }}
            >
                <Container maxWidth="md">
                    <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 5 } }}>
                        <Box
                            sx={{
                                display: "inline-block",
                                backgroundColor: "#2589D8",
                                color: "#FFFFFF",
                                px: 2,
                                py: 0.6,
                                borderRadius: "9999px",
                                fontSize: "0.78rem",
                                fontWeight: 900,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                mb: 2.5,
                            }}
                        >
                            FREQUENTLY ASKED
                        </Box>
                        <Typography
                            variant="h2"
                            sx={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.8rem" },
                                fontWeight: 900,
                                lineHeight: 1.05,
                                letterSpacing: "-0.035em",
                                color: "#142B45",
                            }}
                        >
                            Everything you need to know.{" "}
                            <Box component="span" sx={{ color: "#2589D8" }}>
                                No surprises.
                            </Box>
                        </Typography>
                    </Box>

                    <Stack spacing={2.5}>
                        {[
                            {
                                q: "Is Engaze a dating app or dating platform?",
                                a: "Yes! Engaze (engaze.date) is an official modern online dating and live video connections platform. It is built specifically for adult singles to find compatible matches, chat securely, and connect on encrypted 1-on-1 video dates. Engaze is an online dating platform and is not affiliated with engaze.in (an enterprise software consultancy) or mobile productivity apps.",
                            },
                            {
                                q: "What is Engaze?",
                                a: "Engaze is an online dating platform designed for genuine singles. It combines portrait card discovery, real-time mutual chat, and browser-based 1-on-1 video dates to help you discover authentic chemistry without having to exchange phone numbers.",
                            },
                            {
                                q: "How does matching work on Engaze?",
                                a: "Matching is strictly based on mutual opt-in. Both you and another member must like each other before either person can start a conversation or request a video call. This prevents cold messages and unsolicited spam.",
                            },
                            {
                                q: "Does Engaze support live video dating?",
                                a: "Yes. Engaze provides encrypted 1-on-1 WebRTC video dating right in your web browser. You can test real-world chemistry and vibe before deciding whether to exchange phone numbers or social media handles. Video and audio streams are peer-to-peer and are never recorded.",
                            },
                            {
                                q: "Is Engaze free to use?",
                                a: "Yes. Account creation, profile discovery, mutual matching, real-time chat, and 1-on-1 video calls on Engaze are completely free.",
                            },
                            {
                                q: "Who is eligible to join Engaze?",
                                a: "Engaze is strictly reserved for adults aged 18 and older. Age confirmation is required during the onboarding and profile creation process.",
                            },
                            {
                                q: "How do I contact customer support or report an issue?",
                                a: "You can reach customer support at support@engaze.date or send general enquiries to contact@engaze.date. In-app reporting and blocking features are also accessible directly on member profiles and during live calls.",
                            },
                        ].map((faq, i) => (
                            <Accordion
                                key={i}
                                elevation={0}
                                sx={{
                                    border: "2.5px solid #0D0E15 !important",
                                    borderRadius: "20px !important",
                                    boxShadow: "3.5px 3.5px 0px #0D0E15 !important",
                                    backgroundColor: "#FFFFFF",
                                    "&:before": { display: "none" },
                                    overflow: "hidden",
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={<ExpandMoreRoundedIcon sx={{ color: "#0D0E15", fontSize: 26 }} />}
                                    sx={{ px: 3, py: 1.5 }}
                                >
                                    <Typography sx={{ fontWeight: 800, fontSize: { xs: "1.05rem", md: "1.15rem" }, color: "#0D0E15" }}>
                                        {faq.q}
                                    </Typography>
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                                    <Typography sx={{ fontWeight: 500, fontSize: "0.98rem", color: "#4B4E63", lineHeight: 1.65 }}>
                                        {faq.a}
                                    </Typography>
                                </AccordionDetails>
                            </Accordion>
                        ))}
                    </Stack>
                </Container>

            </Box>

            {/* ============================================================
                9. HIGH-IMPACT CTA BANNER
                Bold, electric call to action before the footer.
                ============================================================ */}
            <Box
                component="section"
                sx={{
                    py: { xs: 6, md: 8.5 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                    backgroundColor: "#FFFDF9",
                }}
            >
                <Container maxWidth="lg">
                    <Paper
                        elevation={0}
                        sx={{
                            background: "linear-gradient(135deg, #2589D8 0%, #142B45 100%)",
                            color: "#FFFFFF",
                            borderRadius: { xs: "28px", md: "36px" },
                            boxShadow: "0 16px 40px rgba(37, 137, 216, 0.25)",
                            p: { xs: 3.5, sm: 5, md: 6 },
                            textAlign: "center",
                            position: "relative",
                            overflow: "hidden",
                        }}
                    >
                        <Box
                            sx={{
                                display: "inline-block",
                                backgroundColor: "rgba(255, 255, 255, 0.16)",
                                backdropFilter: "blur(8px)",
                                color: "#FFFFFF",
                                px: 2.2,
                                py: 0.7,
                                borderRadius: "9999px",
                                fontSize: "0.82rem",
                                fontWeight: 900,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                mb: 3,
                                border: "1px solid rgba(255, 255, 255, 0.24)",
                            }}
                        >
                            START TODAY
                        </Box>

                        <Typography
                            variant="h2"
                            sx={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: { xs: "1.85rem", sm: "2.4rem", md: "2.9rem" },
                                fontWeight: 900,
                                lineHeight: 1.05,
                                letterSpacing: "-0.04em",
                                mb: 3,
                            }}
                        >
                            Ready to feel the spark?
                        </Typography>

                        <Typography
                            variant="body1"
                            sx={{
                                fontSize: { xs: "1.05rem", sm: "1.2rem" },
                                fontWeight: 500,
                                maxWidth: 580,
                                mx: "auto",
                                mb: 5,
                                lineHeight: 1.6,
                                color: "rgba(255, 255, 255, 0.90)",
                            }}
                        >
                            Join thousands of genuine singles on Engaze. Mutual likes only, instant browser video vibe checks, and zero paywalls.
                        </Typography>

                        <Button
                            component={Link}
                            to="/auth"
                            variant="contained"
                            sx={{
                                backgroundColor: "#FFFFFF",
                                color: "#142B45",
                                px: { xs: 4, sm: 5.5 },
                                py: { xs: 1.6, sm: 1.9 },
                                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                                fontWeight: 800,
                                textTransform: "none",
                                borderRadius: "9999px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 1.5,
                                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.18)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    backgroundColor: "#F7FAFE",
                                    transform: "translateY(-2px)",
                                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.22)",
                                },
                            }}
                        >
                            <span>Create Free Account</span>
                            <Box
                                component="span"
                                sx={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: "50%",
                                    backgroundColor: "#2589D8",
                                    color: "#FFFFFF",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "1rem",
                                    fontWeight: 900,
                                }}
                            >
                                →
                            </Box>
                        </Button>
                    </Paper>
                </Container>

            </Box>

            {/* ============================================================
                10. FOOTER
                Clean neo-pop footer with legal links, contact, and copyright.
                ============================================================ */}
            <Box
                component="footer"
                sx={{
                    backgroundColor: "#0D0E15",
                    color: "#FFFFFF",
                    borderTop: "3.5px solid #0D0E15",
                    pt: { xs: 8, md: 10 },
                    pb: { xs: 6, md: 8 },
                    px: { xs: 2.5, sm: 4, md: 6 },
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={4} justifyContent="space-between" alignItems="flex-start" sx={{ mb: 6 }}>
                        <Grid item xs={12} md={5}>
                            <Box sx={{ mb: 2 }}>
                                <EngazeLogo size={36} fontSize="1.5rem" textColor="#FFFFFF" />
                            </Box>
                            <Typography sx={{ color: "#9CA3AF", fontSize: "0.95rem", lineHeight: 1.6, maxWidth: 380, mb: 3 }}>
                                Engaze is an online dating and live video connections platform connecting genuine singles through mutual match discovery and encrypted 1-on-1 browser video dates.
                            </Typography>
                            <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 2 }} alignItems={{ xs: "flex-start", sm: "center" }}>
                                <Box
                                    component="a"
                                    href="mailto:support@engaze.date"
                                    sx={{
                                        color: "#2589D8",
                                        fontWeight: 700,
                                        fontSize: "0.9rem",
                                        textDecoration: "none",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 0.8,
                                        wordBreak: "break-all",
                                        "&:hover": { textDecoration: "underline" },
                                    }}
                                >
                                    <SupportAgentRoundedIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                                    <span>support@engaze.date</span>
                                </Box>
                                <Box
                                    component="a"
                                    href="mailto:contact@engaze.date"
                                    sx={{
                                        color: "#FFFFFF",
                                        fontWeight: 700,
                                        fontSize: "0.9rem",
                                        textDecoration: "none",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 0.8,
                                        wordBreak: "break-all",
                                        "&:hover": { textDecoration: "underline" },
                                    }}
                                >
                                    <EmailRoundedIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                                    <span>contact@engaze.date</span>
                                </Box>
                            </Stack>

                            {/* Official Instagram Profile Link */}
                            <Box sx={{ mt: 2.5 }}>
                                <Box
                                    component="a"
                                    href="https://www.instagram.com/engaze.date?vrfl=M3ducDhpNTRhbmRp"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Engaze on Instagram"
                                    sx={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 1,
                                        color: "#FFFFFF",
                                        background: "linear-gradient(45deg, #F58529, #DD2A7B, #8134AF)",
                                        borderRadius: "9999px",
                                        px: 2,
                                        py: 0.8,
                                        fontSize: "0.88rem",
                                        fontWeight: 700,
                                        textDecoration: "none",
                                        boxShadow: "0 2px 10px rgba(221, 42, 123, 0.35)",
                                        transition: "transform 0.2s ease, box-shadow 0.2s ease",
                                        "&:hover": {
                                            transform: "translateY(-1px)",
                                            boxShadow: "0 4px 16px rgba(221, 42, 123, 0.5)",
                                        },
                                    }}
                                >
                                    <InstagramIcon sx={{ fontSize: 20 }} />
                                    <span>Follow @engaze.date</span>
                                </Box>
                            </Box>
                        </Grid>

                        <Grid item xs={6} sm={4} md={2}>
                            <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#FFFFFF", mb: 2 }}>
                                PRODUCT
                            </Typography>
                            <Stack spacing={1.4}>
                                <Box component="a" href="#features" onClick={(e) => { e.preventDefault(); scrollToSection("features"); }} sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Features</Box>
                                <Box component="a" href="#video-dating" onClick={(e) => { e.preventDefault(); scrollToSection("video-dating"); }} sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Live Video</Box>
                                <Box component="a" href="#difference" onClick={(e) => { e.preventDefault(); scrollToSection("difference"); }} sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Why Engaze</Box>
                                <Box component="a" href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection("faq"); }} sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>FAQ</Box>
                            </Stack>
                        </Grid>

                        <Grid item xs={6} sm={4} md={2}>
                            <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#FFFFFF", mb: 2 }}>
                                TRUST & SAFETY
                            </Typography>
                            <Stack spacing={1.4}>
                                <Box component={Link} to="/safety" sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Safety Tips</Box>
                                <Box component={Link} to="/terms" sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Terms of Service</Box>
                                <Box component={Link} to="/privacy" sx={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: "#FFFFFF" } }}>Privacy Policy</Box>
                            </Stack>
                        </Grid>

                        <Grid item xs={12} sm={4} md={3}>
                            <Typography sx={{ fontWeight: 900, fontSize: "0.95rem", color: "#FFFFFF", mb: 2 }}>
                                JOIN THE COMMUNITY
                            </Typography>
                            <Typography sx={{ color: "#9CA3AF", fontSize: "0.88rem", mb: 1.8, lineHeight: 1.5 }}>
                                Free account setup. Zero credit card required. Connect authentically today.
                            </Typography>
                            <Box sx={{ mb: 2.2 }}>
                                <Box
                                    component="a"
                                    href="https://www.instagram.com/engaze.date?vrfl=M3ducDhpNTRhbmRp"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                        color: "#FD79A8",
                                        fontSize: "0.85rem",
                                        fontWeight: 600,
                                        textDecoration: "none",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 0.8,
                                        "&:hover": { textDecoration: "underline", color: "#FFFFFF" },
                                    }}
                                >
                                    <InstagramIcon sx={{ fontSize: 18 }} />
                                    <span>@engaze.date on Instagram</span>
                                </Box>
                            </Box>
                            <Button
                                component={Link}
                                to="/auth"
                                className="pop-pill"
                                variant="contained"
                                sx={{
                                    backgroundColor: "#FD2E7A",
                                    color: "#FFFFFF",
                                    px: 2.8,
                                    py: 1,
                                    fontSize: "0.9rem",
                                    textTransform: "none",
                                    "&:hover": { backgroundColor: "#E61C68" },
                                }}
                            >
                                Get Started Free →
                            </Button>
                        </Grid>
                    </Grid>

                    <Box
                        sx={{
                            pt: 4,
                            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 2,
                            color: "#6B7280",
                            fontSize: "0.85rem",
                        }}
                    >
                        <Typography variant="body2" sx={{ color: "#6B7280", fontSize: "0.85rem" }}>
                            © {new Date().getFullYear()} Engaze. All rights reserved. Strictly 18+ adult dating service.
                        </Typography>
                        <Stack direction="row" spacing={3} alignItems="center">
                            <Box component={Link} to="/privacy" sx={{ color: "#6B7280", textDecoration: "none", "&:hover": { color: "#FFFFFF" } }}>Privacy</Box>
                            <Box component={Link} to="/terms" sx={{ color: "#6B7280", textDecoration: "none", "&:hover": { color: "#FFFFFF" } }}>Terms</Box>
                            <Box component={Link} to="/safety" sx={{ color: "#6B7280", textDecoration: "none", "&:hover": { color: "#FFFFFF" } }}>Safety</Box>
                            <Box
                                component="a"
                                href="https://www.instagram.com/engaze.date?vrfl=M3ducDhpNTRhbmRp"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Engaze on Instagram"
                                sx={{
                                    color: "#9CA3AF",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    transition: "color 0.2s ease, transform 0.2s ease",
                                    "&:hover": { color: "#FD79A8", transform: "scale(1.15)" },
                                }}
                            >
                                <InstagramIcon sx={{ fontSize: 20 }} />
                            </Box>
                        </Stack>
                    </Box>
                </Container>

            </Box>
        </Box>
    );
}
