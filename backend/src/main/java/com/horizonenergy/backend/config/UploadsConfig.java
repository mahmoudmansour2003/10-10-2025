package com.horizonenergy.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import jakarta.annotation.PostConstruct;
import java.io.File;

@Configuration
public class UploadsConfig implements WebMvcConfigurer {

	private static final String UPLOADS_DIR = "backend/uploads";

	@PostConstruct
	public void ensureUploadsDirectoryExists() {
		File uploadsRoot = new File(UPLOADS_DIR);
		if (!uploadsRoot.exists()) {
			uploadsRoot.mkdirs();
		}
	}

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		String uploadsLocation = new File(UPLOADS_DIR).getAbsoluteFile().toURI().toString();
		registry.addResourceHandler("/uploads/**")
				.addResourceLocations(uploadsLocation)
				.setCachePeriod(3600);
	}
}


