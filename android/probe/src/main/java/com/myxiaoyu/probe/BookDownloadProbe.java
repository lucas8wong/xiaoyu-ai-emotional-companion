package com.myxiaoyu.probe;

import android.app.*;
import android.content.Intent;
import android.os.Bundle;
import android.view.accessibility.AccessibilityNodeInfo;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

/** Isolated emulator only: replaces HTTPS transport with synthetic file bytes. Never shipped. */
public final class BookDownloadProbe extends Instrumentation {
    private static String type, name;
    @Override public void onCreate(Bundle args) { start(); }
    private AccessibilityNodeInfo node(String id) throws Exception {
        for(int i=0;i<100;i++) {
            AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null) { java.util.List<AccessibilityNodeInfo> found=root.findAccessibilityNodeInfosByViewId(id); for(AccessibilityNodeInfo item:found) if(!id.equals("android:id/title") || "android.widget.EditText".contentEquals(item.getClassName())) return item; }
            Thread.sleep(100);
        }
        throw new Exception("Missing picker control: "+id);
    }
    @Override public void onStart() {
        Bundle result=new Bundle();
        try {
            URL.setURLStreamHandlerFactory(protocol -> !protocol.equals("https") ? null : new URLStreamHandler() {
                @Override protected URLConnection openConnection(URL url) {
                    return new HttpURLConnection(url) {
                        public void connect() {} public void disconnect() {} public boolean usingProxy(){return false;}
                        public int getResponseCode(){return 200;}
                        public String getContentType(){return type;}
                        public String getHeaderField(String key){return key.equalsIgnoreCase("Content-Disposition") ? "attachment; filename*=UTF-8''"+name : null;}
                        public InputStream getInputStream(){return new ByteArrayInputStream(("synthetic "+name+" 中文").getBytes(StandardCharsets.UTF_8));}
                    };
                }
            });
            Activity activity=startActivitySync(new Intent(Intent.ACTION_MAIN).setClassName("com.myxiaoyu.app","com.myxiaoyu.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            java.lang.reflect.Method save=activity.getClass().getDeclaredMethod("saveBookDownload",String.class);save.setAccessible(true);
            for(String extension:new String[]{"html","txt","pdf"}) {
                type=extension.equals("pdf")?"application/pdf":extension.equals("html")?"text/html":"text/plain";
                name="xiaoyu-export-"+System.currentTimeMillis()+"."+extension;
                runOnMainSync(()->{try{save.invoke(activity,"https://myxiaoyu.com/download/story-book/"+"a".repeat(64));}catch(Exception e){throw new RuntimeException(e);}});
                AccessibilityNodeInfo filename=node("android:id/title");
                for(int retry=0;retry<100&&!name.equals(String.valueOf(filename.getText()));retry++){Thread.sleep(100);filename=node("android:id/title");}
                if(!name.equals(String.valueOf(filename.getText())))throw new Exception("Wrong filename: "+filename.getText()+" expected "+name);
                node("android:id/button1").performAction(AccessibilityNodeInfo.ACTION_CLICK);
                Thread.sleep(1200);
                java.lang.reflect.Field pending=activity.getClass().getDeclaredField("pendingImage");pending.setAccessible(true);
                if(pending.get(activity)!=null)throw new Exception("Save callback not received");
                result.putString(extension,name);
            }
            result.putString("exports","PASS: HTML TXT PDF system save picker and write callback");
        } catch(Throwable e) {result.putString("failure",e.toString());}
        finish(Activity.RESULT_OK,result);
    }
}
