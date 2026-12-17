package com.cisbafappback.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/** Vem de config/local.yml: são endereços internos, que não ficam no código. */
@ConfigurationProperties("app.atalhos")
public record AtalhosDoColaborador(List<Botao> colaborador) {

    public record Botao(String titulo, String ios, String android, String endereco) {
    }

    public AtalhosDoColaborador {
        colaborador = colaborador == null ? List.of() : colaborador;
    }
}
