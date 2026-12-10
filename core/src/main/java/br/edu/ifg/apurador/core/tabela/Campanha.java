package br.edu.ifg.apurador.core.tabela;

public class Campanha {

    private final String equipe;
    private int pontos;
    private int jogos;
    private int vitorias;
    private int empates;
    private int derrotas;
    private int pro;
    private int contra;

    Campanha(String equipe) {
        this.equipe = equipe;
    }

    void registrar(int marcados, int sofridos, int pontosGanhos) {
        jogos++;
        pontos += pontosGanhos;
        pro += marcados;
        contra += sofridos;
        if (marcados > sofridos) {
            vitorias++;
        } else if (marcados == sofridos) {
            empates++;
        } else {
            derrotas++;
        }
    }

    public String getEquipe() {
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

    public int getPro() {
        return pro;
    }

    public int getContra() {
        return contra;
    }

    public int getSaldo() {
        return pro - contra;
    }
}
