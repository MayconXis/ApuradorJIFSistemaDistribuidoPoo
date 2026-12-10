package br.edu.ifg.apurador.dispatcher;

import br.edu.ifg.apurador.persistencia.EventoEntidade;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ResultadoController {

    private final ResultadoService resultadoService;

    public ResultadoController(ResultadoService resultadoService) {
        this.resultadoService = resultadoService;
    }

    @PostMapping("/api/resultados")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String, Object> registrar(@RequestBody ResultadoRequest pedido) {
        return resultadoService.registrar(pedido);
    }

    @GetMapping("/api/eventos/{eventoId}")
    public EventoEntidade evento(@PathVariable String eventoId) {
        return resultadoService.buscarEvento(eventoId);
    }

    @GetMapping("/api/consistencia")
    public Map<String, Object> conferir() {
        return resultadoService.conferir();
    }
}
