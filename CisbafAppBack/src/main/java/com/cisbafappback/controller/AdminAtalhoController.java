package com.cisbafappback.controller;

import com.cisbafappback.dto.AtalhoAdmin;
import com.cisbafappback.dto.AtalhoRequest;
import com.cisbafappback.service.AdminAtalhoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/atalhos")
@RequiredArgsConstructor
public class AdminAtalhoController {

    private final AdminAtalhoService atalhos;

    @GetMapping
    public List<AtalhoAdmin> listar() {
        return atalhos.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AtalhoAdmin criar(@Valid @RequestBody AtalhoRequest pedido) {
        return atalhos.criar(pedido);
    }

    @PutMapping("/{id}")
    public AtalhoAdmin mudar(@PathVariable Long id, @Valid @RequestBody AtalhoRequest pedido) {
        return atalhos.mudar(id, pedido);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void apagar(@PathVariable Long id) {
        atalhos.apagar(id);
    }
}
