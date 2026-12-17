package com.cisbafappback.controller;

import com.cisbafappback.dto.LoginRequest;
import com.cisbafappback.dto.TokenResponse;
import com.cisbafappback.service.LimiteDeTentativas;
import com.cisbafappback.service.LimiteDeTentativas.Tipo;
import com.cisbafappback.service.LoginService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class LoginController {

    private final LoginService login;
    private final LimiteDeTentativas limite;

    @PostMapping("/api/login")
    public TokenResponse entrar(@Valid @RequestBody LoginRequest pedido, HttpServletRequest http) {
        limite.registrar(Tipo.SENHA, pedido.cpf(), http.getRemoteAddr());
        TokenResponse resposta = login.entrar(pedido);
        limite.acertou(Tipo.SENHA, pedido.cpf(), http.getRemoteAddr());
        return resposta;
    }
}
