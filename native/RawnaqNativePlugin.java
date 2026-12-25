package com.rawnaq.gallery;
import android.Manifest; import android.content.ContentUris; import android.database.Cursor;
import android.net.Uri; import android.os.Build; import android.provider.MediaStore;
import androidx.biometric.BiometricManager; import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray; import com.getcapacitor.JSObject; import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall; import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin; import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.concurrent.Executor;

@CapacitorPlugin(name="RawnaqNative", permissions={
  @Permission(alias="images", strings={Manifest.permission.READ_MEDIA_IMAGES}),
  @Permission(alias="video", strings={Manifest.permission.READ_MEDIA_VIDEO}),
  @Permission(alias="selected", strings={"android.permission.READ_MEDIA_VISUAL_USER_SELECTED"}),
  @Permission(alias="storage", strings={Manifest.permission.READ_EXTERNAL_STORAGE})
})
public class RawnaqNativePlugin extends Plugin {
  @PluginMethod public void getMedia(PluginCall call){
    if(!hasMediaPermission()){
      String[] aliases = Build.VERSION.SDK_INT>=34
        ? new String[]{"images","video","selected"} : new String[]{"images","video"};
      if(Build.VERSION.SDK_INT>=33) requestPermissionForAliases(aliases, call, "mediaPerms");
      else requestPermissionForAlias("storage", call, "mediaPerms");
      return;
    }
    loadMedia(call);
  }
  private boolean hasMediaPermission(){
    if(Build.VERSION.SDK_INT>=34){
      return getPermissionState("images")==com.getcapacitor.PermissionState.GRANTED ||
        getPermissionState("video")==com.getcapacitor.PermissionState.GRANTED ||
        getPermissionState("selected")==com.getcapacitor.PermissionState.GRANTED;
    }
    if(Build.VERSION.SDK_INT>=33){
      return getPermissionState("images")==com.getcapacitor.PermissionState.GRANTED ||
        getPermissionState("video")==com.getcapacitor.PermissionState.GRANTED;
    }
    return getPermissionState("storage")==com.getcapacitor.PermissionState.GRANTED;
  }
  @PermissionCallback private void mediaPerms(PluginCall call){
    if(hasMediaPermission()) loadMedia(call);
    else call.reject("صلاحية الوصول إلى الصور والفيديوهات غير ممنوحة");
  }
  private void loadMedia(PluginCall call){
    int limit = call.getInt("limit", 500);
    JSArray items = new JSArray();
    query(items, MediaStore.Images.Media.EXTERNAL_CONTENT_URI, "image", limit);
    query(items, MediaStore.Video.Media.EXTERNAL_CONTENT_URI, "video", limit);
    JSObject ret = new JSObject(); ret.put("items", items); call.resolve(ret);
  }
  private void query(JSArray items, Uri base, String type, int limit){
    String[] proj = {MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME,
      MediaStore.MediaColumns.DATE_ADDED, MediaStore.MediaColumns.BUCKET_DISPLAY_NAME};
    try(Cursor c = getContext().getContentResolver().query(base, proj, null, null,
        MediaStore.MediaColumns.DATE_ADDED+" DESC")){
      if(c==null) return; int n=0;
      while(c.moveToNext() && n<limit){
        long id=c.getLong(0);
        JSObject o=new JSObject();
        o.put("id", type+id);
        o.put("uri", ContentUris.withAppendedId(base,id).toString());
        o.put("name", c.getString(1)); o.put("date", c.getLong(2));
        o.put("bucket", c.getString(3)); o.put("type", type);
        items.put(o); n++;
      }
    }catch(Exception ignored){}
  }
  @PluginMethod public void authenticate(PluginCall call){
    Executor ex = ContextCompat.getMainExecutor(getContext());
    BiometricPrompt prompt = new BiometricPrompt(getActivity(), ex,
      new BiometricPrompt.AuthenticationCallback(){
        public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r){
          JSObject o=new JSObject(); o.put("ok",true); call.resolve(o); }
        public void onAuthenticationError(int code, CharSequence msg){ call.reject(msg.toString()); }
      });
    prompt.authenticate(new BiometricPrompt.PromptInfo.Builder()
      .setTitle("رَوْنَق").setSubtitle("تأكيد الهوية")
      .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK |
        BiometricManager.Authenticators.DEVICE_CREDENTIAL).build());
  }
}
