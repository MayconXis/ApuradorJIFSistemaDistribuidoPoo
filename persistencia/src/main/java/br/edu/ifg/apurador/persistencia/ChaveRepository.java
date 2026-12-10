package br.edu.ifg.apurador.persistencia;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ChaveRepository extends JpaRepository<ChaveEntidade, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from ChaveEntidade c where c.id = ?1")
    Optional<ChaveEntidade> travar(String id);

    List<ChaveEntidade> findAllByOrderByNomeAsc();
}
