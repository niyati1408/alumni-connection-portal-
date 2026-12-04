package com.alumora.alumni;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class AlumniServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AlumniServiceApplication.class, args);
    }
}
