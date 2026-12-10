package com.myxiaoyu.probe;

import android.app.*;
import android.content.Intent;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;

/** Run only on the disposable emulator. Uses synthetic records, never production accounts. */
public final class StorageProbe extends Instrumentation {
    private Bundle args;
    @Override public void onCreate(Bundle args) { this.args = args; start(); }
    private WebView find(View view) {
        if (view instanceof WebView) return (WebView)view;
        if (view instanceof ViewGroup) for (int i=0;i<((ViewGroup)view).getChildCount();i++) { WebView w=find(((ViewGroup)view).getChildAt(i)); if(w!=null)return w; }
        return null;
    }
    private String evaluate(WebView view, String js) throws Exception {
        CountDownLatch done = new CountDownLatch(1); AtomicReference<String> value = new AtomicReference<>();
        runOnMainSync(() -> view.evaluateJavascript(js, result -> { value.set(result); done.countDown(); }));
        if (!done.await(15, TimeUnit.SECONDS)) throw new Exception("JavaScript timed out");
        return value.get();
    }
    private android.view.accessibility.AccessibilityNodeInfo systemNode(String id) throws Exception {
        for (int i=0;i<60;i++) {
            android.view.accessibility.AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null) {
                java.util.List<android.view.accessibility.AccessibilityNodeInfo> nodes=root.findAccessibilityNodeInfosByViewId(id);
                if(!nodes.isEmpty())return nodes.get(0);
            }
            Thread.sleep(100);
        }
        throw new Exception("Missing system control: "+id);
    }
    private void screenshot(String name) throws Exception {
        android.graphics.Bitmap bitmap=getUiAutomation().takeScreenshot();
        if(bitmap==null)throw new Exception("Screenshot unavailable");
        try(java.io.FileOutputStream out=new java.io.FileOutputStream(new java.io.File(getTargetContext().getExternalFilesDir(null),name))) {
            bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG,100,out);
        }
        bitmap.recycle();
    }
    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            Intent intent = new Intent(Intent.ACTION_MAIN).setClassName("com.myxiaoyu.app", "com.myxiaoyu.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Activity activity = startActivitySync(intent);
            AtomicReference<WebView> holder = new AtomicReference<>();
            runOnMainSync(() -> { holder.set(find(activity.getWindow().getDecorView())); WebView.setWebContentsDebuggingEnabled(true); });
            WebView view = holder.get();
            if (view == null) throw new Exception("No WebView");
            boolean seed = "seed".equals(args.getString("mode"));
            boolean legacy = "legacy".equals(args.getString("mode"));
            if (seed || legacy) {
                CountDownLatch loaded = new CountDownLatch(1);
                runOnMainSync(() -> {
                    view.stopLoading();
                    view.setWebViewClient(new WebViewClient() { @Override public void onPageFinished(WebView v,String u){ loaded.countDown(); } });
                    view.loadDataWithBaseURL("https://myxiaoyu.com/", "<html><body>Upgrade fixture</body></html>", "text/html", "UTF-8", "https://myxiaoyu.com/");
                });
                if(!loaded.await(15,TimeUnit.SECONDS)) throw new Exception("Seed page timed out");
            }
            if (seed) {
                evaluate(view, "localStorage.setItem('android_upgrade_probe_v1','story-draft-保留');document.cookie='android_upgrade_probe=kept;path=/;Secure;SameSite=Lax';window.probeDone=false;var r=indexedDB.open('android-upgrade-probe',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>{var t=r.result.transaction('saves','readwrite');t.objectStore('saves').put({text:'synthetic story',turn:7},'story');t.oncomplete=()=>{r.result.close();window.probeDone=true;};};");
                for(int i=0;i<50 && !"true".equals(evaluate(view,"window.probeDone"));i++) Thread.sleep(100);
                if(!"true".equals(evaluate(view,"window.probeDone"))) throw new Exception("Seed database failed");
                runOnMainSync(() -> CookieManager.getInstance().flush());
                result.putString("origin", evaluate(view,"location.origin"));
                result.putString("written", evaluate(view,"localStorage.getItem('android_upgrade_probe_v1')"));
                // Chromium flushes DOM storage asynchronously. Let the old app persist it
                // before instrumentation terminates the process, then cold-read it again.
                Thread.sleep(10000);
                result.putString("seed", "localStorage + IndexedDB + cookie");
            } else {
                String state = "";
                if (!legacy) {
                for(int i=0;i<120;i++) { state=evaluate(view,"JSON.stringify({native:!!window.__XIAOYU_ANDROID__,root:document.getElementById('root')?.children.length||0})"); if(state.contains("true")&&!state.contains("root\\\":0"))break; Thread.sleep(250); }
                if(!state.contains("true")||state.contains("root\\\":0")) throw new Exception("Offline UI failed: " + state);
                }
                String storage=evaluate(view,"localStorage.getItem('android_upgrade_probe_v1')");
                if(!storage.contains("story-draft-保留"))throw new Exception("Local storage changed: " + storage + "; origin=" + evaluate(view,"location.origin"));
                if(!evaluate(view,"document.cookie").contains("android_upgrade_probe=kept"))throw new Exception("Cookie changed");
                evaluate(view,"window.probeValue=null;var r=indexedDB.open('android-upgrade-probe',1);r.onsuccess=()=>{var t=r.result.transaction('saves');var q=t.objectStore('saves').get('story');q.onsuccess=()=>{window.probeValue=q.result; r.result.close();};};");
                String idb="";
                for(int i=0;i<50;i++){idb=evaluate(view,"JSON.stringify(window.probeValue)");if(idb.contains("synthetic story"))break;Thread.sleep(100);}
                if(!idb.contains("synthetic story"))throw new Exception("IndexedDB changed");
                result.putString("upgrade", "PASS: offline React UI, localStorage, cookie, IndexedDB");
                result.putString("state", evaluate(view,"JSON.stringify(window.__XIAOYU_ANDROID__)"));
                result.putString("url", evaluate(view,"location.href"));
                if ("notifyButton".equals(args.getString("mode"))) {
                    evaluate(view,"window.notifyButtonOriginal={fetch:window.fetch,token:localStorage.getItem('cure_app_token')};window.notifyWebCalls=0;window.fetch=async(input)=>{const url=String(input?.url||input);if(url.includes('/push/test'))window.notifyWebCalls++;return new Response(JSON.stringify({success:true,data:url.includes('/subjects')?[]:{proactivePush:true,proactivePushChat:true,proactivePushStory:true}}),{headers:{'content-type':'application/json'}});};localStorage.setItem('cure_app_token','synthetic-notify-button');dispatchEvent(new Event('auth-changed'));document.querySelector('button[aria-label=\"个性化偏好\"]')?.click();");
                    try {
                        boolean found=false;
                        for(int i=0;i<100;i++) {
                            String clicked=evaluate(view,"(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('发一条测试推送'));if(!b)return false;b.scrollIntoView({block:'center'});b.click();return true;})()");
                            if("true".equals(clicked)){found=true;break;}
                            Thread.sleep(100);
                        }
                        if(!found)throw new Exception("Actual test-push button missing");
                        if(!"true".equals(evaluate(view,"!document.body.textContent.includes('先「加到主屏幕」')&&!document.body.textContent.includes('iOS 需')&&document.body.textContent.includes('通过本机系统通知')")))throw new Exception("Android still displays web/iOS notification guidance");
                        android.app.NotificationManager nm=(android.app.NotificationManager)getTargetContext().getSystemService(android.content.Context.NOTIFICATION_SERVICE);
                        boolean notified=false;
                        for(int i=0;i<80;i++) {
                            for(android.service.notification.StatusBarNotification n:nm.getActiveNotifications())if("xiaoyu-test".equals(n.getTag()))notified=true;
                            if(notified)break;
                            Thread.sleep(100);
                        }
                        if(!notified)throw new Exception("Actual button did not post a native notification");
                        if(!"0".equals(evaluate(view,"window.notifyWebCalls")))throw new Exception("Android button called account Web Push");
                        screenshot("notify-button-app.png");
                        getUiAutomation().executeShellCommand("cmd statusbar expand-notifications").close();
                        Thread.sleep(1200);
                        screenshot("notify-button-shade.png");
                        result.putString("notifyButton","PASS: actual Preferences test button posts current-device foreground system notification; zero account Web Push calls");
                    } finally {
                        evaluate(view,"(()=>{const p=window.notifyButtonOriginal;window.fetch=p.fetch;if(p.token===null)localStorage.removeItem('cure_app_token');else localStorage.setItem('cure_app_token',p.token);dispatchEvent(new Event('auth-changed'));})()");
                    }
                }
                if ("notify".equals(args.getString("mode")) || "notifyBlocked".equals(args.getString("mode"))) {
                    android.accessibilityservice.AccessibilityServiceInfo info=getUiAutomation().getServiceInfo();
                    info.flags|=android.accessibilityservice.AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
                    getUiAutomation().setServiceInfo(info);
                    // Only this disposable emulator: synthetic login, all API calls intercepted.
                    evaluate(view,"window.notifyProbeOriginal={fetch:window.fetch,token:localStorage.getItem('cure_app_token'),asked:localStorage.getItem('cure_notify_asked')};window.fetch=async()=>new Response(JSON.stringify({success:true,data:{proactivePush:true,proactivePushChat:true,proactivePushStory:true}}),{headers:{'content-type':'application/json'}});localStorage.setItem('cure_app_token','synthetic-notify-probe');localStorage.removeItem('cure_notify_asked');dispatchEvent(new Event('auth-changed'));");
                    try {
                        if ("notify".equals(args.getString("mode"))) {
                            systemNode("com.android.permissioncontroller:id/permission_allow_button");
                            screenshot("notify-permission-dialog.png");
                            systemNode("com.android.permissioncontroller:id/permission_deny_button").performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK);
                            Thread.sleep(600);
                            evaluate(view,"dispatchEvent(new Event('auth-changed'));dispatchEvent(new Event('xiaoyu:outreach-changed'));");
                            Thread.sleep(800);
                            android.view.accessibility.AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
                            if(root!=null&&!root.findAccessibilityNodeInfosByViewId("com.android.permissioncontroller:id/permission_allow_button").isEmpty())throw new Exception("Repeated automatic permission request");
                            evaluate(view,"XiaoyuHost.postMessage(JSON.stringify({action:'notifyPermission'}))");
                            systemNode("com.android.permissioncontroller:id/permission_allow_button").performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK);
                            for(int i=0;i<60&&!"true".equals(evaluate(view,"__XIAOYU_ANDROID__.notifications==='granted'"));i++)Thread.sleep(100);
                            if(!"true".equals(evaluate(view,"__XIAOYU_ANDROID__.notifications==='granted'")))throw new Exception("Permission result did not reach WebView");
                            result.putString("notify","PASS: first-login automatic system dialog, deny without repeated prompt, manual retry/grant and bridge round trip");
                        } else {
                            systemNode("android:id/button1");
                            screenshot("notify-settings-dialog.png");
                            systemNode("android:id/button1").performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK);
                            android.view.accessibility.AccessibilityNodeInfo root=null;
                            for(int i=0;i<60;i++) {
                                root=getUiAutomation().getRootInActiveWindow();
                                if(root!=null&&String.valueOf(root.getPackageName()).contains("settings"))break;
                                Thread.sleep(100);
                            }
                            if(root==null||!String.valueOf(root.getPackageName()).contains("settings"))throw new Exception("Notification settings did not open");
                            screenshot("notify-system-settings.png");
                            result.putString("notifyBlocked","PASS: permanently blocked permission offers native explanation and opens app notification settings");
                        }
                    } finally {
                        evaluate(view,"(()=>{const p=window.notifyProbeOriginal;window.fetch=p.fetch;for(const [k,v] of [['cure_app_token',p.token],['cure_notify_asked',p.asked]]){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}dispatchEvent(new Event('auth-changed'));})()");
                    }
                }
                if ("client".equals(args.getString("mode"))) {
                    evaluate(view, "window.probeClient=null;navigator.sendBeacon=(url,blob)=>{if(String(url).includes('/api/usage-time/hit'))blob.text().then(s=>window.probeClient=JSON.parse(s));return true;}");
                    Thread.sleep(1500);
                    evaluate(view, "dispatchEvent(new Event('pagehide'))");
                    for (int i=0;i<50;i++) { if ("true".equals(evaluate(view,"window.probeClient?.client==='android-app'&&window.probeClient?.appVersion===window.__XIAOYU_ANDROID__.versionName"))) break; Thread.sleep(100); }
                    if (!"true".equals(evaluate(view,"window.probeClient?.client==='android-app'&&window.probeClient?.appVersion===window.__XIAOYU_ANDROID__.versionName"))) throw new Exception("Native telemetry delivery source/version failed");
                    result.putString("client", "PASS: actual packaged heartbeat beacon identifies android-app and installed release version");
                }
                if ("email".equals(args.getString("mode"))) {
                    evaluate(view, "dispatchEvent(new Event('xiaoyu:need-register'))");
                    for (int i=0;i<100;i++) { if ("true".equals(evaluate(view,"!!document.getElementById('auth-label-email')"))) break; Thread.sleep(100); }
                    String initial = evaluate(view, "(()=>{const e=document.getElementById('auth-label-email');const d=e?.parentElement.querySelector('input[inputmode=url]');return !!e&&e.type==='text'&&e.inputMode==='email'&&d.value==='qq.com'&&!d.placeholder})()");
                    if (!"true".equals(initial)) throw new Exception("Email default/native type failed");
                    evaluate(view, "(()=>{const e=document.getElementById('auth-label-email');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'123456');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
                    Thread.sleep(200);
                    String valid = evaluate(view, "(()=>{const e=document.getElementById('auth-label-email');return e.checkValidity()&&!e.validity.typeMismatch&&e.parentElement.parentElement.parentElement.textContent.includes('✓')})()");
                    if (!"true".equals(valid)) throw new Exception("Email composed/native validity failed");
                    result.putString("email", "PASS: actual Android WebView default qq.com, email keyboard, no type mismatch, complete-email UI validation");
                }
            }
            if (args.containsKey("hold")) Thread.sleep(Long.parseLong(args.getString("hold")));
            finish(Activity.RESULT_OK,result);
        } catch(Throwable e) { result.putString("failure", e.toString()); finish(Activity.RESULT_CANCELED,result); }
    }
}
