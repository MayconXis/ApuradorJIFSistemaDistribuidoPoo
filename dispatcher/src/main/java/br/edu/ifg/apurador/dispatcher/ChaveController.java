package br.edu.ifg.apurador.dispatcher;

import br.edu.ifg.apurador.persistencia.ChaveEntidade;
import br.edu.ifg.apurador.persistencia.PartidaEntidade;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chaves")
public class ChaveController {

    private final ChaveService chaveService;

    public ChaveController(ChaveService chaveService) {
        this.chaveService = chaveService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> criar(@RequestBody NovaChaveRequest pedido) {
        return chaveService.criar(pedido);
    }

    @GetMapping
    public List<ChaveEntidade> listar() {
        return chaveService.listar();
    }

    @GetMapping("/{id}/partidas")
    public List<PartidaEntidade> partidas(@PathVariable String id) {
        return chaveService.partidas(id);
    }

    @GetMapping("/{id}/classificacao")
    public Map<String, Object> classificacao(@PathVariable String id) {
        return chaveService.classificacao(id);
    }
}
