package br.edu.ifg.apurador.dispatcher;

import java.util.ArrayList;
import java.util.List;

public class NovaChaveRequest {

    private String id;
    private String nome;
    private String modalidade;
    private List<String> equipes = new ArrayList<>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getModalidade() {
        return modalidade;
    }

    public void setModalidade(String modalidade) {
        this.modalidade = modalidade;
    }

    public List<String> getEquipes() {
        return equipes;
    }

    public void setEquipes(List<String> equipes) {
        this.equipes = equipes;
    }
}
