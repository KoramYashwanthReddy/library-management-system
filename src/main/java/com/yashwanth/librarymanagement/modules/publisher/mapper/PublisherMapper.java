package com.yashwanth.librarymanagement.modules.publisher.mapper;

import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherResponse;
import com.yashwanth.librarymanagement.modules.publisher.dto.response.PublisherSummaryResponse;
import com.yashwanth.librarymanagement.modules.publisher.entity.Publisher;
import org.springframework.stereotype.Component;

@Component
public class PublisherMapper {
    public PublisherResponse toResponse(Publisher publisher) {
        return new PublisherResponse(publisher.getId(), publisher.getCode(), publisher.getName(),
                publisher.getRegistrationNumber(), publisher.getDescription(), publisher.getEmail(),
                publisher.getPhoneNumber(), publisher.getWebsite(), publisher.getAddressLine1(),
                publisher.getAddressLine2(), publisher.getCity(), publisher.getState(), publisher.getCountry(),
                publisher.getPostalCode(), publisher.getContactPerson(), publisher.getContactEmail(),
                publisher.getContactPhone(), publisher.getLogoUrl(), publisher.getStatus(), publisher.isDeleted(),
                publisher.getCreatedAt(), publisher.getUpdatedAt(), publisher.getCreatedBy(), publisher.getUpdatedBy());
    }

    public PublisherSummaryResponse toSummary(Publisher publisher) {
        return new PublisherSummaryResponse(publisher.getId(), publisher.getCode(), publisher.getName(),
                publisher.getCountry(), publisher.getCity(), publisher.getStatus());
    }
}
