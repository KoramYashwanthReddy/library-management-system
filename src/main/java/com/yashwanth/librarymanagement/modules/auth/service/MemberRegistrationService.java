package com.yashwanth.librarymanagement.modules.auth.service;

import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberApprovalRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRegistrationRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.MemberRejectionRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.RequestRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.request.VerifyRegistrationOtpRequest;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationOtpVerificationResponse;
import com.yashwanth.librarymanagement.modules.auth.dto.response.RegistrationResponse;

import java.util.UUID;

public interface MemberRegistrationService {
    RegistrationResponse requestOtp(RequestRegistrationOtpRequest request);

    RegistrationOtpVerificationResponse verifyOtp(VerifyRegistrationOtpRequest request);

    RegistrationResponse register(MemberRegistrationRequest request);

    RegistrationResponse approve(UUID userId, MemberApprovalRequest request, String actor);

    RegistrationResponse reject(UUID userId, MemberRejectionRequest request, String actor);
}
