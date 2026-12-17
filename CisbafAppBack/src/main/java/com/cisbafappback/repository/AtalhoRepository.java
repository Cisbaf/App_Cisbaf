package com.cisbafappback.repository;

import com.cisbafappback.domain.Atalho;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AtalhoRepository extends JpaRepository<Atalho, Long> {
    List<Atalho> findAllByOrderByOrdem();

    List<Atalho> findBySomenteColaboradorFalseOrderByOrdem();
}
