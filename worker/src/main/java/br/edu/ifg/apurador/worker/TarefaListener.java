package br.edu.ifg.apurador.worker;

import com.rabbitmq.client.Channel;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class TarefaListener {

    private static final Logger log = LoggerFactory.getLogger(TarefaListener.class);

    private final ApuracaoService apuracaoService;

    public TarefaListener(ApuracaoService apuracaoService) {
        this.apuracaoService = apuracaoService;
    }

    @RabbitListener(queues = "#{filaDoWorker.name}", ackMode = "MANUAL")
    public void receber(Message mensagem, Channel canal) throws IOException {
        long etiqueta = mensagem.getMessageProperties().getDeliveryTag();
        String chaveId = new String(mensagem.getBody(), StandardCharsets.UTF_8);
        try {
            int aplicados = apuracaoService.processar(chaveId);
            canal.basicAck(etiqueta, false);
            log.info("chave={} eventos aplicados={}", chaveId, aplicados);
        } catch (RuntimeException erro) {
            log.warn("Falha ao processar a chave {}: {}", chaveId, erro.getMessage());
            canal.basicNack(etiqueta, false, false);
        }
    }
}
