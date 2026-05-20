package com.shopreply.crm.util;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public final class WhatsAppLinkUtil {
    private WhatsAppLinkUtil() {
    }

    public static String buildWaMeLink(String phoneNumber, String message) {
        String normalizedPhone = PhoneNumberUtil.normalizeTurkishPhone(phoneNumber);
        if (normalizedPhone == null || normalizedPhone.isBlank()) {
            return null;
        }
        String encodedMessage = URLEncoder.encode(message == null ? "" : message, StandardCharsets.UTF_8)
                .replace("+", "%20");
        return "https://wa.me/" + normalizedPhone + "?text=" + encodedMessage;
    }
}
