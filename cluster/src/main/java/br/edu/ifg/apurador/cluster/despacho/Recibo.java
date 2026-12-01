package br.edu.ifg.apurador.cluster.despacho;

public final class Recibo {

    private final String eventoId;
    private final long seq;
    private final boolean novo;
    private final String worker;

    public Recibo(String eventoId, long seq, boolean novo, String worker) {
        this.eventoId = eventoId;
        this.seq = seq;
        this.novo = novo;
        this.worker = worker;
    }

    public String getEventoId() {
        return eventoId;
    }

    public long getSeq() {
        return seq;
    }

    public boolean isNovo() {
        return novo;
    }

    public String getWorker() {
        return worker;
    }

    public Recibo comWorker(String escolhido) {
        return new Recibo(eventoId, seq, novo, escolhido);
    }
}
