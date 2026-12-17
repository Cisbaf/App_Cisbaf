package com.cisbafappback.controller;

import com.cisbafappback.dto.TrocaSenhaRequest;
import com.cisbafappback.service.SenhaService;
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

    @PostMapping("/api/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void trocar(@Valid @RequestBody TrocaSenhaRequest pedido) {
        senha.trocar(pedido);
    }
}
