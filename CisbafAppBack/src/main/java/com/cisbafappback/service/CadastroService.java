package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.dto.CadastroRequest;
import com.cisbafappback.dto.SetorResponse;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.SetorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CadastroService {

    private static final String VERSAO_TERMOS = "1";

    private final ColaboradorRepository colaboradores;
    private final SetorRepository setores;
    private final PasswordEncoder senhas;

    public List<SetorResponse> listarSetores() {
        return setores.findAllByOrderByNome().stream()
                .map(s -> new SetorResponse(s.getId(), s.getNome()))
                .toList();
    }

    @Transactional
    public void cadastrar(CadastroRequest pedido) {
        String cpf = pedido.cpf().replaceAll("\\D", "");
        String matricula = pedido.matricula().trim();

        // 111.111.111-11 passa na conta do dígito verificador
        if (cpf.matches("(\\d)\\1{10}")) {
            throw new CampoInvalidoException(HttpStatus.BAD_REQUEST, "cpf", "CPF inválido");
        }
        // O BCrypt só lê 72 bytes, e letra acentuada ocupa 2
        if (pedido.senha().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new CampoInvalidoException(HttpStatus.BAD_REQUEST, "senha", "Senha muito longa");
        }

        Setor setor = setores.findById(pedido.setorId())
                .orElseThrow(() -> new CampoInvalidoException(HttpStatus.BAD_REQUEST, "setorId", "Setor não encontrado"));

        if (colaboradores.existsByCpf(cpf)) {
            throw new CampoInvalidoException(HttpStatus.CONFLICT, "cpf", "CPF já cadastrado");
        }
        if (colaboradores.existsByMatricula(matricula)) {
            throw new CampoInvalidoException(HttpStatus.CONFLICT, "matricula", "Matrícula já cadastrada");
        }

        colaboradores.save(new Colaborador(pedido.nome().trim(), setor, matricula, cpf,
                senhas.encode(pedido.senha()), VERSAO_TERMOS));
    }
}
