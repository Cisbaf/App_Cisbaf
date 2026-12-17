package com.cisbafappback.controller;

import com.cisbafappback.dto.ContaResponse;
import com.cisbafappback.service.ContaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ContaController {

    private final ContaService conta;

    // O id vem do token, nunca da URL: assim ninguém pede os dados de outra pessoa
    @GetMapping("/api/conta")
    public ContaResponse meusDados(@AuthenticationPrincipal Long id) {
        return conta.meusDados(id);
    }
}
