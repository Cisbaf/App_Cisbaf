package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.service.TokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SenhaTests {

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired PasswordEncoder senhas;
    @Autowired TokenService tokens;

    private final JsonMapper json = new JsonMapper();
    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        maria = criar("Maria", "1234", "52998224725");
        criar("João", "5678", "11144477735");
    }

    private Colaborador criar(String nome, String matricula, String cpf) {
        return colaboradores.save(new Colaborador(nome, null, matricula, cpf, senhas.encode("senhaantiga"), "1"));
    }

    private ResultActions trocar(String cpf, String matricula, String senha) throws Exception {
        return mvc.perform(post("/api/senha")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("cpf", cpf, "matricula", matricula, "senha", senha))));
    }

    private void naoConfere(String cpf, String matricula) throws Exception {
        trocar(cpf, matricula, "senhanova123")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros.conta").value("CPF ou matrícula não conferem"));
    }

    private boolean senhaDaMariaEh(String senha) {
        return senhas.matches(senha, colaboradores.findById(maria.getId()).orElseThrow().getSenhaHash());
    }

    @Test
    void trocaComCpfEMatriculaDaMesmaConta() throws Exception {
        trocar("529.982.247-25", " 1234 ", "senhanova123").andExpect(status().isNoContent());

        assertTrue(senhaDaMariaEh("senhanova123"));
    }

    @Test
    void naoTrocaEDaAMesmaMensagem() throws Exception {
        naoConfere("52998224725", "5678");
        naoConfere("52998224725", "0000");
        naoConfere("12345678909", "1234");

        assertTrue(senhaDaMariaEh("senhaantiga"));
    }

    @Test
    void banidoNaoTroca() throws Exception {
        maria.banir();
        colaboradores.save(maria);

        naoConfere("52998224725", "1234");
        assertFalse(senhaDaMariaEh("senhanova123"));
    }

    @Test
    void tokenAntigoDeixaDeValer() throws Exception {
        String antigo = tokens.gerar(maria);

        trocar("52998224725", "1234", "senhanova123").andExpect(status().isNoContent());

        mvc.perform(get("/api/conta").header("Authorization", "Bearer " + antigo))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void recusaSenhaNovaCurtaOuLongaDemais() throws Exception {
        trocar("52998224725", "1234", "1234567").andExpect(jsonPath("$.erros.senha").exists());
        trocar("52998224725", "1234", "á".repeat(40)).andExpect(jsonPath("$.erros.senha").exists());

        assertTrue(senhaDaMariaEh("senhaantiga"));
    }
}
