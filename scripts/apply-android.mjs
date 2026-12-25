import fs from "fs"; import path from "path";
const root="android/app/src/main";
const pkg=path.join(root,"java/com/rawnaq/gallery");
fs.mkdirSync(pkg,{recursive:true});
fs.copyFileSync("native/RawnaqNativePlugin.java", path.join(pkg,"RawnaqNativePlugin.java"));
// Register plugin in MainActivity
let main=path.join(pkg,"MainActivity.java");
let code=fs.readFileSync(main,"utf8");
if(!code.includes("RawnaqNativePlugin")){
  code=code.replace("public class MainActivity extends BridgeActivity {",
   "public class MainActivity extends BridgeActivity {\n    @Override public void onCreate(android.os.Bundle s){ registerPlugin(RawnaqNativePlugin.class); super.onCreate(s); }");
  fs.writeFileSync(main,code);
}
// Permissions + label
let man=path.join(root,"AndroidManifest.xml"); let m=fs.readFileSync(man,"utf8");
const perms=`<uses-permission android:name="android.permission.READ_MEDIA_IMAGES"/>
<uses-permission android:name="android.permission.READ_MEDIA_VIDEO"/>
<uses-permission android:name="android.permission.READ_MEDIA_VISUAL_USER_SELECTED"/>
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32"/>
<uses-permission android:name="android.permission.USE_BIOMETRIC"/>
<uses-permission android:name="android.permission.CAMERA"/>`;
if(!m.includes("READ_MEDIA_IMAGES")) m=m.replace(/<application/, perms+"\n    <application");
m=m.replace(/android:label="[^"]*"/,'android:label="رَوْنَق RAWNAQ"');
fs.writeFileSync(man,m);
// Biometric dependency
let gradle="android/app/build.gradle"; let g=fs.readFileSync(gradle,"utf8");
g=g.replace(/versionName\s+"[^"]*"/, 'versionName "12.0.0"');
g=g.replace(/versionCode\s+\d+/, "versionCode 12");
if(!g.includes("androidx.biometric")) g=g.replace(/dependencies \{/,'dependencies {\n    implementation "androidx.biometric:biometric:1.1.0"');
fs.writeFileSync(gradle,g);
console.log("Android native layer applied");
