package br.edu.ifg.apurador.core.tabela;

public class Posicao {

    private final int colocacao;
    private final Campanha campanha;
    private final String criterio;

    public Posicao(int colocacao, Campanha campanha, String criterio) {
        this.colocacao = colocacao;
        this.campanha = campanha;
        this.criterio = criterio;
    }

    public int getColocacao() {
        return colocacao;
    }

    public Campanha getCampanha() {
        return campanha;
    }

    public String getEquipe() {
        return campanha.getEquipe();
    }

    public String getCriterio() {
        return criterio;
    }

    @Override
    public String toString() {
        return colocacao + "º " + getEquipe() + " (" + criterio + ")";
    }
}
