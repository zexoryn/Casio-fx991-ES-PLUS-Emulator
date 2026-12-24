# Cross-platform packaging

Electron builds Windows NSIS installers, macOS DMGs, and Linux AppImage/DEB packages. Capacitor builds an Android debug APK.

## Automated release

The GitHub Actions workflow `.github/workflows/build-release.yml` runs when a tag beginning with `v` is pushed, or manually from Actions. It builds on matching GitHub-hosted operating systems and attaches the installers to the GitHub Release.

To publish version 1.0.0, create and push tag `v1.0.0` after the workflow is on the default branch. Debug APKs are suitable for testing, not Play Store publication. Production Android releases need a securely managed signing key. macOS artifacts are not notarized by default.
