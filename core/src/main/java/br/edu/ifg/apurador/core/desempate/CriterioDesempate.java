package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.tabela.Campanha;
import br.edu.ifg.apurador.core.tabela.Partida;
import java.util.List;

public interface CriterioDesempate {

    String getNome();

    boolean valePara(int quantidadeDeEmpatadas);

    int comparar(Campanha a, Campanha b, List<Partida> partidas);
}
