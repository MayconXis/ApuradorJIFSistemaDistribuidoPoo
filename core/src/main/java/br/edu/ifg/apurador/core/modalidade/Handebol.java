package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.ConfrontoDireto;
import br.edu.ifg.apurador.core.desempate.CriterioBase;
import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import br.edu.ifg.apurador.core.desempate.GolAverage;
import br.edu.ifg.apurador.core.desempate.MaiorSaldo;
import br.edu.ifg.apurador.core.desempate.MaisMarcados;
import br.edu.ifg.apurador.core.desempate.MaisVitorias;
import br.edu.ifg.apurador.core.desempate.MenosSancoes;
import br.edu.ifg.apurador.core.desempate.MenosSofridos;
import br.edu.ifg.apurador.core.desempate.Sorteio;
import java.util.ArrayList;
import java.util.List;

public class Handebol extends ModalidadeDeGols {

    private static final int SEM_LIMITE = CriterioBase.SEM_LIMITE;
    private static final boolean NA_FASE = false;
    private static final boolean ENTRE_EMPATADAS = true;

    public Handebol() {
        super("Handebol");
    }

    @Override
    public List<CriterioDesempate> criterios() {
        List<CriterioDesempate> lista = new ArrayList<>();

        lista.add(new ConfrontoDireto(this));
        lista.add(new MaisVitorias(2, 2, NA_FASE));
        lista.add(new MaiorSaldo(2, 2, NA_FASE));
        lista.add(new MenosSofridos(2, 2, NA_FASE));
        lista.add(new MaisMarcados(2, 2, NA_FASE));
        lista.add(new GolAverage(2, 2, NA_FASE));
        lista.add(new MenosSancoes(2, 2, NA_FASE));

        lista.add(new MaisVitorias(3, SEM_LIMITE, NA_FASE));
        lista.add(new ConfrontoDireto(this, 3, SEM_LIMITE));
        lista.add(new MaiorSaldo(3, SEM_LIMITE, ENTRE_EMPATADAS));
        lista.add(new MenosSofridos(3, SEM_LIMITE, ENTRE_EMPATADAS));
        lista.add(new MaisMarcados(3, SEM_LIMITE, ENTRE_EMPATADAS));
        lista.add(new MaiorSaldo(3, SEM_LIMITE, NA_FASE));
        lista.add(new MenosSofridos(3, SEM_LIMITE, NA_FASE));
        lista.add(new MaisMarcados(3, SEM_LIMITE, NA_FASE));
        lista.add(new GolAverage(3, SEM_LIMITE, ENTRE_EMPATADAS));
        lista.add(new GolAverage(3, SEM_LIMITE, NA_FASE));
        lista.add(new MenosSancoes(3, SEM_LIMITE, ENTRE_EMPATADAS));
        lista.add(new MenosSancoes(3, SEM_LIMITE, NA_FASE));

        lista.add(new Sorteio());
        return lista;
    }
}
