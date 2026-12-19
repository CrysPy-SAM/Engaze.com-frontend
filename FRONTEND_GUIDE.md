# Engaze frontend

One React 18 application serves the web client and the Capacitor 8 Android app. It uses React Router 7, Material UI and Emotion, Axios, Socket.IO Client and browser WebRTC APIs. React Scripts builds the web bundle into `build/`.

## Start the web app

Use Node.js 22.x and npm from this directory. Start the backend first and confirm that its `/readyz` endpoint returns HTTP 200.

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `REACT_APP_API_URL=http://localhost:8000` for local development. For Google login, set `REACT_APP_GOOGLE_CLIENT_ID` to the web client ID accepted by the backend. Restart `npm start` after environment changes. Open [localhost:3000](http://localhost:3000).

### Which backend receives requests?

[environment.js](src/environment.js) removes trailing slashes and uses this order.

1. A nonempty `REACT_APP_API_URL` supplied at build time wins on all platforms. Use the server origin without `/api/v1`.
2. With no override, detected Capacitor/mobile runtimes and nonlocal browser hosts select the configured Render URL.
3. Local browser hosts such as `localhost`, `127.0.0.1` and `0.0.0.0` otherwise use `http://localhost:8000`.

The Axios client adds `/api/v1`. Socket.IO connects to the server origin. A browser opened through a LAN IP can select Render by default. Set an explicit development URL when testing from a second device. Values embedded in the client bundle are public. Keep database credentials, signing secrets and service accounts out of React environment variables.

## Application structure

[index.js](src/index.js) mounts [App.js](src/App.js). The app composes [theme.js](src/theme.js), BrowserRouter, AuthProvider and DirectCallProvider. Route modules load through React lazy imports and Suspense. The app-level call modal lets an incoming call appear while the user is on another page.

| Browser path | Implementation | Purpose |
| --- | --- | --- |
| `/` | [landing](src/pages/landing.jsx) | Entry page |
| `/privacy`, `/terms`, `/safety` | [privacy](src/pages/privacy.jsx), [terms](src/pages/terms.jsx), [safety](src/pages/safety.jsx) | Public information and safety resources |
| `/auth`, `/setup-username` | [authentication](src/pages/authentication.jsx), [setupUsername](src/pages/setupUsername.jsx) | Registration, login, Google sign-in and username setup |
| `/home`, `/profile` | [home](src/pages/home.jsx), [profile](src/pages/profile.jsx) | Member entry, profile details, photos and settings |
| `/discovery` | [discovery](src/pages/discovery.jsx) | Profile feed, preferences and swipes |
| `/search`, `/matches` | [search](src/pages/search.jsx), [matches](src/pages/matches.jsx) | Find people, manage requests and open matches |
| `/chat`, `/chat/:conversationId` | [chat](src/pages/chat.jsx) | Conversation list, selected thread, read state and Mini Dates |
| `/calls` | [calls](src/pages/calls.jsx) | Paginated history, missed calls and video filter |
| `/random-video`, `/random-call` | [randomVideo](src/pages/randomVideo.jsx) | Two paths to the same queue and video experience |
| Other paths | [NotFound](src/pages/NotFound.jsx) | Unknown route fallback |

[withAuth.jsx](src/utils/withAuth.jsx) waits for session loading, redirects signed-out visitors to `/auth` and redirects accounts with incomplete usernames to `/setup-username`. Home, discovery, search, matches, chat, random video and profile use the wrapper. Calls exports its page directly and uses authenticated API methods. The backend checks permissions and dating eligibility separately.

## State and feature flows

### Accounts and requests

[AuthContext.jsx](src/contexts/AuthContext.jsx) owns the Axios client, token, user data and shared API methods. On reload it reads `token` from local storage and requests `GET /users/profile/me`. Session generation and token checks prevent stale responses from replacing a newer session. When troubleshooting sign-in, distinguish a rejected session from an unreachable API. Check the profile response and username flag before changing redirects.

For a new API operation, follow nearby context methods for authorization and error handling. For a new page, create the module under `src/pages`, register it in App.js, choose the appropriate guard and add navigation in [Navbar.jsx](src/components/Navbar.jsx) if needed.

### Profiles and matching

- [photoUpload.js](src/utils/photoUpload.js) requests upload authorization, sends the binary to the supplied destination and confirms the upload with the backend. Use the returned photos array to refresh the profile. If the binary transfer succeeds but the picture is missing, inspect the confirmation response.
- Discovery swipes and explicit requests from search are separate paths to matching. When a match opens, use the conversation associated with the match. The URL parameter on the chat page is a conversation ID.
- [SafetyActionModal.jsx](src/components/SafetyActionModal.jsx) provides safety actions. After a block or unmatch, verify that cached lists and an already-open thread reflect the changed relationship.

### Reliable chat

```mermaid
sequenceDiagram
    participant UI as Chat page
    participant API as Socket.IO / REST
    participant DB as MongoDB
    UI->>API: chat:join with conversationId
    UI->>UI: Add pending message with clientTempId
    UI->>API: chat:send with content and clientTempId
    API->>DB: Store or find existing message
    alt Acknowledgement received
        API-->>UI: Acknowledge send
    else Acknowledgement times out
        UI->>API: POST messages with same clientTempId
        API-->>UI: Return persisted message
    end
```

The page maintains its own socket, timers and pending items. A `chat:new-message` event may arrive before the acknowledgement. Preserve the temporary ID during retry and reconcile the server message with the pending row. Check [chatHelpers.js](src/utils/chatHelpers.js) and [presenceFormatters.js](src/utils/presenceFormatters.js) when changing thread rendering. Test reopening the thread after deletion and reconnecting while a message is pending.

### Direct video, Mini Dates and random video

| Responsibility | Where to look |
| --- | --- |
| Direct call socket, incoming invitations, acceptance, signaling and cleanup | [DirectCallContext.jsx](src/contexts/DirectCallContext.jsx) |
| In-call controls and media display | [DirectVideoCallModal.jsx](src/components/DirectVideoCallModal.jsx) |
| Offer/answer negotiation, ICE configuration and diagnostics | [directCallNegotiation.js](src/utils/directCallNegotiation.js), [iceConfigCache.js](src/utils/iceConfigCache.js), [webrtcDiagnostics.js](src/utils/webrtcDiagnostics.js) |
| Invitation controls, lobby and timed call | [MiniDateCard.jsx](src/components/MiniDateCard.jsx), chat page and direct call context |
| Queue, consent, local media, peer connection and next partner | [randomVideo.jsx](src/pages/randomVideo.jsx) |

For random video, trace `random:matched`, both participants’ consent, `random:both-consented`, media readiness and `random:media-start`. When leaving or switching partners, verify that the previous camera and microphone tracks stop and late signals cannot affect the next call.

If ringing works but video fails, check device permissions, the authenticated `/api/v1/webrtc/ice-servers` request, ICE connection state and TURN connectivity. Test across two networks. A same-network test can miss relay issues.

## Android and web builds

Run `npm run build` for web deployment. [vercel.json](vercel.json) defines cache headers and a rewrite to `/index.html`. On another host, verify that refreshing a nested URL such as `/chat/:conversationId` still loads the app.

For Android use Java 21 as in the [APK workflow](.github/workflows/build-apk.yml), an Android SDK and the included Gradle wrapper. [Capacitor configuration](capacitor.config.json) sets application ID `com.engaze.date`, web directory `build` and cleartext traffic off. Select a reachable HTTPS API before building. On a physical phone, localhost refers to the phone.

```powershell
npm run build
npx cap sync android
Set-Location android
.\gradlew.bat assembleDebug
```

Check `android/app/build/outputs/apk/debug/` for the debug APK. Repeat build and sync after web changes. For release signing and Firebase configuration, review [app/build.gradle](android/app/build.gradle) and the release workflow.

Native integration lives in [com/engaze/date](android/app/src/main/java/com/engaze/date). Start with `MainActivity.java` for WebView integration, `EngazeFirebaseMessagingService.java` for push delivery and `CallActionReceiver.java` for notification actions. [AppUpdateChecker.jsx](src/components/AppUpdateChecker.jsx) reads the backend app-version manifest. On a device, check foreground and background calls, notification actions, logout and the installed version against that manifest.

## Tests

Run these from the frontend root. The first command executes the full Jest suite once. The others focus on chat and calling.

```powershell
npm test -- --watchAll=false --runInBand
npm test -- --watchAll=false --runInBand chatReliability chatPresence chatDeletion
npm test -- --watchAll=false --runInBand directCallNegotiation directVideoCall randomVideo.lifecycle
```

Other useful suites cover AuthContext, username setup, profile uploads, matching consent, notification sync, Mini Dates and app updates. Pair automated checks with two independent browser profiles and a real Android device for permissions, background delivery and media behavior.
