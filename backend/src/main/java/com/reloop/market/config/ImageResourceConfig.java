
package com.reloop.market.config;

import java.nio.file.Path;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ImageResourceConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        String uploadPath = Path.of(
                "uploads", "listing-images"
        ).toAbsolutePath().normalize().toUri().toString();

        registry.addResourceHandler("/uploads/listing-images/**")
                .addResourceLocations(uploadPath);
    }
}
