package com.alumora.connection.service;

import com.alumora.connection.dto.*;
import com.alumora.connection.entity.Connection;
import com.alumora.connection.entity.ConnectionStatus;
import com.alumora.connection.exception.ConnectionAlreadyExistsException;
import com.alumora.connection.exception.ConnectionNotFoundException;
import com.alumora.connection.exception.InvalidConnectionRequestException;
import com.alumora.connection.repository.ConnectionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.List;

@Service
public class ConnectionServiceImpl implements ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final NotificationDispatcher notificationDispatcher;

    private static final List<ConnectionStatus> ACTIVE_STATUSES = List.of(ConnectionStatus.PENDING, ConnectionStatus.ACCEPTED);

    public ConnectionServiceImpl(ConnectionRepository connectionRepository, NotificationDispatcher notificationDispatcher) {
        this.connectionRepository = connectionRepository;
        this.notificationDispatcher = notificationDispatcher;
    }

    @Override
    @Transactional
    public ConnectionResponse sendRequest(Long requesterId, String requesterRole, String requesterFullName, SendConnectionRequest request) {
        if (requesterId.equals(request.receiverId())) {
            throw new InvalidConnectionRequestException("You can't send a connection request to yourself");
        }
        if (!connectionRepository.findBetween(requesterId, request.receiverId(), ACTIVE_STATUSES).isEmpty()) {
            throw new ConnectionAlreadyExistsException("A pending or active connection already exists with this user");
        }

        Connection connection = new Connection();
        connection.setRequesterId(requesterId);
        connection.setRequesterRole(requesterRole);
        connection.setReceiverId(request.receiverId());
        connection.setReceiverRole(request.receiverRole());
        connection.setStatus(ConnectionStatus.PENDING);
        connection.setMessage(request.message());
        connection = connectionRepository.save(connection);

        notificationDispatcher.notifyConnectionRequest(request.receiverId(), requesterId, requesterFullName);

        return ConnectionResponse.from(connection);
    }

    @Override
    @Transactional
    public ConnectionResponse accept(Long connectionId, Long receiverId, String receiverFullName) {
        Connection connection = connectionRepository.findByIdAndReceiverId(connectionId, receiverId)
                .orElseThrow(() -> new ConnectionNotFoundException("Connection request not found"));

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new InvalidConnectionRequestException("This request is no longer pending");
        }

        connection.setStatus(ConnectionStatus.ACCEPTED);
        connection.setRespondedAt(Instant.now());
        connection = connectionRepository.save(connection);

        notificationDispatcher.notifyConnectionAccepted(connection.getRequesterId(), receiverId, receiverFullName);

        return ConnectionResponse.from(connection);
    }

    @Override
    @Transactional
    public ConnectionResponse reject(Long connectionId, Long receiverId) {
        Connection connection = connectionRepository.findByIdAndReceiverId(connectionId, receiverId)
                .orElseThrow(() -> new ConnectionNotFoundException("Connection request not found"));

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new InvalidConnectionRequestException("This request is no longer pending");
        }

        connection.setStatus(ConnectionStatus.REJECTED);
        connection.setRespondedAt(Instant.now());
        return ConnectionResponse.from(connectionRepository.save(connection));
    }

    @Override
    @Transactional
    public void cancel(Long connectionId, Long requesterId) {
        Connection connection = connectionRepository.findByIdAndRequesterId(connectionId, requesterId)
                .orElseThrow(() -> new ConnectionNotFoundException("Connection request not found"));

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new InvalidConnectionRequestException("Only a pending request can be cancelled");
        }

        connectionRepository.delete(connection);
    }

    @Override
    @Transactional
    public void remove(Long connectionId, Long userId) {
        Connection connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ConnectionNotFoundException("Connection not found"));

        if (!connection.getRequesterId().equals(userId) && !connection.getReceiverId().equals(userId)) {
            throw new ConnectionNotFoundException("Connection not found");
        }
        if (connection.getStatus() != ConnectionStatus.ACCEPTED) {
            throw new InvalidConnectionRequestException("Only an active connection can be removed");
        }

        connection.setStatus(ConnectionStatus.REMOVED);
        connection.setRespondedAt(Instant.now());
        connectionRepository.save(connection);
    }

    @Override
    public ConnectionStatusResponse getStatus(Long userId, Long otherUserId) {
        List<Connection> active = connectionRepository.findBetween(userId, otherUserId, ACTIVE_STATUSES);
        if (active.isEmpty()) {
            return new ConnectionStatusResponse("NONE", null);
        }
        Connection connection = active.get(0);
        if (connection.getStatus() == ConnectionStatus.ACCEPTED) {
            return new ConnectionStatusResponse("ACCEPTED", connection.getId());
        }
        String status = connection.getRequesterId().equals(userId) ? "PENDING_SENT" : "PENDING_RECEIVED";
        return new ConnectionStatusResponse(status, connection.getId());
    }

    @Override
    public Page<ConnectionResponse> listReceived(Long userId, String status, Pageable pageable) {
        ConnectionStatus parsed = parseStatus(status, ConnectionStatus.PENDING);
        return connectionRepository.findByReceiverIdAndStatus(userId, parsed, pageable).map(ConnectionResponse::from);
    }

    @Override
    public Page<ConnectionResponse> listSent(Long userId, String status, Pageable pageable) {
        ConnectionStatus parsed = parseStatus(status, ConnectionStatus.PENDING);
        return connectionRepository.findByRequesterIdAndStatus(userId, parsed, pageable).map(ConnectionResponse::from);
    }

    @Override
    public Page<ConnectionResponse> listConnections(Long userId, Pageable pageable) {
        return connectionRepository.findAllAcceptedForUser(userId, ConnectionStatus.ACCEPTED, pageable).map(ConnectionResponse::from);
    }

    @Override
    public boolean areConnected(Long userA, Long userB) {
        return !connectionRepository.findBetween(userA, userB, List.of(ConnectionStatus.ACCEPTED)).isEmpty();
    }

    private ConnectionStatus parseStatus(String status, ConnectionStatus fallback) {
        if (!StringUtils.hasText(status)) {
            return fallback;
        }
        try {
            return ConnectionStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new InvalidConnectionRequestException("Unknown status: " + status);
        }
    }
}
