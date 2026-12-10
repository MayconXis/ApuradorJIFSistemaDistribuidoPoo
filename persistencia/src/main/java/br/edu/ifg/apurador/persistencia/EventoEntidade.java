package br.edu.ifg.apurador.persistencia;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "evento")
public class EventoEntidade {

    public static final String PENDENTE = "PENDENTE";
    public static final String APLICADO = "APLICADO";
    public static final String SUPERADO = "SUPERADO";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long seq;

    @Column(unique = true, nullable = false)
    private String eventoId;

    private String chaveId;
    private String partidaId;
    private int placarMandante;
    private int placarVisitante;
    private String estado;
    private String worker;
    private String motivo;
    private int aplicacoes;
    private Instant recebidoEm;

    protected EventoEntidade() {
    }

    public EventoEntidade(String eventoId, String chaveId, String partidaId, int placarMandante, int placarVisitante) {
        this.eventoId = eventoId;
        this.chaveId = chaveId;
        this.partidaId = partidaId;
        this.placarMandante = placarMandante;
        this.placarVisitante = placarVisitante;
        this.estado = PENDENTE;
        this.recebidoEm = Instant.now();
    }

    public void marcarAplicado(String porWorker) {
        estado = APLICADO;
        worker = porWorker;
        aplicacoes++;
    }

    public void marcarSuperado(String porWorker) {
        estado = SUPERADO;
        worker = porWorker;
        motivo = "A partida já tem um resultado mais novo.";
    }

    public Long getSeq() {
        return seq;
    }

    public String getEventoId() {
        return eventoId;
    }

    public String getChaveId() {
        return chaveId;
    }

    public String getPartidaId() {
        return partidaId;
    }

    public int getPlacarMandante() {
        return placarMandante;
    }

    public int getPlacarVisitante() {
        return placarVisitante;
    }

    public String getEstado() {
        return estado;
    }

    public String getWorker() {
        return worker;
    }

    public String getMotivo() {
        return motivo;
    }

    public int getAplicacoes() {
        return aplicacoes;
    }

    public Instant getRecebidoEm() {
        return recebidoEm;
    }
}
