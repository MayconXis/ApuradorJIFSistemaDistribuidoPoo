package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.ConfrontoDireto;
import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import br.edu.ifg.apurador.core.desempate.MaiorSaldo;
import br.edu.ifg.apurador.core.desempate.MaisMarcados;
import br.edu.ifg.apurador.core.desempate.MaisVitorias;
import br.edu.ifg.apurador.core.desempate.MenosCartoesAmarelos;
import br.edu.ifg.apurador.core.desempate.MenosCartoesVermelhos;
import br.edu.ifg.apurador.core.desempate.MenosSofridos;
import br.edu.ifg.apurador.core.desempate.Sorteio;
import java.util.ArrayList;
import java.util.List;

public class Futsal extends ModalidadeDeGols {

    public Futsal() {
        super("Futsal");
    }

    @Override
    public List<CriterioDesempate> criterios() {
        List<CriterioDesempate> lista = new ArrayList<>();
        lista.add(new ConfrontoDireto(this));
        lista.add(new MaisVitorias());
        lista.add(new MaiorSaldo());
        lista.add(new MaisMarcados());
        lista.add(new MenosSofridos());
        lista.add(new MenosCartoesVermelhos());
        lista.add(new MenosCartoesAmarelos());
        lista.add(new Sorteio());
        return lista;
    }
}
