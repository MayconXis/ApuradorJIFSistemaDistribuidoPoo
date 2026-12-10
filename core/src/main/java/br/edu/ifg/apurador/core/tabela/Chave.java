package br.edu.ifg.apurador.core.tabela;

import br.edu.ifg.apurador.core.modalidade.Modalidade;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Chave {

    private final String nome;
    private final Modalidade modalidade;
    private final Map<String, Campanha> campanhas = new LinkedHashMap<>();
    private final List<Partida> partidas = new ArrayList<>();

    public Chave(String nome, Modalidade modalidade, List<String> equipes) {
        if (equipes.size() < 2) {
            throw new IllegalArgumentException("A chave precisa de pelo menos duas equipes.");
        }
        this.nome = nome;
        this.modalidade = modalidade;
        for (String equipe : equipes) {
            if (campanhas.containsKey(equipe)) {
                throw new IllegalArgumentException("Equipe repetida na chave: " + equipe);
            }
            campanhas.put(equipe, new Campanha(equipe));
        }
    }

    public void registrar(Partida partida) {
        Campanha mandante = campanhas.get(partida.getMandante());
        Campanha visitante = campanhas.get(partida.getVisitante());
        if (mandante == null || visitante == null) {
            throw new IllegalArgumentException("A partida " + partida.getId() + " tem equipe que não é da chave.");
        }
        for (Partida outra : partidas) {
            if (outra.envolve(partida.getMandante()) && outra.envolve(partida.getVisitante())) {
                throw new IllegalArgumentException(partida.getMandante() + " e " + partida.getVisitante()
                        + " só se enfrentam uma vez na chave.");
            }
        }
        int pm = partida.getPlacarMandante();
        int pv = partida.getPlacarVisitante();
        modalidade.validar(pm, pv);
        partidas.add(partida);
        mandante.registrar(pm, pv, modalidade.pontosPara(pm, pv));
        visitante.registrar(pv, pm, modalidade.pontosPara(pv, pm));
    }

    public Campanha campanhaDe(String equipe) {
        return campanhas.get(equipe);
    }

    public List<Campanha> getCampanhas() {
        return new ArrayList<>(campanhas.values());
    }

    public List<Partida> getPartidas() {
        return new ArrayList<>(partidas);
    }

    public String getNome() {
        return nome;
    }

    public Modalidade getModalidade() {
        return modalidade;
    }
}
