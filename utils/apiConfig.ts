import Constants from "expo-constants";

function getHost(value: unknown): string | undefined {
  if (value == null) {
    return undefined;
  }

  const raw = String(value).trim();
  if (!raw) {
    return undefined;
  }

  const withoutProtocol = raw.replace(/^.*?:\/\//, "");
  const hostPort = withoutProtocol.split("/")[0];
  const host = hostPort.split(":")[0].trim();

  return host || undefined;
}

const hostCandidates = [
  getHost(Constants.manifest?.debuggerHost),
  getHost(Constants.manifest2?.hostUri),
  getHost(Constants.platform?.hostUri),
  getHost(Constants.expoConfig?.hostUri),
];

const apiHost = hostCandidates.find(Boolean) ?? "192.168.150.100";

const resolvedHost =
  (apiHost === "localhost" || apiHost === "127.0.0.1") &&
  Boolean(Constants.platform?.android)
    ? "10.0.2.2"
    : apiHost;

// Use the Expo host information when available so the phone can reach your local dev machine.
export const API_BASE = `http://${resolvedHost}/mood_diary_api`;
