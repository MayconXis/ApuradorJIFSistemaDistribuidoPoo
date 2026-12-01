package br.edu.ifg.apurador.cluster.despacho;

public final class Tarefa {

    public static final String NOVO_EVENTO = "NOVO_EVENTO";
    public static final String REATRIBUICAO = "REATRIBUICAO";
    public static final String VARREDURA = "VARREDURA";

    private final String chaveId;
    private final String motivo;

    public Tarefa(String chaveId, String motivo) {
        if (chaveId == null || chaveId.isEmpty()) {
            throw new IllegalArgumentException("A tarefa precisa da chave.");
        }
        this.chaveId = chaveId;
        this.motivo = motivo;
    }

    public String getChaveId() {
        return chaveId;
    }

    public String getMotivo() {
        return motivo;
    }

    @Override
    public String toString() {
        return "Tarefa{" + chaveId + ", " + motivo + "}";
    }
}
