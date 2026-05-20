package com.shopreply.crm.util;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class TemplateRenderer {
    private static final Pattern VARIABLE_PATTERN = Pattern.compile("\\{\\{\\s*([a-zA-Z0-9_]+)\\s*}}");

    private TemplateRenderer() {
    }

    public static String render(String body, Map<String, String> variables) {
        if (body == null) {
            return "";
        }

        Matcher matcher = VARIABLE_PATTERN.matcher(body);
        StringBuffer rendered = new StringBuffer();
        while (matcher.find()) {
            String variableName = matcher.group(1);
            if (variables.containsKey(variableName)) {
                matcher.appendReplacement(rendered, Matcher.quoteReplacement(valueOrEmpty(variables.get(variableName))));
            } else {
                matcher.appendReplacement(rendered, Matcher.quoteReplacement(matcher.group(0)));
            }
        }
        matcher.appendTail(rendered);
        return rendered.toString();
    }

    private static String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }
}
