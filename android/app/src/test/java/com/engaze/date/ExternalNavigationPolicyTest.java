package com.engaze.date;

import org.junit.Test;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class ExternalNavigationPolicyTest {
    @Test
    public void permitsHttpsDownloadAndRedirectUrls() {
        assertTrue(ExternalNavigationPolicy.isHttps("https://example.test/releases/app.apk"));
        assertTrue(ExternalNavigationPolicy.isHttps("HTTPS://example.test/path?file=app.apk"));
    }

    @Test
    public void rejectsUnsupportedSchemesAndAmbiguousAuthorities() {
        assertFalse(ExternalNavigationPolicy.isHttps(null));
        assertFalse(ExternalNavigationPolicy.isHttps("http://example.test/file.apk"));
        assertFalse(ExternalNavigationPolicy.isHttps("file:///download/app.apk"));
        assertFalse(ExternalNavigationPolicy.isHttps("https:///missing-host"));
        assertFalse(ExternalNavigationPolicy.isHttps("https://user@example.test/file.apk"));
    }
}
