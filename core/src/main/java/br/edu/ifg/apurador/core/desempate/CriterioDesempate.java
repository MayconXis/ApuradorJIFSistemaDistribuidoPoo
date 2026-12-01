package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.sumula.Equipe;
import br.edu.ifg.apurador.core.sumula.Partida;
import java.util.Collection;

public interface CriterioDesempate {

    String nome();

    boolean aplicavelA(int qtdEquipesEmpatadas);

    boolean restritoAosEmpatados();

    int comparar(Equipe a, Equipe b, Collection<Partida> jogos);
}
