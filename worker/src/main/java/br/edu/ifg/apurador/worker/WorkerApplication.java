package br.edu.ifg.apurador.worker;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.beans.factory.annotation.Value;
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
public class WorkerApplication {

    public static final String EXCHANGE = "apuracao.tarefas";

    public static void main(String[] args) {
        SpringApplication.run(WorkerApplication.class, args);
    }

    @Bean
    public DirectExchange exchangeDeTarefas() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    public Queue filaDoWorker(@Value("${apurador.worker.id}") String workerId) {
        return new Queue("apuracao." + workerId, true);
    }

    @Bean
    public Binding ligacao(Queue filaDoWorker, DirectExchange exchangeDeTarefas,
                           @Value("${apurador.worker.id}") String workerId) {
        return BindingBuilder.bind(filaDoWorker).to(exchangeDeTarefas).with(workerId);
    }
}
