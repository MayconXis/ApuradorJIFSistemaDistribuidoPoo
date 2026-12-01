package br.edu.ifg.apurador.cluster.apuracao;

public interface HistoricoDaChave {

    <T> T comTrava(String chaveId, AcaoNaChave<T> acao);
}
