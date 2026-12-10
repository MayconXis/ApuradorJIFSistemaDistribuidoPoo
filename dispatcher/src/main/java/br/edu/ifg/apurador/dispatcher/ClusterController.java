package br.edu.ifg.apurador.dispatcher;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ClusterController {

    private final Coordenador coordenador;

    public ClusterController(Coordenador coordenador) {
        this.coordenador = coordenador;
    }

    @GetMapping("/api/cluster")
    public Map<String, Object> visao() {
        return coordenador.visao();
    }

    @PostMapping("/interno/heartbeats")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void heartbeat(@RequestBody Map<String, String> corpo) {
        coordenador.receberHeartbeat(corpo.get("workerId"));
    }
}
