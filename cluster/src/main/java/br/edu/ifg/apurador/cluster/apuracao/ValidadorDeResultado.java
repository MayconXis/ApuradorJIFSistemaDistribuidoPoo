package br.edu.ifg.apurador.cluster.apuracao;

import br.edu.ifg.apurador.core.modalidade.Modalidade;

public final class ValidadorDeResultado {

    public String validar(EventoDeResultado evento, PartidaGravada partida, Modalidade modalidade) {
        if (partida == null) {
            return "A partida " + evento.getPartidaId() + " não existe.";
        }
        if (evento.getChaveId() != null && !evento.getChaveId().equals(partida.getChaveId())) {
            return "A partida " + partida.getId() + " não é da chave " + evento.getChaveId() + ".";
        }
        try {
            evento.disciplina();
            if (evento.isWo()) {
                if (evento.getAusente() == null) {
                    return "No WO, informe qual lado não compareceu.";
                }
                return null;
            }
            if (evento.getPlacarMandante() < 0 || evento.getPlacarVisitante() < 0) {
                return "Placar não pode ser negativo.";
            }
            modalidade.validar(evento.placar());
            return null;
        } catch (IllegalArgumentException invalido) {
            return invalido.getMessage();
        }
    }
}
