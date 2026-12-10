package br.edu.ifg.apurador.worker;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class HeartbeatSender {

    private static final Logger log = LoggerFactory.getLogger(HeartbeatSender.class);

    private final RestTemplate restTemplate;
    private final String urlDoDispatcher;
    private final String workerId;
    private boolean jaAvisouFalha = false;

    public HeartbeatSender(@Value("${apurador.dispatcher.url}") String urlDoDispatcher,
                           @Value("${apurador.worker.id}") String workerId) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(800);
        fabrica.setReadTimeout(800);
        this.restTemplate = new RestTemplate(fabrica);
        this.urlDoDispatcher = urlDoDispatcher;
        this.workerId = workerId;
    }

    @Scheduled(fixedRate = 1000)
    public void enviar() {
        try {
            restTemplate.postForEntity(urlDoDispatcher + "/interno/heartbeats", Map.of("workerId", workerId), Void.class);
            jaAvisouFalha = false;
        } catch (RuntimeException erro) {
            if (!jaAvisouFalha) {
                log.warn("Heartbeat não chegou ao Dispatcher: {}", erro.getMessage());
                jaAvisouFalha = true;
            }
        }
    }
}
