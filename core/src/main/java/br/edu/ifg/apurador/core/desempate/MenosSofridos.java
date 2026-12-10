package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.tabela.Campanha;
import br.edu.ifg.apurador.core.tabela.Partida;
import java.util.List;

public class MenosSofridos implements CriterioDesempate {

    private final String nome;

    public MenosSofridos(String nome) {
        this.nome = nome;
    }

    @Override
    public String getNome() {
        return nome;
    }

    @Override
    public boolean valePara(int quantidadeDeEmpatadas) {
        return true;
    }

    @Override
    public int comparar(Campanha a, Campanha b, List<Partida> partidas) {
        return Integer.compare(a.getContra(), b.getContra());
    }
}
