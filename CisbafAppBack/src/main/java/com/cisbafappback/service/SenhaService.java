package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.dto.TrocaSenhaRequest;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SenhaService {

    private final ColaboradorRepository colaboradores;
    private final PasswordEncoder senhas;

    @Transactional
    public void trocar(TrocaSenhaRequest pedido) {
        RegraDaSenha.conferirTamanho(pedido.senha());

        // A mesma mensagem para tudo, para não revelar o que está certo
        Colaborador colaborador = colaboradores.findByCpf(pedido.cpf().replaceAll("\\D", ""))
                .filter(c -> c.getMatricula().equals(pedido.matricula().trim()))
                .filter(c -> !c.isBanido())
                // Admin fica de fora: saber o CPF e a matrícula dele não pode dar o controle do app
                .filter(c -> !c.isAdmin())
                .orElseThrow(() -> new CampoInvalidoException(HttpStatus.BAD_REQUEST, "conta",
                        "CPF ou matrícula não conferem"));

        // Sem save(): dentro da transação, o Hibernate grava a mudança sozinho
        colaborador.trocarSenha(senhas.encode(pedido.senha()));
    }
}
