package com.alumora.student;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class AlumoraStudentApplication {
    public static void main(String[] args) {
        SpringApplication.run(AlumoraStudentApplication.class, args);
    }
}
