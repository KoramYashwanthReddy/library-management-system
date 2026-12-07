package com.yashwanth.librarymanagement.modules.digitallibrary.drm;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import org.springframework.stereotype.Component;

@Component
public class NoDrmProvider implements DrmProvider {
    @Override
    public String issueAccessToken(DigitalLibraryAsset digitalAsset, Member member, String operation) {
        String token = digitalAsset.getId() + ":" + member.getId() + ":" + operation;
        return Base64.getUrlEncoder().withoutPadding().encodeToString(token.getBytes(StandardCharsets.UTF_8));
    }
}
