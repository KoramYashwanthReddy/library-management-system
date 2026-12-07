package com.yashwanth.librarymanagement.modules.member.service.impl;

import com.yashwanth.librarymanagement.common.enums.UserStatus;
import com.yashwanth.librarymanagement.modules.auth.entity.AuthUser;
import com.yashwanth.librarymanagement.modules.auth.repository.AuthUserRepository;
import com.yashwanth.librarymanagement.modules.member.dto.request.CreateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.RenewMembershipRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberRequest;
import com.yashwanth.librarymanagement.modules.member.dto.request.UpdateMemberStatusRequest;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.MemberStatisticsResponse;
import com.yashwanth.librarymanagement.modules.member.dto.response.PagedMemberResponse;
import com.yashwanth.librarymanagement.modules.member.entity.Member;
import com.yashwanth.librarymanagement.modules.member.entity.MemberType;
import com.yashwanth.librarymanagement.modules.member.entity.MembershipStatus;
import com.yashwanth.librarymanagement.modules.member.exception.InvalidMembershipException;
import com.yashwanth.librarymanagement.modules.member.exception.MemberNotFoundException;
import com.yashwanth.librarymanagement.modules.member.mapper.MemberMapper;
import com.yashwanth.librarymanagement.modules.member.repository.MemberRepository;
import com.yashwanth.librarymanagement.modules.member.service.MemberService;
import com.yashwanth.librarymanagement.modules.member.specification.MemberSpecifications;
import com.yashwanth.librarymanagement.modules.member.util.MembershipCodeGenerator;
import com.yashwanth.librarymanagement.modules.member.util.MembershipRules;
import com.yashwanth.librarymanagement.modules.member.validator.MemberValidator;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {
    private final MemberRepository memberRepository;
    private final AuthUserRepository authUserRepository;
    private final MemberMapper mapper;
    private final MemberValidator validator;

    @Override
    @Transactional
    public MemberResponse register(CreateMemberRequest request, String actor) {
        LocalDate startDate = request.membershipStartDate() == null ? LocalDate.now() : request.membershipStartDate();
        LocalDate expiryDate = request.membershipExpiryDate() == null
                ? startDate.plus(MembershipRules.defaultMembershipDuration(request.memberType()))
                : request.membershipExpiryDate();
        validator.validateMembershipDates(startDate, expiryDate);
        validator.validateUniqueEmailForCreate(request.email());
        String membershipNumber = nextUniqueMembershipNumber(request.memberType());
        String memberCode = nextUniqueMemberCode(request.memberType());
        Member member = Member.builder()
                .membershipNumber(membershipNumber)
                .memberCode(memberCode)
                .user(resolveUser(request.userId()))
                .memberType(request.memberType())
                .firstName(normalizeRequired(request.firstName()))
                .middleName(normalize(request.middleName()))
                .lastName(normalizeRequired(request.lastName()))
                .gender(request.gender())
                .dateOfBirth(request.dateOfBirth())
                .email(request.email().trim().toLowerCase())
                .phoneNumber(normalize(request.phoneNumber()))
                .alternatePhone(normalize(request.alternatePhone()))
                .address(normalize(request.address()))
                .city(normalize(request.city()))
                .state(normalize(request.state()))
                .country(normalize(request.country()))
                .postalCode(normalize(request.postalCode()))
                .department(normalize(request.department()))
                .course(normalize(request.course()))
                .yearSemester(normalize(request.yearSemester()))
                .employeeId(normalize(request.employeeId()))
                .admissionNumber(normalize(request.admissionNumber()))
                .membershipStartDate(startDate)
                .membershipExpiryDate(expiryDate)
                .maximumBorrowLimit(request.maximumBorrowLimit() == null
                        ? MembershipRules.defaultBorrowLimit(request.memberType()) : request.maximumBorrowLimit())
                .currentBorrowCount(request.currentBorrowCount() == null ? 0 : request.currentBorrowCount())
                .outstandingFineAmount(request.outstandingFineAmount() == null
                        ? BigDecimal.ZERO : request.outstandingFineAmount())
                .status(request.status() == null ? MembershipStatus.ACTIVE : request.status())
                .photoUrl(normalize(request.photoUrl()))
                .remarks(normalize(request.remarks()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        memberRepository.save(member);
        log.info("Member Registered id={} membershipNumber={} actor={}", member.getId(), member.getMembershipNumber(),
                actor);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedMemberResponse search(String query, String department, String course, MembershipStatus status,
            MemberType memberType, Boolean includeDeleted, Pageable pageable) {
        var page = memberRepository.findAll(MemberSpecifications.search(query, department, course, status, memberType,
                includeDeleted), pageable).map(mapper::toResponse);
        return new PagedMemberResponse(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                page.getTotalPages(), page.isFirst(), page.isLast());
    }

    @Override
    @Transactional(readOnly = true)
    public MemberResponse get(UUID id) {
        return mapper.toResponse(findActive(id));
    }

    @Override
    @Transactional
    public MemberResponse getOwnProfile(String username) {
        return mapper.toResponse(findOrCreateOwnMember(username));
    }

    @Override
    @Transactional
    public MemberResponse update(UUID id, UpdateMemberRequest request, String actor) {
        Member member = findActive(id);
        validator.validateMembershipDates(request.membershipStartDate(), request.membershipExpiryDate());
        validator.validateUniqueEmailForUpdate(id, request.email());
        applyFullUpdate(member, request);
        member.setUpdatedBy(actor);
        memberRepository.save(member);
        log.info("Member Updated id={} actor={}", id, actor);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional
    public MemberResponse updateOwnProfile(UpdateMemberRequest request, String username) {
        Member member = findOrCreateOwnMember(username);
        if (request.email() != null && !request.email().isBlank()) {
            validator.validateUniqueEmailForUpdate(member.getId(), request.email());
            member.setEmail(request.email().trim().toLowerCase());
        }
        if (request.firstName() != null && !request.firstName().isBlank()) {
            member.setFirstName(normalizeRequired(request.firstName()));
        }
        if (request.middleName() != null) {
            member.setMiddleName(normalize(request.middleName()));
        }
        if (request.lastName() != null && !request.lastName().isBlank()) {
            member.setLastName(normalizeRequired(request.lastName()));
        }
        member.setPhoneNumber(normalize(request.phoneNumber()));
        member.setAlternatePhone(normalize(request.alternatePhone()));
        member.setAddress(normalize(request.address()));
        member.setCity(normalize(request.city()));
        member.setState(normalize(request.state()));
        member.setCountry(normalize(request.country()));
        member.setPostalCode(normalize(request.postalCode()));
        member.setPhotoUrl(normalize(request.photoUrl()));
        member.setUpdatedBy(username);
        memberRepository.save(member);
        log.info("Member Updated ownProfile id={} username={}", member.getId(), username);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional
    public void delete(UUID id, String actor) {
        Member member = findActive(id);
        validator.validateDeletionAllowed(member);
        member.setDeleted(true);
        member.setStatus(MembershipStatus.INACTIVE);
        member.setUpdatedBy(actor);
        memberRepository.save(member);
        log.info("Member Deleted id={} actor={}", id, actor);
    }

    @Override
    @Transactional
    public MemberResponse restore(UUID id, String actor) {
        Member member = memberRepository.findById(id).orElseThrow(MemberNotFoundException::new);
        member.setDeleted(false);
        member.setStatus(member.getMembershipExpiryDate().isBefore(LocalDate.now())
                ? MembershipStatus.EXPIRED : MembershipStatus.ACTIVE);
        member.setUpdatedBy(actor);
        memberRepository.save(member);
        log.info("Member Restored id={} actor={}", id, actor);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional
    public MemberResponse updateStatus(UUID id, UpdateMemberStatusRequest request, String actor) {
        Member member = findActive(id);
        member.setStatus(request.status());
        member.setRemarks(mergeRemarks(member.getRemarks(), request.remarks()));
        member.setUpdatedBy(actor);
        memberRepository.save(member);
        log.info("Status Changed id={} status={} actor={}", id, request.status(), actor);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional
    public MemberResponse renew(UUID id, RenewMembershipRequest request, String actor) {
        Member member = findActive(id);
        if (!request.newExpiryDate().isAfter(member.getMembershipExpiryDate())) {
            throw new InvalidMembershipException("New expiry date must be after current expiry date");
        }
        member.setMembershipExpiryDate(request.newExpiryDate());
        member.setStatus(MembershipStatus.ACTIVE);
        member.setRemarks(mergeRemarks(member.getRemarks(), request.remarks()));
        member.setUpdatedBy(actor);
        memberRepository.save(member);
        log.info("Membership Renewed id={} newExpiryDate={} actor={}", id, request.newExpiryDate(), actor);
        return mapper.toResponse(member);
    }

    @Override
    @Transactional(readOnly = true)
    public MemberStatisticsResponse statistics() {
        Instant monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant tomorrow = LocalDate.now().plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        Map<MemberType, Long> byType = Arrays.stream(MemberType.values())
                .collect(Collectors.toMap(type -> type, type -> memberRepository.countByMemberTypeAndDeletedFalse(type)));
        return new MemberStatisticsResponse(memberRepository.countByDeletedFalse(),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.ACTIVE),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.INACTIVE),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.EXPIRED),
                memberRepository.countByStatusAndDeletedFalse(MembershipStatus.BLOCKED),
                byType,
                memberRepository.countByCreatedAtBetweenAndDeletedFalse(monthStart, tomorrow),
                0L);
    }

    private void applyFullUpdate(Member member, UpdateMemberRequest request) {
        member.setUser(resolveUser(request.userId()));
        member.setMemberType(request.memberType());
        member.setFirstName(normalizeRequired(request.firstName()));
        member.setMiddleName(normalize(request.middleName()));
        member.setLastName(normalizeRequired(request.lastName()));
        member.setGender(request.gender());
        member.setDateOfBirth(request.dateOfBirth());
        member.setEmail(request.email().trim().toLowerCase());
        member.setPhoneNumber(normalize(request.phoneNumber()));
        member.setAlternatePhone(normalize(request.alternatePhone()));
        member.setAddress(normalize(request.address()));
        member.setCity(normalize(request.city()));
        member.setState(normalize(request.state()));
        member.setCountry(normalize(request.country()));
        member.setPostalCode(normalize(request.postalCode()));
        member.setDepartment(normalize(request.department()));
        member.setCourse(normalize(request.course()));
        member.setYearSemester(normalize(request.yearSemester()));
        member.setEmployeeId(normalize(request.employeeId()));
        member.setAdmissionNumber(normalize(request.admissionNumber()));
        member.setMembershipStartDate(request.membershipStartDate());
        member.setMembershipExpiryDate(request.membershipExpiryDate());
        member.setMaximumBorrowLimit(request.maximumBorrowLimit());
        member.setCurrentBorrowCount(request.currentBorrowCount());
        member.setOutstandingFineAmount(request.outstandingFineAmount() == null
                ? BigDecimal.ZERO : request.outstandingFineAmount());
        member.setStatus(request.status());
        member.setPhotoUrl(normalize(request.photoUrl()));
        member.setRemarks(normalize(request.remarks()));
    }

    private Member findActive(UUID id) {
        return memberRepository.findById(id).filter(member -> !member.isDeleted()).orElseThrow(MemberNotFoundException::new);
    }

    private Member findOrCreateOwnMember(String username) {
        Optional<Member> linkedMember = memberRepository.findByUserUsernameIgnoreCaseAndDeletedFalse(username);
        if (linkedMember.isPresent()) {
            return linkedMember.get();
        }

        AuthUser user = authUserRepository.findByUsernameIgnoreCase(username)
                .or(() -> authUserRepository.findByEmailIgnoreCase(username))
                .orElseThrow(MemberNotFoundException::new);

        return memberRepository.findByUserIdAndDeletedFalse(user.getId())
                .or(() -> memberRepository.findByEmailIgnoreCaseAndDeletedFalse(user.getEmail()))
                .map(member -> {
                    if (member.getUser() == null) {
                        member.setUser(user);
                        memberRepository.save(member);
                    }
                    return member;
                })
                .orElseGet(() -> createMemberProfileForUser(user, username));
    }

    private Member createMemberProfileForUser(AuthUser user, String actor) {
        String fullName = normalize(user.getFullName());
        String[] nameParts = splitName(fullName == null ? user.getUsername() : fullName);
        Member member = Member.builder()
                .membershipNumber(nextUniqueMembershipNumber(MemberType.STUDENT))
                .memberCode(nextUniqueMemberCode(MemberType.STUDENT))
                .user(user)
                .homeBranch(user.getBranches().stream().findFirst().orElse(null))
                .memberType(MemberType.STUDENT)
                .firstName(nameParts[0])
                .lastName(nameParts[1])
                .gender(user.getGender())
                .dateOfBirth(user.getDateOfBirth())
                .email(user.getEmail().trim().toLowerCase())
                .phoneNumber(normalize(user.getPhone()))
                .department(normalize(user.getDepartment()))
                .course(normalize(user.getCourse()))
                .yearSemester(normalize(user.getAcademicYear()))
                .admissionNumber(normalize(user.getRollNumber()))
                .membershipStartDate(LocalDate.now())
                .membershipExpiryDate(LocalDate.now().plus(MembershipRules.defaultMembershipDuration(MemberType.STUDENT)))
                .maximumBorrowLimit(MembershipRules.defaultBorrowLimit(MemberType.STUDENT))
                .currentBorrowCount(0)
                .outstandingFineAmount(BigDecimal.ZERO)
                .status(user.getStatus() == UserStatus.ACTIVE ? MembershipStatus.ACTIVE : MembershipStatus.INACTIVE)
                .photoUrl(normalize(user.getProfilePictureUrl()))
                .createdBy(actor)
                .updatedBy(actor)
                .build();
        memberRepository.save(member);
        log.info("Member profile auto-created id={} userId={} username={}", member.getId(), user.getId(), user.getUsername());
        return member;
    }

    private String[] splitName(String value) {
        String normalized = value == null || value.isBlank() ? "Library Member" : value.trim().replaceAll("\\s+", " ");
        int splitAt = normalized.lastIndexOf(' ');
        if (splitAt <= 0) {
            return new String[] { normalized, "Member" };
        }
        return new String[] { normalized.substring(0, splitAt), normalized.substring(splitAt + 1) };
    }

    private AuthUser resolveUser(UUID userId) {
        if (userId == null) {
            return null;
        }
        return authUserRepository.findById(userId).orElseThrow(() -> new InvalidMembershipException("User not found"));
    }

    private String nextUniqueMembershipNumber(MemberType memberType) {
        for (int attempt = 0; attempt < 5; attempt++) {
            String membershipNumber = MembershipCodeGenerator.membershipNumber(memberType);
            if (!memberRepository.existsByMembershipNumberIgnoreCase(membershipNumber)) {
                return membershipNumber;
            }
        }
        throw new InvalidMembershipException("Unable to generate unique membership number");
    }

    private String nextUniqueMemberCode(MemberType memberType) {
        for (int attempt = 0; attempt < 5; attempt++) {
            String memberCode = MembershipCodeGenerator.memberCode(memberType);
            if (!memberRepository.existsByMemberCodeIgnoreCase(memberCode)) {
                return memberCode;
            }
        }
        throw new InvalidMembershipException("Unable to generate unique member code");
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String normalizeRequired(String value) {
        return value.trim();
    }

    private String mergeRemarks(String existing, String addition) {
        String normalized = normalize(addition);
        if (normalized == null) {
            return existing;
        }
        return existing == null || existing.isBlank() ? normalized : existing + System.lineSeparator() + normalized;
    }
}
