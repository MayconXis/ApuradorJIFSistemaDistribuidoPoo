package br.edu.ifg.apurador.cluster;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.TreeSet;

public class AnelDeHash {

    private final int pontosPorWorker;
    private final double folga;
    private final TreeMap<Long, String> anel = new TreeMap<>();
    private final TreeSet<String> workers = new TreeSet<>();
    private final TreeMap<String, String> donos = new TreeMap<>();

    public AnelDeHash(int pontosPorWorker, double folga) {
        this.pontosPorWorker = pontosPorWorker;
        this.folga = folga;
    }

    public synchronized List<String> adicionarWorker(String worker) {
        workers.add(worker);
        for (int i = 0; i < pontosPorWorker; i++) {
            anel.put(hash(worker + "#" + i), worker);
        }
        List<String> movidas = new ArrayList<>();
        int teto = calcularTeto(donos.size());
        for (String outro : new ArrayList<>(workers)) {
            List<String> chavesDoOutro = chavesDe(outro);
            while (chavesDoOutro.size() > teto) {
                String chave = chavesDoOutro.remove(chavesDoOutro.size() - 1);
                donos.remove(chave);
                donoDe(chave);
                movidas.add(chave);
            }
        }
        return movidas;
    }

    public synchronized List<String> removerWorker(String worker) {
        workers.remove(worker);
        for (int i = 0; i < pontosPorWorker; i++) {
            anel.remove(hash(worker + "#" + i));
        }
        List<String> chavesDoWorker = chavesDe(worker);
        for (String chave : chavesDoWorker) {
            donos.remove(chave);
        }
        for (String chave : chavesDoWorker) {
            donoDe(chave);
        }
        return chavesDoWorker;
    }

    public synchronized String donoDe(String chave) {
        String dono = donos.get(chave);
        if (dono != null) {
            return dono;
        }
        if (workers.isEmpty()) {
            return null;
        }
        int teto = calcularTeto(donos.size() + 1);
        long posicao = hash(chave);

        List<String> caminho = new ArrayList<>(anel.tailMap(posicao).values());
        caminho.addAll(anel.headMap(posicao).values());

        for (String worker : caminho) {
            if (cargaDe(worker) < teto) {
                donos.put(chave, worker);
                return worker;
            }
        }
        donos.put(chave, caminho.get(0));
        return caminho.get(0);
    }

    public synchronized String donoAtual(String chave) {
        return donos.get(chave);
    }

    public synchronized boolean temWorker(String worker) {
        return workers.contains(worker);
    }

    public synchronized List<String> chavesDe(String worker) {
        List<String> chaves = new ArrayList<>();
        for (Map.Entry<String, String> entrada : donos.entrySet()) {
            if (entrada.getValue().equals(worker)) {
                chaves.add(entrada.getKey());
            }
        }
        return chaves;
    }

    public synchronized int cargaDe(String worker) {
        return chavesDe(worker).size();
    }

    public synchronized int teto() {
        return calcularTeto(donos.size());
    }

    public synchronized int totalDeChaves() {
        return donos.size();
    }

    public int getPontosPorWorker() {
        return pontosPorWorker;
    }

    public double getFolga() {
        return folga;
    }

    private int calcularTeto(int chaves) {
        if (workers.isEmpty()) {
            return 0;
        }
        double media = (double) chaves / workers.size();
        return Math.max(1, (int) Math.ceil(media * (1 + folga)));
    }

    static long hash(String texto) {
        try {
            byte[] md5 = MessageDigest.getInstance("MD5").digest(texto.getBytes(StandardCharsets.UTF_8));
            long numero = 0;
            for (int i = 0; i < 8; i++) {
                numero = (numero << 8) | (md5[i] & 0xFF);
            }
            return numero;
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("MD5 não disponível", e);
        }
    }
}
