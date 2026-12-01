package br.edu.ifg.apurador.cluster.falhas;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class DetectorDeFalhas {

    private final Relogio relogio;
    private final long limiteDeSuspeitaMs;
    private final long tempoLimiteMs;
    private final Map<String, Long> ultimoHeartbeat = new HashMap<>();
    private final Map<String, EstadoDoWorker> estados = new TreeMap<>();

    public DetectorDeFalhas(Relogio relogio, long limiteDeSuspeitaMs, long tempoLimiteMs) {
        if (limiteDeSuspeitaMs <= 0 || tempoLimiteMs < limiteDeSuspeitaMs) {
            throw new IllegalArgumentException("O tempo limite deve ser maior ou igual ao limite de suspeita.");
        }
        this.relogio = relogio;
        this.limiteDeSuspeitaMs = limiteDeSuspeitaMs;
        this.tempoLimiteMs = tempoLimiteMs;
    }

    public synchronized Transicao registrarHeartbeat(String worker) {
        long agora = relogio.agora();
        ultimoHeartbeat.put(worker, agora);
        EstadoDoWorker anterior = estados.put(worker, EstadoDoWorker.VIVO);
        if (anterior == EstadoDoWorker.VIVO) {
            return null;
        }
        return new Transicao(worker, anterior, EstadoDoWorker.VIVO, agora);
    }

    public synchronized List<Transicao> verificar() {
        long agora = relogio.agora();
        List<Transicao> mudancas = new ArrayList<>();
        for (Map.Entry<String, EstadoDoWorker> entrada : estados.entrySet()) {
            String worker = entrada.getKey();
            EstadoDoWorker atual = entrada.getValue();
            if (atual == EstadoDoWorker.MORTO) {
                continue;
            }
            long silencio = agora - ultimoHeartbeat.get(worker);
            EstadoDoWorker novo = EstadoDoWorker.VIVO;
            if (silencio > tempoLimiteMs) {
                novo = EstadoDoWorker.MORTO;
            } else if (silencio > limiteDeSuspeitaMs) {
                novo = EstadoDoWorker.SUSPEITO;
            }
            if (novo != atual && novo != EstadoDoWorker.VIVO) {
                entrada.setValue(novo);
                mudancas.add(new Transicao(worker, atual, novo, agora));
            }
        }
        return mudancas;
    }

    public synchronized EstadoDoWorker estadoDe(String worker) {
        return estados.get(worker);
    }

    public synchronized long silencioDe(String worker) {
        Long ultimo = ultimoHeartbeat.get(worker);
        return ultimo == null ? Long.MAX_VALUE : relogio.agora() - ultimo;
    }

    public synchronized Map<String, EstadoDoWorker> estados() {
        return Collections.unmodifiableMap(new TreeMap<>(estados));
    }

    public long getLimiteDeSuspeitaMs() {
        return limiteDeSuspeitaMs;
    }

    public long getTempoLimiteMs() {
        return tempoLimiteMs;
    }
}
