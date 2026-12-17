package com.cisbafappback;

import com.cisbafappback.config.CargaDosAtalhos;
import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.repository.AtalhoRepository;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.service.TokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AtalhoTests {

    @Autowired MockMvc mvc;
    @Autowired AtalhoRepository atalhos;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired TokenService tokens;
    @Autowired CargaDosAtalhos carga;

    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        maria = colaboradores.save(new Colaborador("Maria", null, "1234", "52998224725", "hash", "1"));
    }

    private ResultActions comToken(String token) throws Exception {
        return mvc.perform(get("/api/atalhos").header("Authorization", "Bearer " + token));
    }

    private void soOsPublicos(ResultActions resposta) throws Exception {
        resposta.andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(13))
                .andExpect(jsonPath("$[?(@.colaborador == true)]").isEmpty());
    }

    @Test
    void semLoginVemSoOsDoPublicoNaOrdem() throws Exception {
        ResultActions resposta = mvc.perform(get("/api/atalhos"));

        soOsPublicos(resposta);
        resposta.andExpect(jsonPath("$[0].titulo").value("Processos Seletivos"))
                .andExpect(jsonPath("$[0].tela").value("processos"))
                .andExpect(jsonPath("$[0].icone.android").value("assignment"))
                .andExpect(jsonPath("$[8].titulo").value("Portarias e Publicações"))
                .andExpect(jsonPath("$[9].titulo").value("O Consórcio"))
                .andExpect(jsonPath("$[10].grupo").value("consorcio"));
    }

    @Test
    void logadoVemTambemOsDoColaborador() throws Exception {
        comToken(tokens.gerar(maria))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(15))
                .andExpect(jsonPath("$[13].titulo").value("Sistema interno"))
                .andExpect(jsonPath("$[13].colaborador").value(true));
    }

    @Test
    void tokenFalsoOuDeBanidoVeSoOsPublicos() throws Exception {
        soOsPublicos(comToken("nao-e-um-token"));

        String token = tokens.gerar(maria);
        maria.banir();
        colaboradores.save(maria);
        soOsPublicos(comToken(token));
    }

    @Test
    void aCargaNaoRepeteOsBotoes() {
        long antes = atalhos.count();

        carga.run(null);

        assertEquals(antes, atalhos.count());
    }
}
