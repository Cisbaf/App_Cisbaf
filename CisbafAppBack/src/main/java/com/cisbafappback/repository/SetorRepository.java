package com.cisbafappback.repository;

import com.cisbafappback.domain.Setor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SetorRepository extends JpaRepository<Setor, Long> {
    List<Setor> findAllByOrderByNome();
}
