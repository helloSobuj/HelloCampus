# HelloCampus

Bangladesh-focused multi-tenant school management SaaS. Official domain: hellocampus.com.bd.

**Status:** School Admin and Super Admin visual baselines are approved. The Principal, Teacher and Class Teacher dashboards are ready for Lead Engineer review on the academic feature branch. Android native build and device testing remain pending SDK setup.

## Start here
1. Read [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md), [context](docs/context.md), [ROADMAP.md](ROADMAP.md), [TASKS.md](TASKS.md), [Design.md](docs/Design.md).
2. Review [DECISIONS.md](DECISIONS.md) and [PROGRESS.md](PROGRESS.md).
3. Clone the private repository and start a [development session log](logs/README.md) with your coding agent.
4. Do only the assigned task; use a feature branch and report evidence for review.

## Engineering references
- [PRD](docs/PRD.md)
- [MODULES](docs/MODULES.md)
- [ARCHITECTURE](docs/ARCHITECTURE.md)
- [DATABASE](docs/DATABASE.md)
- [SECURITY](docs/SECURITY.md)
- [PLUGIN](docs/PLUGIN.md)
- [pluginSDK](docs/pluginSDK.md)
- [OPTIMIZATION](docs/OPTIMIZATION.md)
- [TESTING](docs/TESTING.md)

GitHub is the canonical source for code, docs and decisions. Historical Lovable instructions are archived and non-authoritative. Original logo: [assets/HelloCampus.svg](assets/HelloCampus.svg).

Frontend first, dashboards before public websites. No real data or live service integration before owner approval.

## Local development

Use Node.js 24 and npm 11. The scaffold was verified with Node.js 24.19.0 and npm 11.17.0.

```sh
npm ci
npm run dev
```

Open the School Admin demo, Super Admin demo or component showcase. Use Account → Switch demo role to select a synthetic workspace. The school selector is available inside school workspaces. The language button switches between English and Bangla. [School Admin](http://localhost:5173/demo/school-admin) · [Super Admin](http://localhost:5173/superadmin) · [Showcase](http://localhost:5173/showcase)

The academic dashboards share fixture records within each school and keep demo changes for the current browser session. [Principal](http://localhost:5173/demo/principal) · [Teacher](http://localhost:5173/demo/teacher) · [Class Teacher](http://localhost:5173/demo/class-teacher)

```sh
npm run typecheck
npm run lint
npm test
npm audit
npm run build
npm run preview
```

The production preview defaults to [port 4173](http://localhost:4173/demo/school-admin). The build writes to `dist/`.

## Android demo

```sh
npm run android:sync
```

This builds the web app and syncs `dist/` into the checked-in Capacitor Android project. The temporary application ID is `bd.com.hellocampus.demo`. Native compilation requires Android Studio with a compatible JDK and Android SDK Platform 36. With those installed, open `android/` in Android Studio or run the Gradle wrapper with `:app:assembleDebug` from that directory. See [Capacitor Android environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup).
