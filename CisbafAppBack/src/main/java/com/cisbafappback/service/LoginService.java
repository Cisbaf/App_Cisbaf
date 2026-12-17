package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.dto.LoginRequest;
import com.cisbafappback.dto.TokenResponse;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class LoginService {

    private final ColaboradorRepository colaboradores;
    private final PasswordEncoder senhas;
    private final TokenService tokens;
    private final String hashDeNinguem;

    public LoginService(ColaboradorRepository colaboradores, PasswordEncoder senhas, TokenService tokens) {
        this.colaboradores = colaboradores;
        this.senhas = senhas;
        this.tokens = tokens;
        this.hashDeNinguem = senhas.encode("senha-de-ninguem");
    }

    public TokenResponse entrar(LoginRequest pedido) {
        return new TokenResponse(tokens.gerar(conferir(pedido)));
    }

    /** A conta do CPF, se a senha bater e ela não estiver banida. */
    public Colaborador conferir(LoginRequest pedido) {
        Colaborador colaborador = colaboradores.findByCpf(pedido.cpf().replaceAll("\\D", "")).orElse(null);

        // Compara mesmo sem conta, para o tempo de resposta não revelar quais CPFs existem
        String hash = colaborador == null || colaborador.isBanido() ? hashDeNinguem : colaborador.getSenhaHash();
        boolean senhaCerta = senhas.matches(pedido.senha(), hash);

        if (colaborador == null || !senhaCerta || colaborador.isBanido()) {
            throw new CampoInvalidoException(HttpStatus.UNAUTHORIZED, "login", "CPF ou senha incorretos");
        }
        return colaborador;
    }
}
