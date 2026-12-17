package com.cisbafappback.service;

import com.cisbafappback.erro.CampoInvalidoException;
import org.springframework.http.HttpStatus;

import java.nio.charset.StandardCharsets;

final class RegraDaSenha {

    private RegraDaSenha() {
    }

    // O BCrypt só lê 72 bytes, e letra acentuada ocupa 2
    static void conferirTamanho(String senha) {
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new CampoInvalidoException(HttpStatus.BAD_REQUEST, "senha", "Senha muito longa");
        }
    }
}
