package com.cisbafappback.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
public class Setor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String nome;

    public Setor(String nome) {
        this.nome = nome;
    }

    public void renomear(String novoNome) {
        this.nome = novoNome;
    }
}
