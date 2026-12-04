package com.alumora.connection.service;

import com.alumora.connection.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ConnectionService {
    ConnectionResponse sendRequest(Long requesterId, String requesterRole, String requesterFullName, SendConnectionRequest request);
    ConnectionResponse accept(Long connectionId, Long receiverId, String receiverFullName);
    ConnectionResponse reject(Long connectionId, Long receiverId);
    void cancel(Long connectionId, Long requesterId);
    void remove(Long connectionId, Long userId);
    ConnectionStatusResponse getStatus(Long userId, Long otherUserId);
    Page<ConnectionResponse> listReceived(Long userId, String status, Pageable pageable);
    Page<ConnectionResponse> listSent(Long userId, String status, Pageable pageable);
    Page<ConnectionResponse> listConnections(Long userId, Pageable pageable);
    boolean areConnected(Long userA, Long userB);
}
