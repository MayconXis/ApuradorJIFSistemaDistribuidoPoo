package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.sumula.Lado;
import br.edu.ifg.apurador.core.sumula.Partida;
import br.edu.ifg.apurador.core.sumula.Placar;
import java.util.Collection;

public abstract class ModalidadeDeGols extends Modalidade {

    protected static final int PONTOS_VITORIA = 3;
    protected static final int PONTOS_EMPATE = 1;
    protected static final int PONTOS_DERROTA = 0;

    protected ModalidadeDeGols(String nome) {
        super(nome);
    }

    @Override
    public int pontosPara(Placar placar, Lado lado) {
        Lado vencedor = placar.vencedor();
        if (vencedor == null) {
            return PONTOS_EMPATE;
        }
        return vencedor == lado ? PONTOS_VITORIA : PONTOS_DERROTA;
    }

    @Override
    public Placar placarDeWO(Lado ausente, Collection<Partida> jogosDaChave) {
        int golsDoVencedor = 1;
        int golsDoPerdedor = 0;
        int maiorDiferenca = 0;
        for (Partida partida : jogosDaChave) {
            if (partida.isWo() || !partida.temPlacar()) {
                continue;
            }
            Placar placar = partida.getPlacar();
            Lado vencedor = placar.vencedor();
            if (vencedor == null) {
                continue;
            }
            int diferenca = placar.diferenca();
            int gols = placar.de(vencedor);
            if (diferenca > maiorDiferenca || (diferenca == maiorDiferenca && gols > golsDoVencedor)) {
                maiorDiferenca = diferenca;
                golsDoVencedor = gols;
                golsDoPerdedor = placar.contra(vencedor);
            }
        }
        return ausente == Lado.VISITANTE
                ? new Placar(golsDoVencedor, golsDoPerdedor)
                : new Placar(golsDoPerdedor, golsDoVencedor);
    }
}
