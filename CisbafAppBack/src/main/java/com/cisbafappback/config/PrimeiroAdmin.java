package com.cisbafappback.config;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.repository.ColaboradorRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/** Roda uma vez na subida da API e só faz algo se ainda não houver administrador. */
@Slf4j
@Component
public class PrimeiroAdmin implements ApplicationRunner {

    private final ColaboradorRepository colaboradores;
    private final PasswordEncoder senhas;
    private final String cpf;
    private final String senha;

    public PrimeiroAdmin(ColaboradorRepository colaboradores, PasswordEncoder senhas,
                         @Value("${app.admin.cpf:}") String cpf,
                         @Value("${app.admin.senha:}") String senha) {
        this.colaboradores = colaboradores;
        this.senhas = senhas;
        this.cpf = cpf.replaceAll("\\D", "");
        this.senha = senha;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (colaboradores.existsByAdminTrue()) {
            return;
        }
        if (cpf.length() != 11 || senha.length() < 8) {
            log.warn("Sem administrador. Para criar, defina ADMIN_CPF e ADMIN_SENHA (8 caracteres ou mais)");
            return;
        }

        // Se o CPF já tem cadastro, a senha é trocada: assim quem se cadastrou com o CPF de outro não vira admin
        Colaborador admin = colaboradores.findByCpf(cpf).orElse(null);
        if (admin == null) {
            admin = new Colaborador("Administrador", null, "ADM-" + UUID.randomUUID().toString().substring(0, 8),
                    cpf, senhas.encode(senha), "");
        } else if (admin.isBanido()) {
            log.warn("O CPF de ADMIN_CPF está banido; nenhum administrador criado");
            return;
        } else {
            admin.trocarSenha(senhas.encode(senha));
        }
        admin.tornarAdmin();
        colaboradores.save(admin);
        log.info("Administrador criado");
    }
}
