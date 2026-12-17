package com.cisbafappback.controller;

import com.cisbafappback.dto.ContaResponse;
import com.cisbafappback.dto.LoginRequest;
import com.cisbafappback.service.ContaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ContaController {

    private final ContaService conta;

    // O id vem do token, nunca da URL: assim ninguém pede os dados de outra pessoa
    @GetMapping("/api/conta")
    public ContaResponse meusDados(@AuthenticationPrincipal Long id) {
        return conta.meusDados(id);
    }

    @DeleteMapping("/api/conta")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@AuthenticationPrincipal Long id) {
        conta.excluir(id);
    }

    // Para a página da web, onde não há token
    @PostMapping("/api/conta/excluir")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirPelaWeb(@Valid @RequestBody LoginRequest pedido) {
        conta.excluirComSenha(pedido);
    }
}
