package br.edu.ifg.apurador.dispatcher;

import br.edu.ifg.apurador.core.modalidade.Modalidade;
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
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class ResultadoService {

    private static final Logger log = LoggerFactory.getLogger(ResultadoService.class);

    private final EventoRepository eventoRepository;
    private final PartidaRepository partidaRepository;
    private final ChaveRepository chaveRepository;
    private final PosicaoRepository posicaoRepository;
    private final Coordenador coordenador;

    public ResultadoService(EventoRepository eventoRepository, PartidaRepository partidaRepository,
                            ChaveRepository chaveRepository, PosicaoRepository posicaoRepository,
                            Coordenador coordenador) {
        this.eventoRepository = eventoRepository;
        this.partidaRepository = partidaRepository;
        this.chaveRepository = chaveRepository;
        this.posicaoRepository = posicaoRepository;
        this.coordenador = coordenador;
    }

    public Map<String, Object> registrar(ResultadoRequest pedido) {
        String eventoId = pedido.getEventoId();
        if (eventoId == null || eventoId.isBlank()) {
            eventoId = UUID.randomUUID().toString();
        }

        Optional<EventoEntidade> repetido = eventoRepository.findByEventoId(eventoId);
        if (repetido.isPresent()) {
            return recibo(repetido.get(), false, null);
        }

        if (pedido.getPartidaId() == null || pedido.getPartidaId().isBlank()) {
            throw new IllegalArgumentException("Informe a partida.");
        }
        if (pedido.getPlacarMandante() == null || pedido.getPlacarVisitante() == null) {
            throw new IllegalArgumentException("Informe o placar das duas equipes.");
        }
        PartidaEntidade partida = partidaRepository.findById(pedido.getPartidaId())
                .orElseThrow(() -> new IllegalArgumentException("A partida " + pedido.getPartidaId() + " não existe."));
        ChaveEntidade chave = chaveRepository.findById(partida.getChaveId()).orElseThrow();
        Modalidade.porNome(chave.getModalidade()).validar(pedido.getPlacarMandante(), pedido.getPlacarVisitante());

        EventoEntidade evento = new EventoEntidade(eventoId, chave.getId(), partida.getId(),
                pedido.getPlacarMandante(), pedido.getPlacarVisitante());
        try {
            evento = eventoRepository.saveAndFlush(evento);
        } catch (DataIntegrityViolationException mesmoIdAoMesmoTempo) {
            return recibo(eventoRepository.findByEventoId(eventoId).orElseThrow(), false, null);
        }

        String worker = coordenador.despachar(chave.getId());
        log.info("evento={} seq={} chave={} worker={}", eventoId, evento.getSeq(), chave.getId(), worker);
        return recibo(evento, true, worker);
    }

    public EventoEntidade buscarEvento(String eventoId) {
        return eventoRepository.findByEventoId(eventoId)
                .orElseThrow(() -> new IllegalArgumentException("Evento não encontrado: " + eventoId));
    }

    public Map<String, Object> conferir() {
        List<ChaveEntidade> chaves = chaveRepository.findAll();
        int comDivergencia = 0;
        for (ChaveEntidade chave : chaves) {
            if (!tabelaGravadaEstaCerta(chave)) {
                comDivergencia++;
            }
        }
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("eventos", eventoRepository.count());
        resposta.put("pendentes", eventoRepository.countByEstado(EventoEntidade.PENDENTE));
        resposta.put("aplicados", eventoRepository.countByEstado(EventoEntidade.APLICADO));
        resposta.put("superados", eventoRepository.countByEstado(EventoEntidade.SUPERADO));
        resposta.put("aplicadosMaisDeUmaVez", eventoRepository.countByAplicacoesGreaterThan(1));
        resposta.put("chaves", chaves.size());
        resposta.put("chavesInconsistentes", comDivergencia);
        return resposta;
    }

    private boolean tabelaGravadaEstaCerta(ChaveEntidade chave) {
        List<PartidaEntidade> partidas = partidaRepository.findByChaveIdOrderByIdAsc(chave.getId());
        List<PosicaoEntidade> gravada = posicaoRepository.findByChaveIdOrderByColocacaoAsc(chave.getId());
        boolean temResultado = false;
        for (PartidaEntidade partida : partidas) {
            if (partida.temResultado()) {
                temResultado = true;
            }
        }
        if (!temResultado) {
            return gravada.isEmpty();
        }
        List<Posicao> recalculada = new Classificador().classificar(chave.montarChave(partidas));
        if (recalculada.size() != gravada.size()) {
            return false;
        }
        for (int i = 0; i < recalculada.size(); i++) {
            if (!gravada.get(i).mesmaPosicao(recalculada.get(i))) {
                return false;
            }
        }
        return true;
    }

    private Map<String, Object> recibo(EventoEntidade evento, boolean novo, String worker) {
        Map<String, Object> recibo = new LinkedHashMap<>();
        recibo.put("eventoId", evento.getEventoId());
        recibo.put("seq", evento.getSeq());
        recibo.put("novo", novo);
        recibo.put("worker", worker);
        recibo.put("estado", evento.getEstado());
        return recibo;
    }
}
