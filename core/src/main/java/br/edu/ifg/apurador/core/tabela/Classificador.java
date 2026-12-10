package br.edu.ifg.apurador.core.tabela;

import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import java.util.ArrayList;
import java.util.List;

public class Classificador {

    public List<Posicao> classificar(Chave chave) {
        List<Campanha> campanhas = chave.getCampanhas();
        campanhas.sort((a, b) -> Integer.compare(b.getPontos(), a.getPontos()));

        List<Posicao> tabela = new ArrayList<>();
        int i = 0;
        while (i < campanhas.size()) {
            int pontos = campanhas.get(i).getPontos();
            List<Campanha> empatadas = new ArrayList<>();
            while (i < campanhas.size() && campanhas.get(i).getPontos() == pontos) {
                empatadas.add(campanhas.get(i));
                i++;
            }
            if (empatadas.size() == 1) {
                tabela.add(new Posicao(tabela.size() + 1, empatadas.get(0), "Pontos"));
            } else {
                desempatar(empatadas, chave, tabela);
            }
        }
        return tabela;
    }

    private void desempatar(List<Campanha> empatadas, Chave chave, List<Posicao> tabela) {
        List<CriterioDesempate> criterios = chave.getModalidade().criterios();
        for (CriterioDesempate criterio : criterios) {
            if (!criterio.valePara(empatadas.size())) {
                continue;
            }
            List<List<Campanha>> grupos = separar(empatadas, criterio, chave.getPartidas());
            if (grupos.size() == 1) {
                continue;
            }
            for (List<Campanha> grupo : grupos) {
                if (grupo.size() == 1) {
                    int colocacao = tabela.size() + 1;
                    tabela.add(new Posicao(colocacao, grupo.get(0), criterio.getNome()));
                } else {
                    desempatar(grupo, chave, tabela);
                }
            }
            return;
        }
        empatadas.sort((a, b) -> a.getEquipe().compareTo(b.getEquipe()));
        for (Campanha campanha : empatadas) {
            tabela.add(new Posicao(tabela.size() + 1, campanha, "Sorteio"));
        }
    }

    private List<List<Campanha>> separar(List<Campanha> empatadas, CriterioDesempate criterio, List<Partida> partidas) {
        List<Campanha> ordem = new ArrayList<>(empatadas);
        ordem.sort((a, b) -> criterio.comparar(a, b, partidas));

        List<List<Campanha>> grupos = new ArrayList<>();
        List<Campanha> atual = new ArrayList<>();
        for (Campanha campanha : ordem) {
            if (!atual.isEmpty() && criterio.comparar(atual.get(0), campanha, partidas) != 0) {
                grupos.add(atual);
                atual = new ArrayList<>();
            }
            atual.add(campanha);
        }
        grupos.add(atual);
        return grupos;
    }
}
