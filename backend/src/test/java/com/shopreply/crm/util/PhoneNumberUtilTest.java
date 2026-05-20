package com.shopreply.crm.util;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class PhoneNumberUtilTest {
    @Test
    void normalizesCommonTurkishMobileInputs() {
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("0555 555 55 55")).isEqualTo("905555555555");
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("+90 555 555 55 55")).isEqualTo("905555555555");
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("905555555555")).isEqualTo("905555555555");
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("5551112233")).isEqualTo("905551112233");
    }

    @Test
    void keepsUnknownFormatsAsDigitsOnly() {
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("+49 30 123456")).isEqualTo("4930123456");
        assertThat(PhoneNumberUtil.normalizeTurkishPhone("  ")).isNull();
    }
}
