package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.ConfrontoDireto;
import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import br.edu.ifg.apurador.core.desempate.Marcados;
import br.edu.ifg.apurador.core.desempate.MaisVitorias;
import br.edu.ifg.apurador.core.desempate.Saldo;
import java.util.ArrayList;
import java.util.List;

public class Voleibol extends Modalidade {

    public Voleibol() {
        super("Voleibol");
    }

    @Override
    public int pontosPara(int setsVencidos, int setsPerdidos) {
        if (setsVencidos == 2 && setsPerdidos == 0) {
            return 3;
        }
        if (setsVencidos == 2 && setsPerdidos == 1) {
            return 2;
        }
        if (setsVencidos == 1) {
            return 1;
        }
        return 0;
    }

    @Override
    public void validar(int setsMandante, int setsVisitante) {
        super.validar(setsMandante, setsVisitante);
        int maior = Math.max(setsMandante, setsVisitante);
        int menor = Math.min(setsMandante, setsVisitante);
        if (maior != 2 || menor > 1) {
            throw new IllegalArgumentException("No voleibol o placar é em sets e deve ser 2x0 ou 2x1.");
        }
    }

    @Override
    public List<CriterioDesempate> criterios() {
        List<CriterioDesempate> lista = new ArrayList<>();
        lista.add(new ConfrontoDireto());
        lista.add(new MaisVitorias());
        lista.add(new Saldo("Saldo de sets"));
        lista.add(new Marcados("Sets vencidos"));
        return lista;
    }
}
