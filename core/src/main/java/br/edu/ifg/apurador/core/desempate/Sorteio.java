package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.sumula.Equipe;
import br.edu.ifg.apurador.core.sumula.Partida;
import java.util.Collection;

public final class Sorteio implements CriterioDesempate {

    @Override
    public String nome() {
        return "Sorteio";
    }

    @Override
    public boolean aplicavelA(int qtdEquipesEmpatadas) {
        return qtdEquipesEmpatadas >= 2;
    }

    @Override
    public boolean restritoAosEmpatados() {
        return false;
    }

    @Override
    public int comparar(Equipe a, Equipe b, Collection<Partida> jogos) {
        return 0;
    }

    @Override
    public String toString() {
        return nome();
    }
}
