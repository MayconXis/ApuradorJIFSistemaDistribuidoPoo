package br.edu.ifg.apurador.persistencia;

import br.edu.ifg.apurador.core.tabela.Campanha;
import br.edu.ifg.apurador.core.tabela.Posicao;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "posicao")
public class PosicaoEntidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String chaveId;
    private int colocacao;
    private String equipe;
    private int pontos;
    private int jogos;
    private int vitorias;
    private int empates;
    private int derrotas;
    private int pro;
    private int contra;
    private String criterio;

    protected PosicaoEntidade() {
    }

    public PosicaoEntidade(String chaveId, Posicao posicao) {
        Campanha campanha = posicao.getCampanha();
        this.chaveId = chaveId;
        this.colocacao = posicao.getColocacao();
        this.equipe = posicao.getEquipe();
        this.criterio = posicao.getCriterio();
        this.pontos = campanha.getPontos();
        this.jogos = campanha.getJogos();
        this.vitorias = campanha.getVitorias();
        this.empates = campanha.getEmpates();
        this.derrotas = campanha.getDerrotas();
        this.pro = campanha.getPro();
        this.contra = campanha.getContra();
    }

    public boolean mesmaPosicao(Posicao posicao) {
        return colocacao == posicao.getColocacao()
                && equipe.equals(posicao.getEquipe())
                && pontos == posicao.getCampanha().getPontos()
                && criterio.equals(posicao.getCriterio());
    }

    public String getChaveId() {
        return chaveId;
    }

    public int getColocacao() {
        return colocacao;
    }

    public String getEquipe() {
        return equipe;
    }

    public int getPontos() {
        return pontos;
    }

    public int getJogos() {
        return jogos;
    }

    public int getVitorias() {
        return vitorias;
    }

    public int getEmpates() {
        return empates;
    }

    public int getDerrotas() {
        return derrotas;
    }

    public int getPro() {
        return pro;
    }

    public int getContra() {
        return contra;
    }

    public int getSaldo() {
        return pro - contra;
    }

    public String getCriterio() {
        return criterio;
    }
}
