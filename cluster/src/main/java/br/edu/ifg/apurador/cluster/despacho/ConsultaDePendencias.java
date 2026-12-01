package br.edu.ifg.apurador.cluster.despacho;

import java.util.List;

public interface ConsultaDePendencias {

    List<String> chavesConhecidas();

    List<String> chavesComPendentes(long idadeMinimaMs);
}
