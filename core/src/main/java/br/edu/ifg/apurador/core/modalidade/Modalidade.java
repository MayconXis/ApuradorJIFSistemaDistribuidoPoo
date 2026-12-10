package br.edu.ifg.apurador.core.modalidade;

import br.edu.ifg.apurador.core.desempate.CriterioDesempate;
import java.util.List;

public abstract class Modalidade {

    private final String nome;

    protected Modalidade(String nome) {
        this.nome = nome;
    }

    public String getNome() {
        return nome;
    }

    public String getCodigo() {
        return nome.toUpperCase();
    }

    public int pontosPara(int marcados, int sofridos) {
        if (marcados > sofridos) {
            return 3;
        }
        if (marcados == sofridos) {
            return 1;
        }
        return 0;
    }

    public void validar(int placarMandante, int placarVisitante) {
        if (placarMandante < 0 || placarVisitante < 0) {
            throw new IllegalArgumentException("O placar não pode ser negativo.");
        }
    }

    public abstract List<CriterioDesempate> criterios();

    public static Modalidade porNome(String nome) {
        if (nome == null) {
            throw new IllegalArgumentException("Informe a modalidade.");
        }
        String codigo = nome.trim().toUpperCase();
        if (codigo.equals("FUTSAL")) {
            return new Futsal();
        }
        if (codigo.equals("VOLEIBOL")) {
            return new Voleibol();
        }
        if (codigo.equals("HANDEBOL")) {
            return new Handebol();
        }
        throw new IllegalArgumentException("Modalidade desconhecida: " + nome);
    }
}
