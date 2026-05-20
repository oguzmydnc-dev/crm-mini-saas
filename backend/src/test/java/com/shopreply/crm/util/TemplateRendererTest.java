package com.shopreply.crm.util;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;

class TemplateRendererTest {
    @Test
    void replacesKnownVariablesAndKeepsUnknownVariablesVisible() {
        String rendered = TemplateRenderer.render(
                "Merhaba {{customerName}}, {{orderCode}} hazır. {{unknown}}",
                Map.of("customerName", "Ayşe", "orderCode", "ORD-000001"));

        assertThat(rendered).isEqualTo("Merhaba Ayşe, ORD-000001 hazır. {{unknown}}");
    }

    @Test
    void emptyValuesDoNotCrashRendering() {
        String rendered = TemplateRenderer.render(
                "Adres: {{deliveryAddress}}",
                Map.of("deliveryAddress", ""));

        assertThat(rendered).isEqualTo("Adres: ");
    }
}
