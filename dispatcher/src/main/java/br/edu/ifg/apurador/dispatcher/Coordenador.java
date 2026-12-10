package br.edu.ifg.apurador.dispatcher;

import br.edu.ifg.apurador.cluster.AnelDeHash;
import br.edu.ifg.apurador.cluster.DetectorDeFalhas;
import br.edu.ifg.apurador.persistencia.EventoRepository;
import java.time.Instant;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class Coordenador {

    public static final String EXCHANGE = "apuracao.tarefas";

    private static final Logger log = LoggerFactory.getLogger(Coordenador.class);

    private final AnelDeHash anel;
    private final DetectorDeFalhas detector;
    private final RabbitTemplate rabbitTemplate;
    private final EventoRepository eventoRepository;
    private final List<String> mudancas = new ArrayList<>();

    public Coordenador(RabbitTemplate rabbitTemplate, EventoRepository eventoRepository,
                       @Value("${apurador.anel.pontos-por-worker}") int pontosPorWorker,
                       @Value("${apurador.anel.folga}") double folga,
                       @Value("${apurador.heartbeat.suspeita-ms}") long suspeitaMs,
                       @Value("${apurador.heartbeat.limite-ms}") long limiteMs) {
        this.rabbitTemplate = rabbitTemplate;
        this.eventoRepository = eventoRepository;
        this.anel = new AnelDeHash(pontosPorWorker, folga);
        this.detector = new DetectorDeFalhas(suspeitaMs, limiteMs);
    }

    public synchronized String despachar(String chaveId) {
        String worker = anel.donoDe(chaveId);
        if (worker == null) {
            log.warn("Nenhum worker vivo para a chave {}", chaveId);
            return null;
        }
        try {
            rabbitTemplate.convertAndSend(EXCHANGE, worker, chaveId);
            return worker;
        } catch (AmqpException e) {
            log.warn("Não consegui publicar a chave {}: {}", chaveId, e.getMessage());
            return null;
        }
    }

    public synchronized String registrarChave(String chaveId) {
        return anel.donoDe(chaveId);
    }

    public synchronized void receberHeartbeat(String worker) {
        boolean acabouDeChegar = detector.registrarHeartbeat(worker, System.currentTimeMillis());
        if (!acabouDeChegar || anel.temWorker(worker)) {
            return;
        }
        List<String> chaves = anel.adicionarWorker(worker);
        if (chaves.isEmpty()) {
            anotar(worker + " entrou no anel.");
        } else {
            anotar(worker + " entrou no anel. " + descrever(chaves));
        }
        for (String chave : chaves) {
            despachar(chave);
        }
    }

    @Scheduled(fixedDelay = 1000)
    public synchronized void verificarFalhas() {
        for (String worker : detector.verificar(System.currentTimeMillis())) {
            String estado = detector.estadoDe(worker);
            if (estado.equals(DetectorDeFalhas.SUSPEITO)) {
                anotar(worker + " está SUSPEITO: heartbeat atrasado.");
            }
            if (estado.equals(DetectorDeFalhas.MORTO)) {
                List<String> chaves = anel.removerWorker(worker);
                anotar(worker + " declarado MORTO. " + descrever(chaves));
                for (String chave : chaves) {
                    despachar(chave);
                }
            }
        }
    }

    @Scheduled(fixedDelay = 5000)
    public synchronized void varrerPendentes() {
        Instant dezSegundosAtras = Instant.now().minusSeconds(10);
        for (String chaveId : eventoRepository.chavesComPendentesDesde(dezSegundosAtras)) {
            despachar(chaveId);
        }
    }

    public synchronized Map<String, Object> visao() {
        long agora = System.currentTimeMillis();
        List<Map<String, Object>> workers = new ArrayList<>();
        for (String worker : detector.getWorkers()) {
            Map<String, Object> dados = new LinkedHashMap<>();
            dados.put("id", worker);
            dados.put("estado", detector.estadoDe(worker));
            dados.put("silencioMs", detector.silencioDe(worker, agora));
            dados.put("chaves", anel.chavesDe(worker));
            workers.add(dados);
        }
        Map<String, Object> visao = new LinkedHashMap<>();
        visao.put("workers", workers);
        visao.put("teto", anel.teto());
        visao.put("totalDeChaves", anel.totalDeChaves());
        visao.put("pontosPorWorker", anel.getPontosPorWorker());
        visao.put("folga", anel.getFolga());
        visao.put("tempoLimiteMs", detector.getTempoParaDeclararMorto());
        visao.put("mudancas", new ArrayList<>(mudancas));
        return visao;
    }

    private String descrever(List<String> chaves) {
        if (chaves.isEmpty()) {
            return "Ele não tinha chaves.";
        }
        List<String> partes = new ArrayList<>();
        for (String chave : chaves) {
            String novoDono = anel.donoAtual(chave);
            partes.add(chave + " para " + (novoDono == null ? "ninguém" : novoDono));
        }
        return "Chaves reatribuídas: " + String.join(", ", partes) + ".";
    }

    private void anotar(String texto) {
        log.info(texto);
        mudancas.add(0, LocalTime.now().withNano(0) + " " + texto);
        if (mudancas.size() > 30) {
            mudancas.remove(mudancas.size() - 1);
        }
    }
}
