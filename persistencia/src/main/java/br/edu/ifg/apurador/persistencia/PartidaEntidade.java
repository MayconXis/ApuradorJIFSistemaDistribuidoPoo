package br.edu.ifg.apurador.persistencia;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "partida")
public class PartidaEntidade {

    public static final String AGENDADA = "AGENDADA";
    public static final String HOMOLOGADA = "HOMOLOGADA";
    public static final String RETIFICADA = "RETIFICADA";

    @Id
    private String id;
    private String chaveId;
    private String mandante;
    private String visitante;
    private String estado;
    private int placarMandante;
    private int placarVisitante;
    private long seqAplicada;

    protected PartidaEntidade() {
    }

    public PartidaEntidade(String id, String chaveId, String mandante, String visitante) {
        this.id = id;
        this.chaveId = chaveId;
        this.mandante = mandante;
        this.visitante = visitante;
        this.estado = AGENDADA;
    }

    public void receberResultado(EventoEntidade evento) {
        if (estado.equals(AGENDADA)) {
            estado = HOMOLOGADA;
        } else {
            estado = RETIFICADA;
        }
        placarMandante = evento.getPlacarMandante();
        placarVisitante = evento.getPlacarVisitante();
        seqAplicada = evento.getSeq();
    }

    public boolean temResultado() {
        return !estado.equals(AGENDADA);
    }

    public String getId() {
        return id;
    }

    public String getChaveId() {
        return chaveId;
    }

    public String getMandante() {
        return mandante;
    }

    public String getVisitante() {
        return visitante;
    }

    public String getEstado() {
        return estado;
    }

    public int getPlacarMandante() {
        return placarMandante;
    }

    public int getPlacarVisitante() {
        return placarVisitante;
    }

    public long getSeqAplicada() {
        return seqAplicada;
    }
}
