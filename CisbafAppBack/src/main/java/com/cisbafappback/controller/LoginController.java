package com.cisbafappback.controller;

import com.cisbafappback.dto.LoginRequest;
import com.cisbafappback.dto.TokenResponse;
import com.cisbafappback.service.LoginService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class LoginController {

    private final LoginService login;

    @PostMapping("/api/login")
    public TokenResponse entrar(@Valid @RequestBody LoginRequest pedido) {
        return login.entrar(pedido);
    }
}
