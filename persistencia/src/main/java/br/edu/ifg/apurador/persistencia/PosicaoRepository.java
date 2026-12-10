package br.edu.ifg.apurador.persistencia;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PosicaoRepository extends JpaRepository<PosicaoEntidade, Long> {

    List<PosicaoEntidade> findByChaveIdOrderByColocacaoAsc(String chaveId);

    void deleteByChaveId(String chaveId);
}
