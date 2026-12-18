package com.cisbafappback;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CisbafAppBackApplication {

    public static void main(String[] args) {
        SpringApplication.run(CisbafAppBackApplication.class, args);
    }

}
