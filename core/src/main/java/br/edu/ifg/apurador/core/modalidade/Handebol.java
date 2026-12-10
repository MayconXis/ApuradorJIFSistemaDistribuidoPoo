package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.ConfrontoDireto;
import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import br.edu.ifg.apurador.core.desempate.Marcados;
import br.edu.ifg.apurador.core.desempate.MaisVitorias;
import br.edu.ifg.apurador.core.desempate.MenosSofridos;
import br.edu.ifg.apurador.core.desempate.Saldo;
import java.util.ArrayList;
import java.util.List;

public class Handebol extends Modalidade {

    public Handebol() {
        super("Handebol");
    }

    @Override
    public List<CriterioDesempate> criterios() {
        List<CriterioDesempate> lista = new ArrayList<>();
        lista.add(new ConfrontoDireto());
        lista.add(new MaisVitorias());
        lista.add(new Saldo("Saldo de gols"));
        lista.add(new MenosSofridos("Gols sofridos"));
        lista.add(new Marcados("Gols marcados"));
        return lista;
    }
}
