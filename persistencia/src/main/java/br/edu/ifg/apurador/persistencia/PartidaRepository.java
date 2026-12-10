package br.edu.ifg.apurador.persistencia;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PartidaRepository extends JpaRepository<PartidaEntidade, String> {

    List<PartidaEntidade> findByChaveIdOrderByIdAsc(String chaveId);
}
