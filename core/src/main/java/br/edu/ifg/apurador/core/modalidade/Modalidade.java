package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import br.edu.ifg.apurador.core.desempate.RegraDePontuacao;
import br.edu.ifg.apurador.core.sumula.Lado;
import br.edu.ifg.apurador.core.sumula.Partida;
import br.edu.ifg.apurador.core.sumula.Placar;
import java.util.Collection;
import java.util.List;
import java.util.Locale;

public abstract class Modalidade implements RegraDePontuacao {

    private final String nome;

    protected Modalidade(String nome) {
        if (nome == null || nome.trim().isEmpty()) {
            throw new IllegalArgumentException("A modalidade precisa de um nome.");
        }
        this.nome = nome.trim();
    }

    @Override
    public abstract int pontosPara(Placar placar, Lado lado);

    public abstract List<CriterioDesempate> criterios();

    public abstract Placar placarDeWO(Lado ausente, Collection<Partida> jogosDaChave);

    public void validar(Placar placar) {
        if (placar == null) {
            throw new IllegalArgumentException("Informe o placar.");
        }
    }

    public final String getNome() {
        return nome;
    }

    public final String getCodigo() {
        return nome.toUpperCase(Locale.ROOT);
    }

    @Override
    public boolean equals(Object outro) {
        return outro != null && getClass() == outro.getClass();
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return nome;
    }
}
