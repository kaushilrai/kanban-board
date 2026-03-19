package com.workplanner.data.task.client;

import com.workplanner.data.task.dto.InternalUserResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class AuthServiceClient {

    private final RestTemplate restTemplate;
    private final String authBaseUrl;

    public AuthServiceClient(
            RestTemplate restTemplate,
            @Value("${auth.service.base-url}") String authBaseUrl
    ) {
        this.restTemplate = restTemplate;
        this.authBaseUrl = authBaseUrl;
    }

    public InternalUserResponse validateEmployee(String userId) {

        String url = authBaseUrl + "/auth/internal/users/" + userId;

        return restTemplate.getForObject(
                url,
                InternalUserResponse.class
        );
    }
}
