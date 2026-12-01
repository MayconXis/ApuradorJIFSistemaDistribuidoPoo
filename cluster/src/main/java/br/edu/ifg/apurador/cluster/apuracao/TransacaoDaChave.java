package br.edu.ifg.apurador.cluster.apuracao;

import java.util.List;

public interface TransacaoDaChave {

    DadosDaChave chave();

    List<EventoDeResultado> pendentes();

    List<PartidaGravada> partidas();

    void aplicar(EventoDeResultado evento, EstadoDaPartida novoEstado, String worker);

    void encerrar(EventoDeResultado evento, EstadoDoEvento estado, String motivo, String worker);

    void gravarClassificacao(List<LinhaDaTabela> linhas);
}
