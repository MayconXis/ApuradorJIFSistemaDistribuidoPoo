package br.edu.ifg.apurador.worker;

import br.edu.ifg.apurador.core.tabela.Classificador;
import br.edu.ifg.apurador.core.tabela.Posicao;
import br.edu.ifg.apurador.persistencia.ChaveEntidade;
import br.edu.ifg.apurador.persistencia.ChaveRepository;
import br.edu.ifg.apurador.persistencia.EventoEntidade;
import br.edu.ifg.apurador.persistencia.EventoRepository;
import br.edu.ifg.apurador.persistencia.PartidaEntidade;
import br.edu.ifg.apurador.persistencia.PartidaRepository;
import br.edu.ifg.apurador.persistencia.PosicaoEntidade;
import br.edu.ifg.apurador.persistencia.PosicaoRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApuracaoService {

    private final ChaveRepository chaveRepository;
    private final PartidaRepository partidaRepository;
    private final EventoRepository eventoRepository;
    private final PosicaoRepository posicaoRepository;
    private final String workerId;

    public ApuracaoService(ChaveRepository chaveRepository, PartidaRepository partidaRepository,
                           EventoRepository eventoRepository, PosicaoRepository posicaoRepository,
                           @Value("${apurador.worker.id}") String workerId) {
        this.chaveRepository = chaveRepository;
        this.partidaRepository = partidaRepository;
        this.eventoRepository = eventoRepository;
        this.posicaoRepository = posicaoRepository;
        this.workerId = workerId;
    }

    @Transactional
    public int processar(String chaveId) {
        ChaveEntidade chave = chaveRepository.travar(chaveId).orElse(null);
        if (chave == null) {
            return 0;
        }
        List<EventoEntidade> pendentes = eventoRepository.findByChaveIdAndEstadoOrderBySeqAsc(chaveId, EventoEntidade.PENDENTE);
        if (pendentes.isEmpty()) {
            return 0;
        }

        int aplicados = 0;
        for (EventoEntidade evento : pendentes) {
            PartidaEntidade partida = partidaRepository.findById(evento.getPartidaId()).orElseThrow();
            if (partida.getSeqAplicada() > evento.getSeq()) {
                evento.marcarSuperado(workerId);
            } else {
                partida.receberResultado(evento);
                evento.marcarAplicado(workerId);
                aplicados++;
            }
        }

        if (aplicados > 0) {
            List<PartidaEntidade> partidas = partidaRepository.findByChaveIdOrderByIdAsc(chaveId);
            List<Posicao> tabela = new Classificador().classificar(chave.montarChave(partidas));
            posicaoRepository.deleteByChaveId(chaveId);
            for (Posicao posicao : tabela) {
                posicaoRepository.save(new PosicaoEntidade(chaveId, posicao));
            }
            chave.avancarVersao();
        }
        return aplicados;
    }
}
