package com.yashwanth.librarymanagement.modules.author.mapper;

import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorResponse;
import com.yashwanth.librarymanagement.modules.author.dto.response.AuthorSummaryResponse;
import com.yashwanth.librarymanagement.modules.author.entity.Author;
import org.springframework.stereotype.Component;

@Component
public class AuthorMapper {
    public AuthorResponse toResponse(Author author) {
        return new AuthorResponse(author.getId(), author.getCode(), author.getFirstName(), author.getMiddleName(),
                author.getLastName(), author.getFullName(), author.getPenName(), author.getBiography(),
                author.getDateOfBirth(), author.getDateOfDeath(), author.getGender(), author.getNationality(),
                author.getWebsite(), author.getEmail(), author.getPhone(), author.getPhotoUrl(), author.getStatus(),
                author.isDeleted(), author.getCreatedAt(), author.getUpdatedAt(), author.getCreatedBy(), author.getUpdatedBy());
    }

    public AuthorSummaryResponse toSummary(Author author) {
        return new AuthorSummaryResponse(author.getId(), author.getCode(), author.getFullName(), author.getPenName(),
                author.getNationality(), author.getStatus());
    }
}
