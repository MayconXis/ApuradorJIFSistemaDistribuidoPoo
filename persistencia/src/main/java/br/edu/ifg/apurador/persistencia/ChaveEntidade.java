package br.edu.ifg.apurador.persistencia;

import br.edu.ifg.apurador.core.modalidade.Modalidade;
import br.edu.ifg.apurador.core.tabela.Chave;
import br.edu.ifg.apurador.core.tabela.Partida;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "chave")
public class ChaveEntidade {

    @Id
    private String id;
    private String nome;
    private String modalidade;
    private String equipes;
    private long versao;

    protected ChaveEntidade() {
    }

    public ChaveEntidade(String id, String nome, String modalidade, List<String> equipes) {
        this.id = id;
        this.nome = nome;
        this.modalidade = modalidade;
        this.equipes = String.join(",", equipes);
        this.versao = 0;
    }

    public Chave montarChave(List<PartidaEntidade> partidas) {
        Chave chave = new Chave(nome, Modalidade.porNome(modalidade), getEquipes());
        for (PartidaEntidade partida : partidas) {
            if (partida.temResultado()) {
                chave.registrar(new Partida(partida.getId(), partida.getMandante(), partida.getVisitante(),
                        partida.getPlacarMandante(), partida.getPlacarVisitante()));
            }
        }
        return chave;
    }

    public void avancarVersao() {
        versao++;
    }

    public String getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getModalidade() {
        return modalidade;
    }

    public List<String> getEquipes() {
        return new ArrayList<>(Arrays.asList(equipes.split(",")));
    }

    public long getVersao() {
        return versao;
    }
}
