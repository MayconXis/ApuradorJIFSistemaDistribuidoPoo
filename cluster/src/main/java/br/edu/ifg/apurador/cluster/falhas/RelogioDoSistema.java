package br.edu.ifg.apurador.cluster.falhas;

public final class RelogioDoSistema implements Relogio {

    @Override
    public long agora() {
        return System.nanoTime() / 1_000_000L;
    }
}
