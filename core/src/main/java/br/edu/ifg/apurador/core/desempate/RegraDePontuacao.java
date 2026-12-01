package br.edu.ifg.apurador.core.desempate;

import br.edu.ifg.apurador.core.sumula.Lado;
import br.edu.ifg.apurador.core.sumula.Placar;

public interface RegraDePontuacao {

    int pontosPara(Placar placar, Lado lado);
}
