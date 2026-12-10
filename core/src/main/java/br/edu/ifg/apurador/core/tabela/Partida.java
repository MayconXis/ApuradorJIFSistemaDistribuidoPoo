package br.edu.ifg.apurador.core.tabela;

public class Partida {

    private final String id;
    private final String mandante;
    private final String visitante;
    private final int placarMandante;
    private final int placarVisitante;

    public Partida(String id, String mandante, String visitante, int placarMandante, int placarVisitante) {
        if (mandante.equals(visitante)) {
            throw new IllegalArgumentException("A partida precisa de duas equipes diferentes.");
        }
        this.id = id;
        this.mandante = mandante;
        this.visitante = visitante;
        this.placarMandante = placarMandante;
        this.placarVisitante = placarVisitante;
    }

    public boolean envolve(String equipe) {
        return mandante.equals(equipe) || visitante.equals(equipe);
    }

    public int placarDe(String equipe) {
        if (equipe.equals(mandante)) {
            return placarMandante;
        }
        return placarVisitante;
    }

    public int placarContra(String equipe) {
        if (equipe.equals(mandante)) {
            return placarVisitante;
        }
        return placarMandante;
    }

    public String getId() {
        return id;
    }

    public String getMandante() {
        return mandante;
    }

    public String getVisitante() {
        return visitante;
    }

    public int getPlacarMandante() {
        return placarMandante;
    }

    public int getPlacarVisitante() {
        return placarVisitante;
    }

    @Override
    public String toString() {
        return mandante + " " + placarMandante + "x" + placarVisitante + " " + visitante;
    }
}
