package com.cisbafappback.repository;

import com.cisbafappback.domain.Colaborador;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ColaboradorRepository extends JpaRepository<Colaborador, Long> {
    boolean existsByCpf(String cpf);

    boolean existsByMatricula(String matricula);
}
