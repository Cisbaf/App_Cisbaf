package com.cisbafappback.repository;

import com.cisbafappback.domain.Colaborador;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ColaboradorRepository extends JpaRepository<Colaborador, Long> {
    Optional<Colaborador> findByCpf(String cpf);

    boolean existsByCpf(String cpf);

    boolean existsByMatricula(String matricula);
}
