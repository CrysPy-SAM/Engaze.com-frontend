package com.engaze.date;

import java.net.URI;
import java.net.URISyntaxException;

final class ExternalNavigationPolicy {
    private ExternalNavigationPolicy() {}

    static boolean isHttps(String url) {
        if (url == null) return false;
        try {
            URI uri = new URI(url);
            return "https".equalsIgnoreCase(uri.getScheme())
                && uri.getHost() != null && uri.getRawUserInfo() == null;
        } catch (URISyntaxException ignored) {
            return false;
        }
    }
}
