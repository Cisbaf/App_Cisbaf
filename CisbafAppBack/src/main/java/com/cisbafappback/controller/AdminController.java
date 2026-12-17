package com.cisbafappback.controller;

import com.cisbafappback.dto.PaginaResponse;
import com.cisbafappback.dto.SetorRequest;
import com.cisbafappback.dto.SetorResponse;
import com.cisbafappback.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

// Quem não é administrador é barrado no SecurityConfig, antes de chegar aqui
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService admin;

    @GetMapping("/colaboradores")
    public PaginaResponse listar(@RequestParam(defaultValue = "0") int pagina,
                                 @RequestParam(defaultValue = "20") int tamanho) {
        return admin.listar(pagina, tamanho);
    }

    @PostMapping("/colaboradores/{id}/banir")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void banir(@PathVariable Long id) {
        admin.banir(id);
    }

    @PostMapping("/setores")
    @ResponseStatus(HttpStatus.CREATED)
    public SetorResponse criarSetor(@Valid @RequestBody SetorRequest pedido) {
        return admin.criarSetor(pedido.nome());
    }

    @PutMapping("/setores/{id}")
    public SetorResponse renomearSetor(@PathVariable Long id, @Valid @RequestBody SetorRequest pedido) {
        return admin.renomearSetor(id, pedido.nome());
    }
}
