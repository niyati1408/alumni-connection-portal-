package com.alumora.student.service;

import com.alumora.student.exception.InvalidFileException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Resumes are stored outside any directly web-servable/executable path and
 * never under their original filename — a random name defeats path
 * traversal and filename-collision attacks, and downloads always go through
 * StudentProfileController's authorized endpoint rather than a static file
 * server (Section 5 of the spec).
 */
@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "doc", "docx");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "application/x-pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/octet-stream"
    );
    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024; // 5MB

    // Accepts letters, numbers, spaces, hyphens, underscores, dots, parentheses, brackets
    private static final Pattern VALID_FILENAME_PATTERN = Pattern.compile("^[a-zA-Z0-9._\\-\\s()\\[\\]]+$");

    private final Path storageRoot;

    public FileStorageService(@Value("${alumora.storage.resume-dir}") String resumeDir) {
        this.storageRoot = Path.of(resumeDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(storageRoot);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize resume storage directory: " + resumeDir, e);
        }
    }

    /** Returns the stored filename (opaque token) to persist on the profile — never the original name. */
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFileException("No file provided");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new InvalidFileException("File exceeds the maximum allowed size of 5MB");
        }

        String rawName = file.getOriginalFilename();
        if (rawName == null || rawName.trim().isEmpty()) {
            throw new InvalidFileException("File name cannot be empty");
        }

        // Check for directory traversal or control characters in the submitted filename
        if (rawName.contains("..") || rawName.contains("\0")) {
            throw new InvalidFileException("File name contains invalid path traversal characters");
        }

        // Clean filename in case browser submitted a full path (e.g. C:\path\to\resume.pdf)
        String originalName = StringUtils.getFilename(rawName.trim());
        if (originalName == null || originalName.isBlank()) {
            throw new InvalidFileException("File name cannot be empty");
        }

        // Validate allowed characters in filename (letters, numbers, spaces, hyphens, underscores, etc.)
        if (!VALID_FILENAME_PATTERN.matcher(originalName).matches()) {
            throw new InvalidFileException("File name contains unsupported characters. Use letters, numbers, spaces, hyphens, and underscores.");
        }

        String extension = extensionOf(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new InvalidFileException("Only PDF, DOC, and DOCX files are allowed");
        }

        String rawContentType = file.getContentType();
        if (rawContentType != null && !rawContentType.isBlank()) {
            String cleanContentType = rawContentType.split(";")[0].trim().toLowerCase(Locale.ROOT);
            if (!ALLOWED_CONTENT_TYPES.contains(cleanContentType)) {
                throw new InvalidFileException("Unsupported file content type (" + cleanContentType + "). Only PDF, DOC, and DOCX files are allowed");
            }
        }

        String storedName = UUID.randomUUID() + "." + extension;
        Path target = storageRoot.resolve(storedName).normalize();
        if (!target.startsWith(storageRoot) || !target.getParent().equals(storageRoot)) {
            throw new InvalidFileException("Security violation: invalid file storage path");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store uploaded file", e);
        }

        return storedName;
    }

    public void writeTo(String storedName, OutputStream out) {
        if (storedName == null || storedName.isBlank()) {
            throw new InvalidFileException("File not found");
        }
        Path source = storageRoot.resolve(storedName).normalize();
        if (!source.startsWith(storageRoot) || !source.getParent().equals(storageRoot) || !Files.exists(source)) {
            throw new InvalidFileException("File not found");
        }
        try {
            Files.copy(source, out);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to read stored file", e);
        }
    }

    public void delete(String storedName) {
        if (storedName == null || storedName.isBlank()) return;
        try {
            Path target = storageRoot.resolve(storedName).normalize();
            if (target.startsWith(storageRoot) && target.getParent().equals(storageRoot)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to delete stored file", e);
        }
    }

    private String extensionOf(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new InvalidFileException("File must have a valid extension (.pdf, .doc, .docx)");
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
    }
}
