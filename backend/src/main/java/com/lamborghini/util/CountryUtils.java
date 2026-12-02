package com.lamborghini.util;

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


}