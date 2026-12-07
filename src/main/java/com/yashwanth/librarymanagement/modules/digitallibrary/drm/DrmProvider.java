package com.yashwanth.librarymanagement.modules.digitallibrary.drm;

import com.yashwanth.librarymanagement.modules.digitallibrary.entity.DigitalLibraryAsset;
import com.yashwanth.librarymanagement.modules.member.entity.Member;

public interface DrmProvider {
    String issueAccessToken(DigitalLibraryAsset digitalAsset, Member member, String operation);
}
