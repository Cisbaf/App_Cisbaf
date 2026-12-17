package com.cisbafappback.controller;

import com.cisbafappback.dto.AtalhoResponse;
import com.cisbafappback.service.AtalhoService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AtalhoController {

    private final AtalhoService atalhos;

    // Rota pública: sem token válido o id chega nulo
    @GetMapping("/api/atalhos")
    public List<AtalhoResponse> listar(@AuthenticationPrincipal Long id) {
        return atalhos.listar(id != null);
    }
}
