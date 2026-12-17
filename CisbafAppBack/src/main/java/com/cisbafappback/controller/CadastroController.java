package com.cisbafappback.controller;

import com.cisbafappback.dto.CadastroRequest;
import com.cisbafappback.dto.SetorResponse;
import com.cisbafappback.service.CadastroService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CadastroController {

    private final CadastroService cadastro;

    @GetMapping("/setores")
    public List<SetorResponse> setores() {
        return cadastro.listarSetores();
    }

    @PostMapping("/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public void cadastrar(@Valid @RequestBody CadastroRequest pedido) {
        cadastro.cadastrar(pedido);
    }
}
