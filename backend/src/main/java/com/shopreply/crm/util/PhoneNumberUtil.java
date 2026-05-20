package com.shopreply.crm.util;

public final class PhoneNumberUtil {
    private PhoneNumberUtil() {
    }

    public static String normalizeTurkishPhone(String input) {
        if (input == null || input.isBlank()) {
            return null;
        }

        String digits = input.replaceAll("\\D", "");
        if (digits.isBlank()) {
            return null;
        }

        if (digits.startsWith("0090") && digits.length() == 14) {
            digits = digits.substring(2);
        }

        if (digits.startsWith("90") && digits.length() == 12) {
            return digits;
        }

        if (digits.startsWith("0") && digits.length() == 11) {
            return "90" + digits.substring(1);
        }

        if (digits.startsWith("5") && digits.length() == 10) {
            return "90" + digits;
        }

        return digits;
    }
}
