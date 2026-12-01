package br.edu.ifg.apurador.core.desempate;

public abstract class CriterioBase implements CriterioDesempate {

    public static final int SEM_LIMITE = Integer.MAX_VALUE;

    private final String nome;
    private final int minimo;
    private final int maximo;
    private final boolean restrito;

    protected CriterioBase(String nome, int minimo, int maximo, boolean restrito) {
        if (minimo < 2 || maximo < minimo) {
            throw new IllegalArgumentException("Faixa de equipes empatadas inválida.");
        }
        this.nome = nome;
        this.minimo = minimo;
        this.maximo = maximo;
        this.restrito = restrito;
    }

    @Override
    public final String nome() {
        return nome;
    }

    @Override
    public final boolean aplicavelA(int qtdEquipesEmpatadas) {
        return qtdEquipesEmpatadas >= minimo && qtdEquipesEmpatadas <= maximo;
    }

    @Override
    public final boolean restritoAosEmpatados() {
        return restrito;
    }

    protected static String rotulo(String base, boolean restrito) {
        return restrito ? base + " no confronto direto" : base;
    }

    protected static int maiorNaFrente(int valorA, int valorB) {
        return Integer.compare(valorB, valorA);
    }

    protected static int menorNaFrente(int valorA, int valorB) {
        return Integer.compare(valorA, valorB);
    }

    @Override
    public String toString() {
        return nome;
    }
}
