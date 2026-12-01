package br.edu.ifg.apurador.cluster.despacho;

import br.edu.ifg.apurador.cluster.anel.AnelDeHashLimitado;
import br.edu.ifg.apurador.cluster.falhas.DetectorDeFalhas;
import br.edu.ifg.apurador.cluster.falhas.EstadoDoWorker;
import br.edu.ifg.apurador.cluster.falhas.Transicao;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Coordenador {

    private static final int MAXIMO_DE_MUDANCAS = 30;

    private final AnelDeHashLimitado anel;
    private final DetectorDeFalhas detector;
    private final PublicadorDeTarefas publicador;
    private final ConsultaDePendencias pendencias;
    private final Deque<String> mudancas = new ArrayDeque<>();

    public Coordenador(AnelDeHashLimitado anel, DetectorDeFalhas detector,
                       PublicadorDeTarefas publicador, ConsultaDePendencias pendencias) {
        this.anel = anel;
        this.detector = detector;
        this.publicador = publicador;
        this.pendencias = pendencias;
    }

    public synchronized String despachar(String chaveId, String motivo) {
        String dono = anel.donoDe(chaveId);
        if (dono == null) {
            return null;
        }
        try {
            publicador.publicar(dono, new Tarefa(chaveId, motivo));
            return dono;
        } catch (RuntimeException falha) {
            anotar("Falha ao publicar a chave " + chaveId + " para " + dono + ": " + falha.getMessage());
            return null;
        }
    }

    public synchronized void receberHeartbeat(String worker) {
        Transicao transicao = detector.registrarHeartbeat(worker);
        if (transicao == null || anel.workers().contains(worker)) {
            return;
        }
        Map<String, String> movidas = anel.adicionarWorker(worker);
        for (String chave : pendencias.chavesConhecidas()) {
            if (anel.donoAtual(chave) == null) {
                movidas.put(chave, anel.donoDe(chave));
            }
        }
        anotar(worker + (transicao.getDe() == null ? " entrou no anel." : " voltou ao anel.") + descrever(movidas));
        reenviarPendentes(movidas);
    }

    public synchronized List<Transicao> verificarFalhas() {
        List<Transicao> transicoes = detector.verificar();
        for (Transicao transicao : transicoes) {
            if (transicao.getPara() == EstadoDoWorker.MORTO) {
                Map<String, String> movidas = anel.removerWorker(transicao.getWorker());
                anotar(transicao.getWorker() + " declarado MORTO." + descrever(movidas));
                reenviarPendentes(movidas);
            } else if (transicao.getPara() == EstadoDoWorker.SUSPEITO) {
                anotar(transicao.getWorker() + " está SUSPEITO: heartbeat atrasado.");
            }
        }
        return transicoes;
    }

    public synchronized int varrerPendentes(long idadeMinimaMs) {
        int reenviadas = 0;
        for (String chave : pendencias.chavesComPendentes(idadeMinimaMs)) {
            if (despachar(chave, Tarefa.VARREDURA) != null) {
                reenviadas++;
            }
        }
        return reenviadas;
    }

    public synchronized String registrarChave(String chaveId) {
        return anel.donoDe(chaveId);
    }

    public synchronized VisaoDoCluster visao() {
        List<VisaoDoWorker> workers = new ArrayList<>();
        for (Map.Entry<String, EstadoDoWorker> entrada : detector.estados().entrySet()) {
            String worker = entrada.getKey();
            workers.add(new VisaoDoWorker(worker, entrada.getValue(), detector.silencioDe(worker), anel.chavesDe(worker)));
        }
        return new VisaoDoCluster(workers, anel.teto(), anel.totalDeChaves(), anel.pontosPorWorker(), anel.folga(),
                detector.getTempoLimiteMs(), new ArrayList<>(mudancas));
    }

    private void reenviarPendentes(Map<String, String> movidas) {
        if (movidas.isEmpty()) {
            return;
        }
        Set<String> comPendentes = new HashSet<>(pendencias.chavesComPendentes(0));
        for (String chave : movidas.keySet()) {
            if (comPendentes.contains(chave)) {
                despachar(chave, Tarefa.REATRIBUICAO);
            }
        }
    }

    private String descrever(Map<String, String> movidas) {
        if (movidas.isEmpty()) {
            return "";
        }
        StringBuilder texto = new StringBuilder(" Chaves reatribuídas:");
        for (Map.Entry<String, String> entrada : movidas.entrySet()) {
            texto.append(" ").append(entrada.getKey()).append(" para ")
                    .append(entrada.getValue() == null ? "ninguém (sem worker vivo)" : entrada.getValue()).append(";");
        }
        return texto.toString();
    }

    private void anotar(String texto) {
        mudancas.addFirst(texto);
        while (mudancas.size() > MAXIMO_DE_MUDANCAS) {
            mudancas.removeLast();
        }
    }
}
