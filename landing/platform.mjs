export const version = '0.1.9'
export const repository = 'https://github.com/itskabanov/tinyvoice'
export const release = repository + '/releases/tag/v' + version
export function packagesFor(version) {
  return [
    ['macOS', 'AppleLogo', 'Apple Silicon', 'DMG', 'TinyVoice_' + version + '_aarch64.dmg'],
    ['Windows', 'WindowsLogo', 'x64', 'EXE', 'TinyVoice_' + version + '_x64-setup.exe'],
    ['Windows', 'WindowsLogo', 'x64', 'ZIP', 'TinyVoice_' + version + '_x64-portable.zip'],
    ['Linux', 'LinuxLogo', 'x64', 'AppImage', 'TinyVoice_' + version + '_amd64.AppImage'],
    ['Linux', 'LinuxLogo', 'x64', 'DEB', 'TinyVoice_' + version + '_amd64.deb'],
    ['Linux', 'LinuxLogo', 'x64', 'RPM', 'TinyVoice-' + version + '-1.x86_64.rpm'],
  ].map(([system, icon, cpu, type, file]) => ({
    system,
    icon,
    cpu,
    type,
    href: repository + '/releases/download/v' + version + '/' + file,
  }))
}

export const installers = packagesFor(version)

export function platform(browser, hints = {}) {
  const { userAgentData: data, platform: legacy, userAgent: ua, maxTouchPoints: touch } = browser
  const description = [data?.platform, legacy, ua].join(' ')
  if (data?.mobile || /Android|iOS|iPhone|iPad|iPod|Mobile|CrOS|Chrome OS/i.test(description))
    return null
  const arch = hints.architecture || data?.architecture || ''
  if ((hints.bitness || data?.bitness) === '32') return null
  if (/Macintosh|MacIntel|MacOS|Mac OS|MacArm/i.test(description)) {
    return touch > 1 || (arch && !/arm/i.test(arch)) ? null : installers[0]
  }
  if ((arch && !/x86|amd64/i.test(arch)) || /arm|aarch|i[3-6]86|riscv|ppc64/i.test(description))
    return null
  if (/Windows|Win32|Win64/i.test(description)) return installers[1]
  if (/Linux/i.test(description)) return installers.find((pkg) => pkg.type === 'AppImage')
  return null
}
