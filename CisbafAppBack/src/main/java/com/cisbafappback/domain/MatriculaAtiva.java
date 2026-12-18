package com.cisbafappback.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Cópia local das matrículas sem rescisão na base do RH. Guarda só o número, sem nome nem CPF. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MatriculaAtiva {
    @Id
    private String matricula;

    public MatriculaAtiva(String matricula) {
        this.matricula = matricula;
    }
}
