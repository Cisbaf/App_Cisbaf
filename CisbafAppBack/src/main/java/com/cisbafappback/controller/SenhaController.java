package com.cisbafappback.controller;

import com.cisbafappback.dto.TrocaSenhaRequest;
import com.cisbafappback.service.LimiteDeTentativas;
import com.cisbafappback.service.LimiteDeTentativas.Tipo;
import com.cisbafappback.service.SenhaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class SenhaController {

    private final SenhaService senha;
    private final LimiteDeTentativas limite;

    @PostMapping("/api/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void trocar(@Valid @RequestBody TrocaSenhaRequest pedido, HttpServletRequest http) {
        limite.registrar(Tipo.TROCA_DE_SENHA, pedido.cpf(), http.getRemoteAddr());
        senha.trocar(pedido);
        limite.acertou(Tipo.TROCA_DE_SENHA, pedido.cpf(), http.getRemoteAddr());
        // Quem se bloqueou errando a senha antiga já pode entrar com a nova
        limite.esquecer(Tipo.SENHA, pedido.cpf());
    }
}
