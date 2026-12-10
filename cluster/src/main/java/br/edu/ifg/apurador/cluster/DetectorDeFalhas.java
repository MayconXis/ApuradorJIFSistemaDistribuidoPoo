package br.edu.ifg.apurador.cluster;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class DetectorDeFalhas {

    public static final String VIVO = "VIVO";
    public static final String SUSPEITO = "SUSPEITO";
    public static final String MORTO = "MORTO";

    private final long tempoParaSuspeitar;
    private final long tempoParaDeclararMorto;
    private final Map<String, Long> ultimoHeartbeat = new TreeMap<>();
    private final Map<String, String> estados = new TreeMap<>();

    public DetectorDeFalhas(long tempoParaSuspeitar, long tempoParaDeclararMorto) {
        this.tempoParaSuspeitar = tempoParaSuspeitar;
        this.tempoParaDeclararMorto = tempoParaDeclararMorto;
    }

    public synchronized boolean registrarHeartbeat(String worker, long agora) {
        ultimoHeartbeat.put(worker, agora);
        String estadoAnterior = estados.put(worker, VIVO);
        return !VIVO.equals(estadoAnterior);
    }

    public synchronized List<String> verificar(long agora) {
        List<String> mudaram = new ArrayList<>();
        for (String worker : estados.keySet()) {
            String atual = estados.get(worker);
            if (atual.equals(MORTO)) {
                continue;
            }
            long silencio = agora - ultimoHeartbeat.get(worker);
            String novo = VIVO;
            if (silencio > tempoParaDeclararMorto) {
                novo = MORTO;
            } else if (silencio > tempoParaSuspeitar) {
                novo = SUSPEITO;
            }
            if (!novo.equals(atual)) {
                estados.put(worker, novo);
                mudaram.add(worker);
            }
        }
        return mudaram;
    }

    public synchronized String estadoDe(String worker) {
        return estados.get(worker);
    }

    public synchronized long silencioDe(String worker, long agora) {
        return agora - ultimoHeartbeat.get(worker);
    }

    public synchronized List<String> getWorkers() {
        return new ArrayList<>(estados.keySet());
    }

    public long getTempoParaDeclararMorto() {
        return tempoParaDeclararMorto;
    }
}
