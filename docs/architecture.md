# Architecture

`rokit` exposes generic Roku harness primitives as both a CLI and a TypeScript library backed by Effect programs.

```mermaid
flowchart LR
  subgraph Entry["Entry points"]
    Cli["CLI (src/rokit.ts, src/cli*.ts)"]
    Lib["Library API (src/index.ts)"]
  end

  subgraph Core["Effect primitives"]
    Ecp["ECP, SceneGraph, media player (src/ecp.ts, src/scenegraph.ts, src/media-player.ts)"]
    Installer["Developer installer and screenshots (src/installer.ts, src/screenshot.ts, src/digest-auth.ts)"]
    Debug["Debug sockets (src/debug.ts)"]
    Packaging["ZIP packaging and device info (src/package-zip.ts, src/device.ts)"]
    Proof["Snapshots and proof bundles (src/proof.ts, src/observation.ts)"]
  end

  subgraph External["External boundaries"]
    EcpPort["Roku ECP HTTP (:8060)"]
    DevPort["Roku Developer Installer Digest Auth (:80)"]
    DbgPort["Roku debug TCP (:8080, :8085)"]
    Local["Consumer .rokit/ env and artifacts"]
  end

  Cli & Lib --> Core
  Ecp --> EcpPort
  Installer --> DevPort & Local
  Debug --> DbgPort & Local
  Packaging --> EcpPort & Local
  Proof --> Ecp & Installer & Local
```

- **Library vs CLI boundary:** [`src/index.ts`](https://github.com/putdotio/rokit/blob/main/src/index.ts) exports generic primitives only; [`src/cli.ts`](https://github.com/putdotio/rokit/blob/main/src/cli.ts) parses flags via `effect/cli` and dispatches to those helpers.
- **Native vs `roku-deploy`:** native code owns developer installs, screenshots, and ZIP packaging; `roku-deploy` remains only for `device-info` and `rokudeploy.json` file-rule compatibility.
- **Third-party notices:** [`docs/third-party-notices.md`](./third-party-notices.md) tracks bundled `jpeg-js` notices.
