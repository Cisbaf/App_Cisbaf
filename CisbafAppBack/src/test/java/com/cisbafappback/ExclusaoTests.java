package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.SetorRepository;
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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ExclusaoTests {

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired PasswordEncoder senhas;
    @Autowired TokenService tokens;

    private final JsonMapper json = new JsonMapper();
    private Setor ti;
    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        setores.deleteAll();
        ti = setores.save(new Setor("TI"));
        maria = criar("Maria", "1234", "52998224725");
        criar("João", "5678", "11144477735");
    }

    private Colaborador criar(String nome, String matricula, String cpf) {
        return colaboradores.save(new Colaborador(nome, ti, matricula, cpf, senhas.encode("segredo123"), "1"));
    }

    private ResultActions enviar(String rota, Map<String, Object> corpo) throws Exception {
        return mvc.perform(post(rota)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(corpo)));
    }

    private ResultActions excluirPelaWeb(String cpf, String senha) throws Exception {
        return enviar("/api/conta/excluir", Map.of("cpf", cpf, "senha", senha));
    }

    @Test
    void pelaAppApagaSoAPropriaContaEDerrubaOToken() throws Exception {
        String autorizacao = "Bearer " + tokens.gerar(maria);

        mvc.perform(delete("/api/conta").header("Authorization", autorizacao))
                .andExpect(status().isNoContent());

        assertEquals(1, colaboradores.count());
        assertEquals("João", colaboradores.findAll().getFirst().getNome());
        mvc.perform(get("/api/conta").header("Authorization", autorizacao))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void depoisDeExcluirDaParaSeCadastrarDeNovo() throws Exception {
        excluirPelaWeb("529.982.247-25", "segredo123").andExpect(status().isNoContent());

        enviar("/api/cadastro", Map.of("nome", "Maria", "setorId", ti.getId(), "matricula", "1234",
                "cpf", "52998224725", "senha", "outrasenha1", "aceitouTermos", true))
                .andExpect(status().isCreated());
    }

    @Test
    void semTokenNaoApagaNada() throws Exception {
        mvc.perform(delete("/api/conta")).andExpect(status().isUnauthorized());

        assertEquals(2, colaboradores.count());
    }

    @Test
    void pelaWebComSenhaErradaNaoApaga() throws Exception {
        excluirPelaWeb("52998224725", "errada123")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.erros.login").exists());

        assertEquals(2, colaboradores.count());
    }

    @Test
    void banidoNaoExcluiParaNaoVoltarComOutroCadastro() throws Exception {
        maria.banir();
        colaboradores.save(maria);

        excluirPelaWeb("52998224725", "segredo123").andExpect(status().isUnauthorized());

        assertEquals(2, colaboradores.count());
    }

    @Test
    void aPaginaAbreSemLogin() throws Exception {
        mvc.perform(get("/excluir-conta.html")).andExpect(status().isOk());
    }
}
