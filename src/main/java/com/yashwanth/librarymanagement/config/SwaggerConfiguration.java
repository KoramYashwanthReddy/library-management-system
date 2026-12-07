package com.yashwanth.librarymanagement.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfiguration {

    @Bean
    public OpenAPI libraryOpenApi(ApplicationProperties properties) {
        ApplicationProperties.OpenApi openApi = properties.openApi();
        return new OpenAPI()
                .info(new Info()
                        .title(properties.name())
                        .version(properties.version())
                        .description(properties.description())
                        .contact(new Contact().name(openApi.contactName()).email(openApi.contactEmail()))
                        .license(new License().name(openApi.licenseName()).url(openApi.licenseUrl())))
                .components(new Components().addSecuritySchemes("bearer-jwt",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }

    @Bean
    public GroupedOpenApi platformApiGroup() {
        return GroupedOpenApi.builder()
                .group("library-platform")
                .pathsToMatch("/api/**")
                .build();
    }
}
