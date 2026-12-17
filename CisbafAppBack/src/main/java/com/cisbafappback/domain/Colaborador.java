package com.cisbafappback.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Colaborador {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    // Aceita vazio por causa do primeiro administrador; no cadastro é obrigatório
    @ManyToOne(fetch = FetchType.LAZY)
    private Setor setor;

    @Column(nullable = false, unique = true, length = 20)
    private String matricula;

    @Column(nullable = false, unique = true, length = 11)
    private String cpf;

    @Column(nullable = false, length = 60)
    private String senhaHash;

    @Column(nullable = false)
    private Instant termosAceitosEm;

    @Column(nullable = false, length = 10)
    private String versaoTermos;

    private Instant banidoEm;

    // Vai dentro do token: quando muda, os tokens antigos deixam de valer
    @Column(nullable = false)
    private int versaoToken;

    @Column(nullable = false)
    private boolean admin;

    public Colaborador(String nome, Setor setor, String matricula, String cpf, String senhaHash, String versaoTermos) {
        this.nome = nome;
        this.setor = setor;
        this.matricula = matricula;
        this.cpf = cpf;
        this.senhaHash = senhaHash;
        this.termosAceitosEm = Instant.now();
        this.versaoTermos = versaoTermos;
    }

    public boolean isBanido() {
        return banidoEm != null;
    }

    // Fica só o CPF e a matrícula, para a pessoa não se cadastrar de novo.
    // Texto vazio em vez de null porque as colunas são obrigatórias no banco
    public void banir() {
        this.banidoEm = Instant.now();
        this.nome = "";
        this.setor = null;
        this.senhaHash = "";
    }

    public void tornarAdmin() {
        this.admin = true;
    }

    public void trocarSenha(String novaSenhaHash) {
        this.senhaHash = novaSenhaHash;
        this.versaoToken++;
    }
}
