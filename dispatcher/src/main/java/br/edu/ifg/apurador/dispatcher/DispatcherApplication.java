package br.edu.ifg.apurador.dispatcher;

import org.springframework.amqp.core.DirectExchange;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EntityScan("br.edu.ifg.apurador.persistencia")
@EnableJpaRepositories("br.edu.ifg.apurador.persistencia")
public class DispatcherApplication {

    public static void main(String[] args) {
        SpringApplication.run(DispatcherApplication.class, args);
    }

    @Bean
    public DirectExchange exchangeDeTarefas() {
        return new DirectExchange(Coordenador.EXCHANGE);
    }
}
