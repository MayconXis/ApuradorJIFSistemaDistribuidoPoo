package br.edu.ifg.apurador.persistencia;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface EventoRepository extends JpaRepository<EventoEntidade, Long> {

    Optional<EventoEntidade> findByEventoId(String eventoId);

    List<EventoEntidade> findByChaveIdAndEstadoOrderBySeqAsc(String chaveId, String estado);

    long countByEstado(String estado);

    long countByAplicacoesGreaterThan(int aplicacoes);

    @Query("select distinct e.chaveId from EventoEntidade e where e.estado = 'PENDENTE' and e.recebidoEm < ?1")
    List<String> chavesComPendentesDesde(Instant limite);
}
