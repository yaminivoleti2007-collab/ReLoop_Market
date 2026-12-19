
package com.reloop.market.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageStorageService {

    private final Path listingUploadDirectory =
            Path.of("uploads", "listing-images")
                 .toAbsolutePath().normalize();

    private final Path handoverUploadDirectory =
            Path.of("uploads", "handover-proofs")
                 .toAbsolutePath().normalize();

    public String storeImage(MultipartFile file) throws IOException {
        return storeImage(file, listingUploadDirectory);
    }

    public String storeHandoverImage(MultipartFile file) throws IOException {
        return storeImage(file, handoverUploadDirectory);
    }

    private String storeImage(
            MultipartFile file,
            Path uploadDirectory) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image.");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Image size must not exceed 5 MB.");
        }

        String contentType = file.getContentType();

        String extension;

        if ("image/jpeg".equals(contentType)) {
            extension = ".jpg";
        } else if ("image/png".equals(contentType)) {
            extension = ".png";
        } else if ("image/webp".equals(contentType)) {
            extension = ".webp";
        } else {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed.");
        }

        Files.createDirectories(uploadDirectory);

        String fileName = UUID.randomUUID() + extension;

        Path destination = uploadDirectory.resolve(fileName);

        Files.copy(
                file.getInputStream(),
                destination,
                StandardCopyOption.REPLACE_EXISTING
        );

        return fileName;
    }
}
