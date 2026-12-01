package br.edu.ifg.apurador.cluster.despacho;

import br.edu.ifg.apurador.cluster.apuracao.DadosDaChave;
import br.edu.ifg.apurador.cluster.apuracao.EventoDeResultado;
import br.edu.ifg.apurador.cluster.apuracao.PartidaGravada;

public interface RegistroDeEventos {

    PartidaGravada partida(String partidaId);

    DadosDaChave chave(String chaveId);

    Recibo gravarPendente(EventoDeResultado evento);
}
