package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.User;
import com.horizonenergy.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

	@Autowired
	private UserService userService;

	@PutMapping("/profile")
	public ResponseEntity<?> updateProfile(@RequestBody User profile) {
		try {
			User existing = userService.findById(profile.getId()).orElse(null);
			if (existing == null) {
				return ResponseEntity.notFound().build();
			}
			existing.setFirstName(profile.getFirstName() != null ? profile.getFirstName() : existing.getFirstName());
			existing.setLastName(profile.getLastName() != null ? profile.getLastName() : existing.getLastName());
			existing.setCompanyName(profile.getCompanyName() != null ? profile.getCompanyName() : existing.getCompanyName());
			existing.setPhoneNumber(profile.getPhoneNumber() != null ? profile.getPhoneNumber() : existing.getPhoneNumber());
			existing.setUpdatedAt(LocalDateTime.now());
			User saved = userService.saveUser(existing);
			Map<String, Object> response = new HashMap<>();
			response.put("message", "Profile updated successfully");
			response.put("user", saved);
			return ResponseEntity.ok(response);
		} catch (Exception e) {
			Map<String, String> error = new HashMap<>();
			error.put("error", "Failed to update profile: " + e.getMessage());
			return ResponseEntity.badRequest().body(error);
		}
	}

	@PostMapping("/profile/photo")
	public ResponseEntity<?> uploadProfilePhoto(@RequestParam("userId") Long userId,
												@RequestParam("file") MultipartFile file) {
		try {
			User user = userService.findById(userId).orElse(null);
			if (user == null) {
				return ResponseEntity.notFound().build();
			}

			if (file.isEmpty()) {
				return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
			}

			String baseDir = "backend/uploads/users";
			File dir = new File(baseDir);
			if (!dir.exists()) {
				dir.mkdirs();
			}

			String filename = "user-" + userId + "-" + System.currentTimeMillis() + "-" + file.getOriginalFilename();
			Path target = Paths.get(baseDir, filename).toAbsolutePath();
			Files.copy(file.getInputStream(), target);

			String publicUrl = "/uploads/users/" + filename;
			user.setProfileImageUrl(publicUrl);
			user.setUpdatedAt(LocalDateTime.now());
			userService.saveUser(user);

			return ResponseEntity.ok(Map.of("message", "Photo uploaded", "url", publicUrl));
		} catch (IOException io) {
			return ResponseEntity.status(500).body(Map.of("error", "Failed to store file"));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("/change-password")
	public ResponseEntity<?> changePassword(@RequestBody Map<String, String> request) {
		try {
			Long userId = Long.parseLong(request.getOrDefault("userId", "0"));
			String oldPassword = request.get("oldPassword");
			String newPassword = request.get("newPassword");

			User user = userService.findById(userId).orElse(null);
			if (user == null) {
				return ResponseEntity.notFound().build();
			}
			if (oldPassword == null || newPassword == null) {
				return ResponseEntity.badRequest().body(Map.of("error", "Missing passwords"));
			}
			if (!userService.validatePassword(oldPassword, user.getPassword())) {
				return ResponseEntity.status(403).body(Map.of("error", "Old password incorrect"));
			}

			user.setPassword(newPassword);
			// Reuse register path to encode via saving flow
			user.setPassword(userService.resetPassword(userService.createPasswordResetToken(user.getEmail()), newPassword).getPassword());
			return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		}
	}
}


