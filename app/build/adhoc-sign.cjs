// electron-builder afterPack hook: ad-hoc sign the macOS app bundle.
//
// With no Developer ID, electron-builder skips signing entirely, leaving only the
// linker's signature on the main binary and an unsealed bundle. When such an app is
// downloaded (quarantined), Apple Silicon Gatekeeper reports it as "damaged" with no
// way to open it. A full ad-hoc signature seals the bundle, so macOS instead shows the
// normal "unverified developer" prompt, which System Settings > Privacy & Security >
// "Open Anyway" (or right-click > Open) can bypass.
//
// Skipped when a real signing identity is configured (CSC_LINK / CSC_NAME).
const { execFileSync } = require('node:child_process');
const path = require('node:path');

exports.default = async function adhocSign(context) {
  if (context.electronPlatformName !== 'darwin') return;
  if (process.env.CSC_LINK || process.env.CSC_NAME) return;
  const app = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`);
  console.log(`  • ad-hoc signing ${app}`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', '--verbose=2', app], { stdio: 'inherit' });
};
