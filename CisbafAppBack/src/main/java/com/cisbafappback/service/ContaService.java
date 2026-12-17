package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.dto.ContaResponse;
import com.cisbafappback.dto.LoginRequest;
import com.cisbafappback.repository.ColaboradorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContaService {

    private final ColaboradorRepository colaboradores;
    private final LoginService login;

    @Transactional(readOnly = true)
    public ContaResponse meusDados(Long id) {
        Colaborador colaborador = colaboradores.findById(id).orElseThrow();
        Setor setor = colaborador.getSetor();
        return new ContaResponse(colaborador.getNome(), setor == null ? null : setor.getNome(),
                colaborador.getMatricula(), esconder(colaborador.getCpf()));
    }

    @Transactional
    public void excluir(Long id) {
        colaboradores.deleteById(id);
    }

    @Transactional
    public void excluirComSenha(LoginRequest pedido) {
        colaboradores.delete(login.conferir(pedido));
    }

    // 52998224725 vira ***.982.247-**
    private String esconder(String cpf) {
        return "***." + cpf.substring(3, 6) + "." + cpf.substring(6, 9) + "-**";
    }
}
