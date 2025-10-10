package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.ActivityLog;
import com.horizonenergy.backend.model.ActivityLogRepository;
import com.horizonenergy.backend.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ActivityLogService {

	@Autowired
	private ActivityLogRepository activityLogRepository;

	public void log(String action, String entityType, Long entityId, String details, User performedBy) {
		ActivityLog log = new ActivityLog();
		log.setAction(action);
		log.setEntityType(entityType);
		log.setEntityId(entityId);
		log.setDetails(details);
		log.setPerformedBy(performedBy);
		activityLogRepository.save(log);
	}
}


