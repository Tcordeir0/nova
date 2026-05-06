# Changelog

## [2.6.1](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.6.0...v2.6.1) (2026-05-02)


### 🐛 Bug Fixes

* markdown tables, mobile keyboard layout ([9e8174b](https://github.com/Tcordeir0/ai-chat-builder/commit/9e8174b4bb455deedf67735297b42dfab7ac8c66))

## [2.6.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.5.3...v2.6.0) (2026-04-30)


### ✨ Features

* voice mode Cdesi design, finance module v2.7, voice bug fixes ([4352c5e](https://github.com/Tcordeir0/ai-chat-builder/commit/4352c5e46c510c2a2c0e2b545b35b795a1ca01cb))

## [2.5.3](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.5.2...v2.5.3) (2026-04-30)


### 🐛 Bug Fixes

* elimina closure stale em sendMessage que criava nova conversa por mensagem de voz ([1136232](https://github.com/Tcordeir0/ai-chat-builder/commit/1136232d04d49189a7641a23559468445e737891))
* **mobile/voice:** prevent infinite loop when speech recognition fails ([0d23fcb](https://github.com/Tcordeir0/ai-chat-builder/commit/0d23fcb2fd7669884fe662161f74a2d786cda4a4))
* **mobile:** elimina closure stale em sendMessage/handleUpload (mesmo fix do web) ([a3fa3d4](https://github.com/Tcordeir0/ai-chat-builder/commit/a3fa3d4203b83f2801c94a7bc5194c1237e59a4f))
* **pwa:** add purpose maskable and cache logo icons for PWA install ([4621c5d](https://github.com/Tcordeir0/ai-chat-builder/commit/4621c5d41ba64d63c6b0c2d97983adfd0980282f))
* **voice:** elimina loop de feedback TTS→STT e melhora qualidade da voz ([cd915ea](https://github.com/Tcordeir0/ai-chat-builder/commit/cd915ea1ac8d83c93481dcee5b0a6a8dd4726f14))

## [2.5.2](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.5.1...v2.5.2) (2026-04-27)


### 🐛 Bug Fixes

* **voice:** audio beeps, robust TTS, AudioContext safe-close, and conversation continuity ([1cefd4b](https://github.com/Tcordeir0/ai-chat-builder/commit/1cefd4b4d012390ffdf1b7257a7caa87fe091df8))

## [2.5.1](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.5.0...v2.5.1) (2026-04-27)


### 🐛 Bug Fixes

* **voice:** resolve stale closures causing new conversation per message and silent TTS ([9276344](https://github.com/Tcordeir0/ai-chat-builder/commit/927634453ffd5bee73caaa4248893cefe8427edd))

## [2.5.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.4.1...v2.5.0) (2026-04-27)


### ✨ Features

* **mobile/voice:** ChatGPT-style full-screen voice mode with animated orb ([3df8614](https://github.com/Tcordeir0/ai-chat-builder/commit/3df8614e7d80488464a16fe1b57897bc6d319a02))
* **voice:** ChatGPT-style full-screen voice mode with animated orb ([f0083d0](https://github.com/Tcordeir0/ai-chat-builder/commit/f0083d0ee0a81e3c08a6a2d089ee6a4b8f638b3b))

## [2.4.1](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.4.0...v2.4.1) (2026-04-27)


### 🐛 Bug Fixes

* **voice:** prevent AudioContext double-close and voiceModeRef race condition ([fb20396](https://github.com/Tcordeir0/ai-chat-builder/commit/fb20396122a55f9bd35fb5cce5d72a61a6cf04bc))

## [2.4.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.3.0...v2.4.0) (2026-04-27)


### ✨ Features

* **voice:** add silence detection to voice mode (3s auto-stop) ([4ed4080](https://github.com/Tcordeir0/ai-chat-builder/commit/4ed4080f6e570621498ed105f88a6b9bbb8f60f7))

## [2.3.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.2.0...v2.3.0) (2026-04-27)


### ✨ Features

* **voice:** add microphone input to web and mobile ([21b8a83](https://github.com/Tcordeir0/ai-chat-builder/commit/21b8a839a3db25af9412c37e2bca4fced9d89167))

## [2.2.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.1.0...v2.2.0) (2026-04-27)


### ✨ Features

* **ui:** rename app from "Nova IA" to "Nova" across all platforms ([b42d217](https://github.com/Tcordeir0/ai-chat-builder/commit/b42d217cc46241a5fbf79da0d138d61b540c6382))

## [2.1.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v2.0.0...v2.1.0) (2026-04-22)


### ✨ Features

* add iOS app (React Native + Expo) ([14e2938](https://github.com/Tcordeir0/ai-chat-builder/commit/14e29380e7beb68ccb9fc698d6dae372d1c773f2))

## [2.0.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v1.8.0...v2.0.0) (2026-04-22)


### ⚠ BREAKING CHANGES

* autenticação migrada de Supabase Auth para JWT próprio. Sessões existentes são invalidadas — todos os usuários precisam fazer login novamente.

### ✨ Features

* remove Supabase e migrar para backend próprio com JWT ([61a0f36](https://github.com/Tcordeir0/ai-chat-builder/commit/61a0f36e482c124b3483c41710db47b9937054de))

## [1.8.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v1.7.0...v1.8.0) (2026-03-13)


### ✨ Features

* enable multi-user login and default backend settings ([d84b6be](https://github.com/Tcordeir0/ai-chat-builder/commit/d84b6be492dd8663c274376d87e6fab08e85c3eb))


### 🐛 Bug Fixes

* increase PWA cache limit and revert debug login title ([a5a9d0b](https://github.com/Tcordeir0/ai-chat-builder/commit/a5a9d0b062512d0a2d25366079449c3120bda1b1))

## [1.7.0](https://github.com/Tcordeir0/ai-chat-builder/compare/v1.6.0...v1.7.0) (2026-03-13)


### ✨ Features

* add file search and download functionality on chat interface ([a3a7c02](https://github.com/Tcordeir0/ai-chat-builder/commit/a3a7c02f91f2f0d765321e105b1f3714f39edd0b))
* Add forgot password feature to login page ([d0d2300](https://github.com/Tcordeir0/ai-chat-builder/commit/d0d23007cd94abf98f6274321efd249cdcdba2a1))
* autodetect absolute file paths and render interactive file cards ([066e180](https://github.com/Tcordeir0/ai-chat-builder/commit/066e1801b0a01ea0b7e45ef5ff6cd72332c6adc3))
* Create password recovery view and wire up /reset-password route ([a32a5e1](https://github.com/Tcordeir0/ai-chat-builder/commit/a32a5e19ad9133c6ad7f3772ada03e28ca2db6b1))
* implement chat folders, conversation deletion, and new AI thinking animation ([7430976](https://github.com/Tcordeir0/ai-chat-builder/commit/74309767633206b93bdd514885eea768bc0d885a))
* implement multi-file upload and improve CORS error handling ([eac5c8d](https://github.com/Tcordeir0/ai-chat-builder/commit/eac5c8d65eb1e75b4236af3ea17f180cfe544b5c))
* implement premium mobile responsiveness, PWA, and chat history ([aaf8bee](https://github.com/Tcordeir0/ai-chat-builder/commit/aaf8bee8963c8bae87dc784a5b4cea85358164aa))
* implement rate limit cooldown banner with hourglass animation ([db0bf1f](https://github.com/Tcordeir0/ai-chat-builder/commit/db0bf1feca25b477df14133423071b1e37e73967))
* initial commit with premium UI and Supabase auth ([bc4bfe5](https://github.com/Tcordeir0/ai-chat-builder/commit/bc4bfe50411bc8edfd81e5b6d0d067248dde1eae))
* markdown, file previews, voice commands, theme toggle, notifications, and multi-user support ([1a8d7c5](https://github.com/Tcordeir0/ai-chat-builder/commit/1a8d7c537dda0f2d7b54a2c3ba25e2d0a87ee492))


### 🐛 Bug Fixes

* add apple-touch-icon explicitly to index.html for better PWA icon compatibility ([7be44c6](https://github.com/Tcordeir0/ai-chat-builder/commit/7be44c6515606c290adae74ab59fd4a5b6ca9567))
* address accessibility warnings, folder sync issues, and animation colors ([4a27370](https://github.com/Tcordeir0/ai-chat-builder/commit/4a27370682c3fe16d03a80c94734c55d62395053))
* adjust chat container flex centering and overflow ([b5989ff](https://github.com/Tcordeir0/ai-chat-builder/commit/b5989ffae5241d2bb4747cf6a577538c38fbcf1f))
* adjust empty state vertical layout centering ([ade8fec](https://github.com/Tcordeir0/ai-chat-builder/commit/ade8fecbcbb58753a4b27652372918227b3679a8))
* adjust regex to capture whitespace in filenames but stop at the file extension to ignore the trailing sentence ([eff8e71](https://github.com/Tcordeir0/ai-chat-builder/commit/eff8e71a9b0296a28d75a1a6b52816a88f81b643))
* adjust regex to support filenames with spaces ([54ff545](https://github.com/Tcordeir0/ai-chat-builder/commit/54ff54539b9fd2273e68e4bed4e846a84aa8ad2b))
* adjust viewport height and flex containers to fix pc display ([eb7ebd3](https://github.com/Tcordeir0/ai-chat-builder/commit/eb7ebd34bce8f97064308a2e4d477670320962cc))
* better path extraction regex for trailing punctuation ([9da970c](https://github.com/Tcordeir0/ai-chat-builder/commit/9da970c514b5d1226eab713a2ddd30554e447544))
* chat UI desktop right gap and mobile horizontal scroll ([380dc28](https://github.com/Tcordeir0/ai-chat-builder/commit/380dc289798333e724d4c787f7272132525798de))
* close JSX tags appropriately in chat scroll area ([ebad12d](https://github.com/Tcordeir0/ai-chat-builder/commit/ebad12d894f90d8b54efc07e00f2c078f8093703))
* correct useAuth import path in AppSidebar ([997b209](https://github.com/Tcordeir0/ai-chat-builder/commit/997b2095b19dd0f1c2b5d1e92146e3b0963aeac7))
* generate and link compliant PNG PWA icons for iOS/Android apps ([7b6e6c0](https://github.com/Tcordeir0/ai-chat-builder/commit/7b6e6c0b413f2b8738515f24ae41f16c0460382d))
* generate and persist sessionId locally per conversation to maintain webhook context ([c957449](https://github.com/Tcordeir0/ai-chat-builder/commit/c957449525c3cab37486479d36590483124b79ca))
* ignore folders during path extraction and deduplicate json results ([63f107e](https://github.com/Tcordeir0/ai-chat-builder/commit/63f107e99cb1d4e4e005e9f0456f4bdeae9a08fe))
* improve header UI visibility and button clickability ([8e44184](https://github.com/Tcordeir0/ai-chat-builder/commit/8e44184651728154dfc27b3b7b6a5dbcf6c9d6fd))
* make CORS error hint dynamic based on location origin ([a9ded5f](https://github.com/Tcordeir0/ai-chat-builder/commit/a9ded5f639fd264714efe3df6ca04ca4af37bd10))
* move css import to top to fix vite build error ([8efdf45](https://github.com/Tcordeir0/ai-chat-builder/commit/8efdf45a8bea528644eb82066a5c97f36097877c))
* re-center welcome message avoiding layout push ([8b5cea8](https://github.com/Tcordeir0/ai-chat-builder/commit/8b5cea8633685aa0b71e9a79ef0e973f58f801c7))
* Regex explicitly anchors to exactly the file extension, cutting off trailing sentences safely. ([9e3b4a2](https://github.com/Tcordeir0/ai-chat-builder/commit/9e3b4a26151501c2b22435ade2d36a360a6be70e))
* regex to allow spaces in file paths ([7ced04a](https://github.com/Tcordeir0/ai-chat-builder/commit/7ced04a8ad46f9ebac64bd27378a1292660bbb16))
* remove hardcoded manifest.json causing syntax error ([c2b88ce](https://github.com/Tcordeir0/ai-chat-builder/commit/c2b88ceb8469be0b8646245a8f46af310c624f8c))
* revert path extraction to simple regex per user specification ([6b76b3f](https://github.com/Tcordeir0/ai-chat-builder/commit/6b76b3fab23a7cddf68aac6047c926ba1e4c10f0))

## [1.6.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.5.0...vite_react_shadcn_ts-v1.6.0) (2026-03-12)


### ✨ Features

* implement rate limit cooldown banner with hourglass animation ([db0bf1f](https://github.com/Tcordeir0/ai-chat-builder/commit/db0bf1feca25b477df14133423071b1e37e73967))


### 🐛 Bug Fixes

* address accessibility warnings, folder sync issues, and animation colors ([4a27370](https://github.com/Tcordeir0/ai-chat-builder/commit/4a27370682c3fe16d03a80c94734c55d62395053))
* correct useAuth import path in AppSidebar ([997b209](https://github.com/Tcordeir0/ai-chat-builder/commit/997b2095b19dd0f1c2b5d1e92146e3b0963aeac7))

## [1.5.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.4.0...vite_react_shadcn_ts-v1.5.0) (2026-03-12)


### ✨ Features

* implement chat folders, conversation deletion, and new AI thinking animation ([7430976](https://github.com/Tcordeir0/ai-chat-builder/commit/74309767633206b93bdd514885eea768bc0d885a))

## [1.4.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.3.0...vite_react_shadcn_ts-v1.4.0) (2026-03-11)


### ✨ Features

* Add forgot password feature to login page ([d0d2300](https://github.com/Tcordeir0/ai-chat-builder/commit/d0d23007cd94abf98f6274321efd249cdcdba2a1))
* Create password recovery view and wire up /reset-password route ([a32a5e1](https://github.com/Tcordeir0/ai-chat-builder/commit/a32a5e19ad9133c6ad7f3772ada03e28ca2db6b1))


### 🐛 Bug Fixes

* adjust regex to capture whitespace in filenames but stop at the file extension to ignore the trailing sentence ([eff8e71](https://github.com/Tcordeir0/ai-chat-builder/commit/eff8e71a9b0296a28d75a1a6b52816a88f81b643))
* chat UI desktop right gap and mobile horizontal scroll ([380dc28](https://github.com/Tcordeir0/ai-chat-builder/commit/380dc289798333e724d4c787f7272132525798de))
* Regex explicitly anchors to exactly the file extension, cutting off trailing sentences safely. ([9e3b4a2](https://github.com/Tcordeir0/ai-chat-builder/commit/9e3b4a26151501c2b22435ade2d36a360a6be70e))
* remove hardcoded manifest.json causing syntax error ([c2b88ce](https://github.com/Tcordeir0/ai-chat-builder/commit/c2b88ceb8469be0b8646245a8f46af310c624f8c))

## [1.3.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.2.0...vite_react_shadcn_ts-v1.3.0) (2026-03-11)


### ✨ Features

* autodetect absolute file paths and render interactive file cards ([066e180](https://github.com/Tcordeir0/ai-chat-builder/commit/066e1801b0a01ea0b7e45ef5ff6cd72332c6adc3))


### 🐛 Bug Fixes

* add apple-touch-icon explicitly to index.html for better PWA icon compatibility ([7be44c6](https://github.com/Tcordeir0/ai-chat-builder/commit/7be44c6515606c290adae74ab59fd4a5b6ca9567))
* adjust regex to support filenames with spaces ([54ff545](https://github.com/Tcordeir0/ai-chat-builder/commit/54ff54539b9fd2273e68e4bed4e846a84aa8ad2b))
* better path extraction regex for trailing punctuation ([9da970c](https://github.com/Tcordeir0/ai-chat-builder/commit/9da970c514b5d1226eab713a2ddd30554e447544))
* generate and link compliant PNG PWA icons for iOS/Android apps ([7b6e6c0](https://github.com/Tcordeir0/ai-chat-builder/commit/7b6e6c0b413f2b8738515f24ae41f16c0460382d))
* generate and persist sessionId locally per conversation to maintain webhook context ([c957449](https://github.com/Tcordeir0/ai-chat-builder/commit/c957449525c3cab37486479d36590483124b79ca))
* ignore folders during path extraction and deduplicate json results ([63f107e](https://github.com/Tcordeir0/ai-chat-builder/commit/63f107e99cb1d4e4e005e9f0456f4bdeae9a08fe))
* regex to allow spaces in file paths ([7ced04a](https://github.com/Tcordeir0/ai-chat-builder/commit/7ced04a8ad46f9ebac64bd27378a1292660bbb16))
* revert path extraction to simple regex per user specification ([6b76b3f](https://github.com/Tcordeir0/ai-chat-builder/commit/6b76b3fab23a7cddf68aac6047c926ba1e4c10f0))

## [1.2.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.1.0...vite_react_shadcn_ts-v1.2.0) (2026-03-11)


### ✨ Features

* add file search and download functionality on chat interface ([a3a7c02](https://github.com/Tcordeir0/ai-chat-builder/commit/a3a7c02f91f2f0d765321e105b1f3714f39edd0b))


### 🐛 Bug Fixes

* make CORS error hint dynamic based on location origin ([a9ded5f](https://github.com/Tcordeir0/ai-chat-builder/commit/a9ded5f639fd264714efe3df6ca04ca4af37bd10))

## [1.1.0](https://github.com/Tcordeir0/ai-chat-builder/compare/vite_react_shadcn_ts-v1.0.0...vite_react_shadcn_ts-v1.1.0) (2026-03-10)


### ✨ Features

* implement multi-file upload and improve CORS error handling ([eac5c8d](https://github.com/Tcordeir0/ai-chat-builder/commit/eac5c8d65eb1e75b4236af3ea17f180cfe544b5c))
* implement premium mobile responsiveness, PWA, and chat history ([aaf8bee](https://github.com/Tcordeir0/ai-chat-builder/commit/aaf8bee8963c8bae87dc784a5b4cea85358164aa))
* initial commit with premium UI and Supabase auth ([bc4bfe5](https://github.com/Tcordeir0/ai-chat-builder/commit/bc4bfe50411bc8edfd81e5b6d0d067248dde1eae))


### 🐛 Bug Fixes

* adjust chat container flex centering and overflow ([b5989ff](https://github.com/Tcordeir0/ai-chat-builder/commit/b5989ffae5241d2bb4747cf6a577538c38fbcf1f))
* adjust empty state vertical layout centering ([ade8fec](https://github.com/Tcordeir0/ai-chat-builder/commit/ade8fecbcbb58753a4b27652372918227b3679a8))
* adjust viewport height and flex containers to fix pc display ([eb7ebd3](https://github.com/Tcordeir0/ai-chat-builder/commit/eb7ebd34bce8f97064308a2e4d477670320962cc))
* close JSX tags appropriately in chat scroll area ([ebad12d](https://github.com/Tcordeir0/ai-chat-builder/commit/ebad12d894f90d8b54efc07e00f2c078f8093703))
* improve header UI visibility and button clickability ([8e44184](https://github.com/Tcordeir0/ai-chat-builder/commit/8e44184651728154dfc27b3b7b6a5dbcf6c9d6fd))
* move css import to top to fix vite build error ([8efdf45](https://github.com/Tcordeir0/ai-chat-builder/commit/8efdf45a8bea528644eb82066a5c97f36097877c))
* re-center welcome message avoiding layout push ([8b5cea8](https://github.com/Tcordeir0/ai-chat-builder/commit/8b5cea8633685aa0b71e9a79ef0e973f58f801c7))

## 1.0.0 (2026-03-10)


### ✨ Features

* implement premium mobile responsiveness, PWA, and chat history ([aaf8bee](https://github.com/Tcordeir0/ai-chat-builder/commit/aaf8bee8963c8bae87dc784a5b4cea85358164aa))
* initial commit with premium UI and Supabase auth ([bc4bfe5](https://github.com/Tcordeir0/ai-chat-builder/commit/bc4bfe50411bc8edfd81e5b6d0d067248dde1eae))


### 🐛 Bug Fixes

* adjust chat container flex centering and overflow ([b5989ff](https://github.com/Tcordeir0/ai-chat-builder/commit/b5989ffae5241d2bb4747cf6a577538c38fbcf1f))
* adjust empty state vertical layout centering ([ade8fec](https://github.com/Tcordeir0/ai-chat-builder/commit/ade8fecbcbb58753a4b27652372918227b3679a8))
* adjust viewport height and flex containers to fix pc display ([eb7ebd3](https://github.com/Tcordeir0/ai-chat-builder/commit/eb7ebd34bce8f97064308a2e4d477670320962cc))
* close JSX tags appropriately in chat scroll area ([ebad12d](https://github.com/Tcordeir0/ai-chat-builder/commit/ebad12d894f90d8b54efc07e00f2c078f8093703))
* improve header UI visibility and button clickability ([8e44184](https://github.com/Tcordeir0/ai-chat-builder/commit/8e44184651728154dfc27b3b7b6a5dbcf6c9d6fd))
* move css import to top to fix vite build error ([8efdf45](https://github.com/Tcordeir0/ai-chat-builder/commit/8efdf45a8bea528644eb82066a5c97f36097877c))
* re-center welcome message avoiding layout push ([8b5cea8](https://github.com/Tcordeir0/ai-chat-builder/commit/8b5cea8633685aa0b71e9a79ef0e973f58f801c7))
