package com.cisbafappback.repository;

import com.cisbafappback.domain.Colaborador;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ColaboradorRepository extends JpaRepository<Colaborador, Long> {
    Optional<Colaborador> findByCpf(String cpf);

    // Traz o setor junto, para a lista não fazer uma consulta por pessoa
    @Override
    @EntityGraph(attributePaths = "setor")
    Page<Colaborador> findAll(Pageable pagina);

    boolean existsByAdminTrue();

    boolean existsByCpf(String cpf);

    boolean existsByMatricula(String matricula);
}
