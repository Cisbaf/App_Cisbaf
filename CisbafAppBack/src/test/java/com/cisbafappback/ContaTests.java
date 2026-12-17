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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ContaTests {

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired TokenService tokens;

    private Setor ti;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        setores.deleteAll();
        ti = setores.save(new Setor("TI"));
    }

    private Colaborador criar(String nome, Setor setor, String matricula, String cpf) {
        return colaboradores.save(new Colaborador(nome, setor, matricula, cpf, "hash", "1"));
    }

    private ResultActions meusDados(Colaborador quem) throws Exception {
        return mvc.perform(get("/api/conta").header("Authorization", "Bearer " + tokens.gerar(quem)));
    }

    @Test
    void devolveOsDadosComOCpfEscondidoESemASenha() throws Exception {
        meusDados(criar("Maria", ti, "1234", "52998224725"))
                .andExpect(status().isOk())
                .andExpect(content().json("""
                        {"nome": "Maria", "setor": "TI", "matricula": "1234", "cpf": "***.982.247-**"}
                        """, org.springframework.test.json.JsonCompareMode.STRICT));
    }

    @Test
    void cadaUmVeSoAPropriaConta() throws Exception {
        criar("Maria", ti, "1234", "52998224725");
        Colaborador joao = criar("João", ti, "5678", "11144477735");

        meusDados(joao).andExpect(jsonPath("$.nome").value("João"));
    }

    @Test
    void contaSemSetorDevolveSetorVazio() throws Exception {
        meusDados(criar("Admin", null, "1", "52998224725"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.setor").value(nullValue()));
    }

    @Test
    void semTokenResponde401() throws Exception {
        mvc.perform(get("/api/conta")).andExpect(status().isUnauthorized());
    }
}
