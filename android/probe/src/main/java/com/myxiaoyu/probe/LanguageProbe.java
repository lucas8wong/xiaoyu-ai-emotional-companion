package com.myxiaoyu.probe;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.os.Bundle;
import android.os.LocaleList;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebView;
import androidx.core.app.LocaleManagerCompat;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONObject;

/** Only the disposable, offline emulator; never install this probe on a user's phone. */
public final class LanguageProbe extends Instrumentation {
    private Bundle arguments;
    @Override public void onCreate(Bundle args) { arguments = args; start(); }

    private WebView find(View view) {
        if (view instanceof WebView) return (WebView)view;
        if (view instanceof ViewGroup) for (int i=0;i<((ViewGroup)view).getChildCount();i++) {
            WebView result=find(((ViewGroup)view).getChildAt(i)); if(result!=null)return result;
        }
        return null;
    }
    private String evaluate(WebView view, String script) throws Exception {
        CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> result=new AtomicReference<>();
        runOnMainSync(()->view.evaluateJavascript(script,value->{result.set(value);latch.countDown();}));
        if(!latch.await(15,TimeUnit.SECONDS))throw new Exception("JavaScript timed out");
        return result.get();
    }
    private void systemLocale(String tag) throws Exception {
        getUiAutomation().adoptShellPermissionIdentity("android.permission.CHANGE_CONFIGURATION", "android.permission.WRITE_SETTINGS");
        Object manager=ActivityManager.class.getDeclaredMethod("getService").invoke(null);
        Configuration configuration=new Configuration(Resources.getSystem().getConfiguration());
        configuration.setLocales(new LocaleList(Locale.forLanguageTag(tag)));
        Configuration.class.getField("userSetLocale").setBoolean(configuration,true);
        manager.getClass().getMethod("updatePersistentConfiguration",Configuration.class).invoke(manager,configuration);
        for(int i=0;i<150;i++) {
            if(LocaleManagerCompat.getSystemLocales(getTargetContext()).get(0).toLanguageTag().equalsIgnoreCase(tag))return;
            Thread.sleep(100);
        }
        throw new Exception("System locale did not change to "+tag);
    }
    @Override public void onStart() {
        Bundle result=new Bundle();
        try {
            String tag=arguments.getString("locale","en-US"), expected=arguments.getString("expected","en");
            systemLocale(tag);
            String app=arguments.getString("appLocale","");
            getTargetContext().getSystemService(android.app.LocaleManager.class).setApplicationLocales(app.isEmpty()?LocaleList.getEmptyLocaleList():new LocaleList(Locale.forLanguageTag(app)));
            Activity activity=startActivitySync(new Intent(Intent.ACTION_MAIN).setClassName("com.myxiaoyu.app","com.myxiaoyu.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            AtomicReference<WebView> holder=new AtomicReference<>();runOnMainSync(()->holder.set(find(activity.getWindow().getDecorView())));
            WebView view=holder.get();if(view==null)throw new Exception("WebView unavailable");
            for(int i=0;i<200&&!"true".equals(evaluate(view,"window.__xiaoyuAppReady===true"));i++)Thread.sleep(100);
            if(!"true".equals(evaluate(view,"window.__xiaoyuAppReady===true")))throw new Exception("Initial offline UI did not boot");
            if(!"true".equals(evaluate(view,"window.__XIAOYU_TEST_RUN__==='android-system-language-20261031'")))throw new Exception("QA provenance missing");
            String preference=arguments.getString("preference","auto");
            evaluate(view,"localStorage.setItem('cure_lang',"+JSONObject.quote(preference)+");document.cookie='cure_lang="+preference+";path=/;Secure;SameSite=Lax';");
            runOnMainSync(()->{CookieManager.getInstance().flush();view.reload();});
            for(int i=0;i<200;i++) {
                if("true".equals(evaluate(view,"window.__xiaoyuAppReady===true"))&&JSONObject.quote(expected).equals(evaluate(view,"document.documentElement.lang")))break;
                Thread.sleep(100);
            }
            String actual=evaluate(view,"document.documentElement.lang");
            if(!JSONObject.quote(expected).equals(actual))throw new Exception("Wrong UI language "+actual+" expected "+expected);
            if(!JSONObject.quote(preference).equals(evaluate(view,"localStorage.getItem('cure_lang')")))throw new Exception("Language preference rewritten");
            result.putString("system",LocaleManagerCompat.getSystemLocales(getTargetContext()).toLanguageTags());
            result.putString("native",evaluate(view,"JSON.stringify(window.__XIAOYU_ANDROID__.systemLanguages)"));
            result.putString("webview",evaluate(view,"JSON.stringify(navigator.languages)"));
            result.putString("language",actual);result.putString("preference",preference);result.putString("appOverride",app);
            result.putString("upgradeDraft",evaluate(view,"localStorage.getItem('android_upgrade_probe_v1')"));
            android.graphics.Bitmap bitmap=getUiAutomation().takeScreenshot();
            if(bitmap!=null)try(java.io.FileOutputStream out=new java.io.FileOutputStream(new java.io.File(getTargetContext().getExternalFilesDir(null),"system-language-"+tag+"-"+preference+".png"))){bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG,100,out);bitmap.recycle();}
            result.putString("result","PASS");finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            java.io.StringWriter trace=new java.io.StringWriter();failure.printStackTrace(new java.io.PrintWriter(trace));
            result.putString("failure",trace.toString());finish(Activity.RESULT_CANCELED,result);
        }
    }
}
