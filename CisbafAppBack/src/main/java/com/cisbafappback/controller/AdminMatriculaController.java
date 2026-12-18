package com.cisbafappback.controller;

import com.cisbafappback.service.SincronizacaoDeMatriculas;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/matriculas")
@RequiredArgsConstructor
public class AdminMatriculaController {

    private final SincronizacaoDeMatriculas sincronizacao;

    @PostMapping("/sincronizar")
    public Map<String, Integer> sincronizar() {
        return Map.of("total", sincronizacao.sincronizar());
    }
}
