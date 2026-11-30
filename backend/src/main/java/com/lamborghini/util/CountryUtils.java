package com.lamborghini.utils;

import java.util.Arrays;
import java.util.Locale;

public class CountryUtils {

    // chuyển tên quốc gia tiếng Anh thành mã ISO
    public static String getCountryCode(String countryName) {

        if (countryName == null || countryName.isBlank()) {
            return null;
        }

        return Arrays.stream(Locale.getISOCountries())
                .filter(code -> {
                    Locale locale = new Locale("", code);

                    String englishName =
                            locale.getDisplayCountry(Locale.ENGLISH);

                    return countryName.trim()
                            .equalsIgnoreCase(englishName);
                })
                .findFirst()
                .orElse(null);
    }

    public static String getCountryCodeFromLocale(String localeTag) {

        if (localeTag == null || localeTag.isBlank()) {
            return "VN"; // quốc gia mặc định
        }

        Locale locale = Locale.forLanguageTag(localeTag);

        String countryCode = locale.getCountry();

        if (countryCode.isBlank()) {
            return "VN";
        }

        // kiểm tra mã quốc gia có hợp lệ theo ISO hay không
        if (!Arrays.asList(Locale.getISOCountries()).contains(countryCode)) {
            return "VN";
        }

        return countryCode;
    }

}