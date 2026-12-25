package com.krikbuzz;

import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
//@EnableScheduling
@EnableRabbit

public class KrikbuzzBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(KrikbuzzBackendApplication.class, args);
	}

}
