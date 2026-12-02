export { describeCli, isDescribedCommandName } from "./cli-describe.js";

export type { CliDescription, DescribedCommand, DescribedField } from "./cli-types.js";

export {
  buildDebugCommand,
  captureDebugConsole,
  captureDebugConsoleEffect,
  runDebugCommand,
  runDebugCommandEffect,
} from "./debug.js";

export type {
  DebugCommandResult,
  DebugConsoleCapture,
  RokuDebugCommand,
  RokuDebugPort,
} from "./debug.js";

export { ecpPort, fetchEcpTextEffect, postEcpEffect } from "./ecp.js";

export {
  DebugPortUnavailable,
  EcpHttpError,
  EcpPathError,
  EcpTransportError,
  InvalidInput,
  MissingPassword,
  MissingTarget,
  PackageZipError,
  RokuInstallerHttpError,
  RokuInstallerTransportError,
  ScreenshotCaptureError,
  UnexpectedRokitFailure,
  WaitTimeout,
} from "./errors.js";

export type { EcpError, RokitError } from "./errors.js";

export {
  collectSnapshot,
  collectSnapshotEffect,
  partialObservationMetadata,
  writeProof,
  writeProofEffect,
} from "./proof.js";

export type { Observation, ProofArtifact, ProofBundle, RokitSnapshot } from "./proof.js";

export {
  assertMediaPlayerContainer,
  assertMediaPlayerContainerEffect,
  assertSceneGraphNode,
  assertSceneGraphNodeEffect,
  checkDevice,
  checkDeviceEffect,
  captureScreenshot,
  captureScreenshotEffect,
  createPackageZip,
  deleteInstalledChannel,
  deleteInstalledChannelEffect,
  discoverRokuDevices,
  discoverRokuDevicesEffect,
  getDeviceInfo,
  getDeviceInfoEffect,
  installPackage,
  installPackageEffect,
  isActiveMediaPlayerState,
  launchApp,
  launchAppEffect,
  packageChannel,
  pressKey,
  pressKeyEffect,
  queryActiveApp,
  queryActiveAppEffect,
  queryEcp,
  queryEcpEffect,
  queryMediaPlayer,
  queryMediaPlayerEffect,
  queryMediaPlayerSafe,
  queryMediaPlayerSafeEffect,
  queryMediaPlayerXml,
  queryMediaPlayerXmlEffect,
  queryMediaPlayerXmlSafe,
  queryMediaPlayerXmlSafeEffect,
  querySceneGraph,
  querySceneGraphEffect,
  querySceneGraphNode,
  querySceneGraphNodeEffect,
  readMediaPlayerContainer,
  readMediaPlayerInfo,
  readMediaPlayerPositionMs,
  readMediaPlayerState,
  takeScreenshot,
  takeScreenshotEffect,
  validateEcpPath,
  validateRemoteKey,
  waitForActiveApp,
  waitForActiveAppEffect,
  waitForMediaPlayerState,
  waitForMediaPlayerStateEffect,
  waitForSceneGraphAssertion,
  waitForSceneGraphAssertionEffect,
  waitForSceneGraphNode,
  waitForSceneGraphNodeEffect,
} from "./roku.js";

export type {
  DeviceSummary,
  DiscoveredRokuDevice,
  MediaPlayerInfo,
  MediaPlayerState,
  PackageFileContent,
  PackageFileOverride,
  PackageResult,
  PackageZipOptions,
  PackageZipResult,
  RemoteKey,
  RetryOptions,
  RokuContext,
  SceneGraphAssertion,
  SceneGraphSource,
  ScreenshotCaptureOptions,
  WaitForSceneGraphAssertionOptions,
} from "./roku.js";

export {
  assertNamedNodeSize,
  assertNamedNode,
  assertNamedNodeState,
  assertNamedNodeText,
  assertNamedNodeTranslation,
  assertSceneGraphNumberNear,
  escapeXmlAttribute,
  isCompleteSceneGraph,
  isNamedNodeVisible,
  parseSceneGraphNumberList,
  readNamedNodeAttribute,
  readNamedNodeAttributes,
  readNamedNodeBounds,
  readNamedNodeNumber,
  readNamedNodeTranslation,
  readSceneGraphFailure,
  readSceneGraphStatus,
  sceneGraphContainsText,
} from "./scenegraph.js";

export type {
  NodeExpectation,
  NodeState,
  SceneGraphBounds,
  SceneGraphPoint,
  SceneGraphStatus,
} from "./scenegraph.js";

export { readActiveApp, readXmlAttribute, readXmlTag } from "./xml.js";

export type { ActiveApp } from "./xml.js";
