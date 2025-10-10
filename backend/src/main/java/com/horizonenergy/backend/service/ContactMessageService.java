package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.ContactMessage;
import com.horizonenergy.backend.model.ContactMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContactMessageService {

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    public ContactMessage create(ContactMessage message) {
        message.setCreatedAt(LocalDateTime.now());
        return contactMessageRepository.save(message);
    }

    public List<ContactMessage> getAll() {
        return contactMessageRepository.findAllOrderByCreatedAtDesc();
    }
}


