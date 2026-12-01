package br.edu.ifg.apurador.core.tabela;

import br.edu.ifg.apurador.core.sumula.Equipe;

public class Campanha {

    private final Equipe equipe;
    private int pontos;
    private int jogos;
    private int vitorias;
    private int empates;
    private int derrotas;

    Campanha(Equipe equipe) {
        this.equipe = equipe;
    }

    void registrar(int pontosGanhos, int resultado) {
        pontos += pontosGanhos;
        jogos++;
        if (resultado > 0) {
            vitorias++;
        } else if (resultado == 0) {
            empates++;
        } else {
            derrotas++;
        }
    }

    public Equipe getEquipe() {
        return equipe;
    }

    public int getPontos() {
        return pontos;
    }

    public int getJogos() {
        return jogos;
    }

    public int getVitorias() {
        return vitorias;
    }

    public int getEmpates() {
        return empates;
    }

    public int getDerrotas() {
        return derrotas;
    }

    @Override
    public String toString() {
        return equipe + ": " + pontos + " pts em " + jogos + " jogos";
    }
}
