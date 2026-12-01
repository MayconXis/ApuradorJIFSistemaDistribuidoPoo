package br.edu.ifg.apurador.cluster.apuracao;

public interface AcaoNaChave<T> {

    T executar(TransacaoDaChave transacao);
}
