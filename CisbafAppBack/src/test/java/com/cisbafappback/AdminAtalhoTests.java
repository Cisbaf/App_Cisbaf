package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.repository.AtalhoRepository;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.service.TokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Cada teste é desfeito no fim, para não mexer nos botões que os outros testes contam
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdminAtalhoTests {

    @Autowired MockMvc mvc;
    @Autowired AtalhoRepository atalhos;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired TokenService tokens;

    private final JsonMapper json = new JsonMapper();
    private Colaborador chefe;
    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        // Sem isto o banco insere antes de apagar e bate no CPF repetido
        colaboradores.flush();
        maria = colaboradores.save(new Colaborador("Maria", null, "1234", "52998224725", "hash", "1"));
        chefe = new Colaborador("Ana", null, "1", "39053344705", "hash", "1");
        chefe.tornarAdmin();
        chefe = colaboradores.save(chefe);
    }

    private ResultActions como(Colaborador quem, MockHttpServletRequestBuilder pedido) throws Exception {
        return mvc.perform(pedido.header("Authorization", "Bearer " + tokens.gerar(quem)));
    }

    private Map<String, Object> botao() {
        return new HashMap<>(Map.of("titulo", " Intranet ", "iconeIos", "doc", "iconeAndroid", "description",
                "endereco", "https://intranet.example/", "somenteColaborador", false));
    }

    private ResultActions enviar(MockHttpServletRequestBuilder pedido, Map<String, Object> corpo) throws Exception {
        return como(chefe, pedido.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(corpo)));
    }

    private Long primeiro() {
        return atalhos.findAllByOrderByOrdem().getFirst().getId();
    }

    @Test
    void soAdministradorMexeNosBotoes() throws Exception {
        como(maria, get("/api/admin/atalhos")).andExpect(status().isForbidden());
        como(maria, delete("/api/admin/atalhos/" + primeiro())).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/atalhos")).andExpect(status().isUnauthorized());
    }

    @Test
    void listaTodosComIdEOrdem() throws Exception {
        como(chefe, get("/api/admin/atalhos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(15))
                .andExpect(jsonPath("$[0].id").isNumber())
                .andExpect(jsonPath("$[0].ordem").isNumber());
    }

    @Test
    void criaNoFimDaListaEJaApareceNoApp() throws Exception {
        enviar(post("/api/admin/atalhos"), botao())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.titulo").value("Intranet"));

        mvc.perform(get("/api/atalhos"))
                .andExpect(jsonPath("$.length()").value(14))
                .andExpect(jsonPath("$[13].titulo").value("Intranet"));
    }

    @Test
    void mudaEPassaParaSoColaborador() throws Exception {
        Long id = primeiro();
        Map<String, Object> corpo = botao();
        corpo.put("somenteColaborador", true);

        enviar(put("/api/admin/atalhos/" + id), corpo)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ordem").value(1))
                .andExpect(jsonPath("$.tela").doesNotExist());

        mvc.perform(get("/api/atalhos")).andExpect(jsonPath("$.length()").value(12));
    }

    @Test
    void apaga() throws Exception {
        como(chefe, delete("/api/admin/atalhos/" + primeiro())).andExpect(status().isNoContent());

        mvc.perform(get("/api/atalhos")).andExpect(jsonPath("$.length()").value(12));
        como(chefe, delete("/api/admin/atalhos/999999")).andExpect(status().isNotFound());
    }

    @Test
    void recusaOQueOAppNaoSabeAbrir() throws Exception {
        recusa("endereco", "javascript:alert(1)", "endereco");
        recusa("endereco", "", "endereco");
        recusa("tela", "processos", "endereco");
        recusa("titulo", " ", "titulo");
        recusa("grupo", "outro", "grupo");
    }

    @Test
    void botaoDoColaboradorNaoVaiDentroDoConsorcio() throws Exception {
        Map<String, Object> corpo = botao();
        corpo.put("somenteColaborador", true);
        corpo.put("grupo", "consorcio");

        enviar(post("/api/admin/atalhos"), corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros.grupo").exists());
    }

    private void recusa(String campo, String valor, String erroEm) throws Exception {
        Map<String, Object> corpo = botao();
        corpo.put(campo, valor);
        enviar(post("/api/admin/atalhos"), corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros." + erroEm).exists());
    }
}
