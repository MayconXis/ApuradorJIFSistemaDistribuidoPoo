package br.edu.ifg.apurador.core.sumula;

import java.util.Arrays;

public final class Placar {

    private final int mandante;
    private final int visitante;
    private final int[][] parciais;

    public Placar(int mandante, int visitante) {
        this(mandante, visitante, new int[0][2]);
    }

    private Placar(int mandante, int visitante, int[][] parciais) {
        if (mandante < 0 || visitante < 0) {
            throw new IllegalArgumentException("Placar não pode ser negativo.");
        }
        this.mandante = mandante;
        this.visitante = visitante;
        this.parciais = copiar(parciais);
    }

    public static Placar emSets(int[][] parciais) {
        if (parciais == null || parciais.length == 0) {
            throw new IllegalArgumentException("Informe as parciais de pelo menos um set.");
        }
        int setsMandante = 0;
        int setsVisitante = 0;
        for (int[] set : parciais) {
            if (set == null || set.length != 2 || set[0] < 0 || set[1] < 0) {
                throw new IllegalArgumentException("Cada set precisa de dois valores não negativos.");
            }
            if (set[0] == set[1]) {
                throw new IllegalArgumentException("Um set não termina empatado.");
            }
            if (set[0] > set[1]) {
                setsMandante++;
            } else {
                setsVisitante++;
            }
        }
        return new Placar(setsMandante, setsVisitante, parciais);
    }

    public int de(Lado lado) {
        return lado == Lado.MANDANTE ? mandante : visitante;
    }

    public int contra(Lado lado) {
        return de(lado.oposto());
    }

    public Lado vencedor() {
        if (mandante == visitante) {
            return null;
        }
        return mandante > visitante ? Lado.MANDANTE : Lado.VISITANTE;
    }

    public boolean empate() {
        return mandante == visitante;
    }

    public int diferenca() {
        return Math.abs(mandante - visitante);
    }

    public boolean temParciais() {
        return parciais.length > 0;
    }

    public int[][] getParciais() {
        return copiar(parciais);
    }

    public int pontosNosSets(Lado lado) {
        int indice = lado == Lado.MANDANTE ? 0 : 1;
        int soma = 0;
        for (int[] set : parciais) {
            soma += set[indice];
        }
        return soma;
    }

    private static int[][] copiar(int[][] origem) {
        int[][] copia = new int[origem.length][];
        for (int i = 0; i < origem.length; i++) {
            copia[i] = Arrays.copyOf(origem[i], origem[i].length);
        }
        return copia;
    }

    @Override
    public boolean equals(Object outro) {
        if (this == outro) {
            return true;
        }
        if (!(outro instanceof Placar)) {
            return false;
        }
        Placar p = (Placar) outro;
        return mandante == p.mandante && visitante == p.visitante && Arrays.deepEquals(parciais, p.parciais);
    }

    @Override
    public int hashCode() {
        return 31 * (31 * mandante + visitante) + Arrays.deepHashCode(parciais);
    }

    @Override
    public String toString() {
        StringBuilder texto = new StringBuilder(mandante + "x" + visitante);
        if (temParciais()) {
            texto.append(" (");
            for (int i = 0; i < parciais.length; i++) {
                texto.append(i > 0 ? ", " : "").append(parciais[i][0]).append("-").append(parciais[i][1]);
            }
            texto.append(")");
        }
        return texto.toString();
    }
}
