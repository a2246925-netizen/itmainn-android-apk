import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidResDir = path.join(root, 'android', 'app', 'src', 'main', 'res');
const rawDir = path.join(androidResDir, 'raw');
const audioSrcDir = path.join(root, 'public', 'audio');
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const stringsPath = path.join(androidResDir, 'values', 'strings.xml');

if (!fs.existsSync(manifestPath)) {
  console.error('Android project not found. Run `npx cap add android` first.');
  process.exit(1);
}

// 1. Copy recorded male Arabic dhikr MP3 tones into res/raw/
fs.mkdirSync(rawDir, { recursive: true });
for (const file of ['subhanallah.mp3', 'alhamdulillah.mp3', 'salawat.mp3']) {
  const src = path.join(audioSrcDir, file);
  const dest = path.join(rawDir, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing audio asset: ${src}`);
  }
  fs.copyFileSync(src, dest);
}
console.log('Copied male dhikr MP3 tones to android/app/src/main/res/raw/');

// 2. Ensure required background exact-alarm permissions in AndroidManifest.xml
let manifest = fs.readFileSync(manifestPath, 'utf8');
const requiredPermissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
];

for (const perm of requiredPermissions) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '<application',
      `    <uses-permission android:name="${perm}" />\n\n    <application`
    );
  }
}
fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Updated AndroidManifest.xml permissions for offline background alarms.');

// 3. Ensure Arabic app name
if (fs.existsSync(stringsPath)) {
  let stringsXml = fs.readFileSync(stringsPath, 'utf8');
  stringsXml = stringsXml.replace(
    /<string name="app_name">[^<]*<\/string>/,
    '<string name="app_name">اطمئنّ</string>'
  );
  stringsXml = stringsXml.replace(
    /<string name="title_activity_main">[^<]*<\/string>/,
    '<string name="title_activity_main">اطمئنّ</string>'
  );
  fs.writeFileSync(stringsPath, stringsXml, 'utf8');
  console.log('Updated Android app name to اطمئنّ.');
}
