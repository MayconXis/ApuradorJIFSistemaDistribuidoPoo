package br.edu.ifg.apurador.core.sumula;

public enum Lado {
    MANDANTE,
    VISITANTE;

    public Lado oposto() {
        return this == MANDANTE ? VISITANTE : MANDANTE;
    }
}
