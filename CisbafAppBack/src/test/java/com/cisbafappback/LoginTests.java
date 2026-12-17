package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.SetorRepository;
import com.cisbafappback.service.TokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.json.JsonMapper;

import java.time.Duration;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Import(LoginTests.RotaProtegida.class)
class LoginTests {

    @RestController
    static class RotaProtegida {
        @GetMapping("/api/teste-protegido")
        Long quemSou(@AuthenticationPrincipal Long id) {
            return id;
        }
    }

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired PasswordEncoder senhas;
    @Autowired TokenService tokens;
    @Value("${app.jwt.segredo}") String segredo;

    private final JsonMapper json = new JsonMapper();
    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        setores.deleteAll();
        Setor ti = setores.save(new Setor("TI"));
        maria = colaboradores.save(new Colaborador("Maria", ti, "1234", "52998224725",
                senhas.encode("segredo123"), "1"));
    }

    private ResultActions entrar(String cpf, String senha) throws Exception {
        return mvc.perform(post("/api/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", senha))));
    }

    private ResultActions acessar(String token) throws Exception {
        return mvc.perform(get("/api/teste-protegido").header("Authorization", "Bearer " + token));
    }

    private void recusaLogin(String cpf, String senha) throws Exception {
        entrar(cpf, senha)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.erros.login").value("CPF ou senha incorretos"));
    }

    @Test
    void entraEUsaOTokenNaRotaProtegida() throws Exception {
        String resposta = entrar("529.982.247-25", "segredo123")
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = json.readTree(resposta).get("token").asString();

        acessar(token)
                .andExpect(status().isOk())
                .andExpect(content().string(maria.getId().toString()));
    }

    @Test
    void mesmaMensagemParaCpfDesconhecidoESenhaErrada() throws Exception {
        recusaLogin("111.444.777-35", "segredo123");
        recusaLogin("52998224725", "outrasenha");
        recusaLogin("52998224725", "á".repeat(60));
    }

    @Test
    void semTokenOuComTokenFalsoResponde401() throws Exception {
        mvc.perform(get("/api/teste-protegido")).andExpect(status().isUnauthorized());
        acessar("nao-e-um-token").andExpect(status().isUnauthorized());
        acessar(new TokenService("outra-chave-qualquer-com-32-bytes-ou-mais", Duration.ofDays(1)).gerar(maria))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenVencidoResponde401() throws Exception {
        String vencido = new TokenService(segredo, Duration.ofMinutes(-1)).gerar(maria);

        acessar(vencido).andExpect(status().isUnauthorized());
    }

    @Test
    void banidoNaoEntraNemUsaOTokenQueJaTinha() throws Exception {
        String token = tokens.gerar(maria);
        maria.banir();
        colaboradores.save(maria);

        acessar(token).andExpect(status().isUnauthorized());
        recusaLogin("52998224725", "segredo123");
    }

    @Test
    void contaExcluidaNaoUsaOToken() throws Exception {
        String token = tokens.gerar(maria);
        colaboradores.delete(maria);

        acessar(token).andExpect(status().isUnauthorized());
    }

    @Test
    void trocarASenhaDerrubaOTokenAntigo() throws Exception {
        String antigo = tokens.gerar(maria);
        maria.trocarSenha(senhas.encode("novasenha123"));
        maria = colaboradores.save(maria);

        assertEquals(1, maria.getVersaoToken());
        acessar(antigo).andExpect(status().isUnauthorized());
        acessar(tokens.gerar(maria)).andExpect(status().isOk());
    }
}
