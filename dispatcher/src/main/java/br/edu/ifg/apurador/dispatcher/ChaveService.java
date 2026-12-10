package br.edu.ifg.apurador.dispatcher;

import br.edu.ifg.apurador.core.modalidade.Modalidade;
import br.edu.ifg.apurador.persistencia.ChaveEntidade;
import br.edu.ifg.apurador.persistencia.ChaveRepository;
import br.edu.ifg.apurador.persistencia.PartidaEntidade;
import br.edu.ifg.apurador.persistencia.PartidaRepository;
import br.edu.ifg.apurador.persistencia.PosicaoRepository;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ChaveService {

    private final ChaveRepository chaveRepository;
    private final PartidaRepository partidaRepository;
    private final PosicaoRepository posicaoRepository;
    private final Coordenador coordenador;

    public ChaveService(ChaveRepository chaveRepository, PartidaRepository partidaRepository,
                        PosicaoRepository posicaoRepository, Coordenador coordenador) {
        this.chaveRepository = chaveRepository;
        this.partidaRepository = partidaRepository;
        this.posicaoRepository = posicaoRepository;
        this.coordenador = coordenador;
    }

    public Map<String, Object> criar(NovaChaveRequest pedido) {
        if (pedido.getNome() == null || pedido.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome da chave.");
        }
        Modalidade modalidade = Modalidade.porNome(pedido.getModalidade());

        List<String> equipes = new ArrayList<>();
        for (String equipe : pedido.getEquipes()) {
            if (equipe == null || equipe.isBlank()) {
                continue;
            }
            if (equipe.contains(",")) {
                throw new IllegalArgumentException("O nome da equipe não pode ter vírgula.");
            }
            if (!equipes.contains(equipe.trim())) {
                equipes.add(equipe.trim());
            }
        }
        if (equipes.size() < 3 || equipes.size() > 5) {
            throw new IllegalArgumentException("A chave deve ter de 3 a 5 equipes com nomes diferentes.");
        }

        String id = pedido.getId();
        if (id == null || id.isBlank()) {
            id = "chave-" + UUID.randomUUID().toString().substring(0, 8);
        }
        if (chaveRepository.existsById(id)) {
            throw new IllegalArgumentException("Já existe uma chave com o identificador " + id + ".");
        }

        ChaveEntidade chave = new ChaveEntidade(id, pedido.getNome().trim(), modalidade.getCodigo(), equipes);
        chaveRepository.save(chave);

        int numero = 1;
        for (int i = 0; i < equipes.size(); i++) {
            for (int j = i + 1; j < equipes.size(); j++) {
                partidaRepository.save(new PartidaEntidade(id + "-J" + numero, id, equipes.get(i), equipes.get(j)));
                numero++;
            }
        }

        String worker = coordenador.registrarChave(id);

        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("id", chave.getId());
        resposta.put("nome", chave.getNome());
        resposta.put("modalidade", chave.getModalidade());
        resposta.put("equipes", chave.getEquipes());
        resposta.put("versao", chave.getVersao());
        resposta.put("worker", worker);
        return resposta;
    }

    public List<ChaveEntidade> listar() {
        return chaveRepository.findAllByOrderByNomeAsc();
    }

    public List<PartidaEntidade> partidas(String chaveId) {
        return partidaRepository.findByChaveIdOrderByIdAsc(chaveId);
    }

    public Map<String, Object> classificacao(String chaveId) {
        ChaveEntidade chave = buscar(chaveId);
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("chaveId", chave.getId());
        resposta.put("nome", chave.getNome());
        resposta.put("modalidade", chave.getModalidade());
        resposta.put("versao", chave.getVersao());
        resposta.put("posicoes", posicaoRepository.findByChaveIdOrderByColocacaoAsc(chaveId));
        return resposta;
    }

    public ChaveEntidade buscar(String chaveId) {
        return chaveRepository.findById(chaveId)
                .orElseThrow(() -> new IllegalArgumentException("Chave não encontrada: " + chaveId));
    }
}
