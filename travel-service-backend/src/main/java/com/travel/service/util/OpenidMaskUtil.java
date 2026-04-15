package com.travel.service.util;

public final class OpenidMaskUtil {

    public static String mask(String openid) {
        if (openid == null || openid.isEmpty()) {
            return "";
        }
        if (openid.length() <= 6) {
            return "****";
        }
        return openid.substring(0, 2) + "****" + openid.substring(openid.length() - 2);
    }

    private OpenidMaskUtil() {}
}
