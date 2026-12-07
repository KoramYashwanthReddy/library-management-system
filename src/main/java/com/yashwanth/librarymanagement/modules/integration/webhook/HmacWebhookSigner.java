package com.yashwanth.librarymanagement.modules.integration.webhook;

import com.yashwanth.librarymanagement.modules.integration.exception.IntegrationException;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

@Service
public class HmacWebhookSigner implements WebhookSigner {
    @Override
    public String sign(String secret, String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return "sha256=" + HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IntegrationException("Unable to sign webhook payload");
        }
    }
}
