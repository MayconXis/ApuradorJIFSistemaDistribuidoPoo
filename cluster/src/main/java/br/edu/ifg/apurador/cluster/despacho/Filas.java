package br.edu.ifg.apurador.cluster.despacho;

public final class Filas {

    public static final String EXCHANGE_TAREFAS = "apuracao.tarefas";
    public static final String EXCHANGE_MORTAS = "apuracao.dlx";
    public static final String FILA_MORTAS = "apuracao.dlq";
    public static final String CABECALHO_MOTIVO = "motivo";

    private Filas() {
    }

    public static String filaDe(String worker) {
        return "apuracao.particao." + worker;
    }
}
