package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.SetorRepository;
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

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CadastroTests {

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired PasswordEncoder senhas;

    private final JsonMapper json = new JsonMapper();
    private Setor ti;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        setores.deleteAll();
        ti = setores.save(new Setor("TI"));
    }

    private Map<String, Object> pedido() {
        Map<String, Object> p = new HashMap<>();
        p.put("nome", "Maria da Silva");
        p.put("setorId", ti.getId());
        p.put("matricula", "1234");
        p.put("cpf", "529.982.247-25");
        p.put("senha", "segredo123");
        p.put("aceitouTermos", true);
        return p;
    }

    private Map<String, Object> pedido(String campo, Object valor) {
        Map<String, Object> p = pedido();
        p.put(campo, valor);
        return p;
    }

    private ResultActions cadastrar(Map<String, Object> corpo) throws Exception {
        return mvc.perform(post("/api/cadastro")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(corpo)));
    }

    private void recusa(Map<String, Object> corpo, int status, String campo) throws Exception {
        cadastrar(corpo)
                .andExpect(status().is(status))
                .andExpect(jsonPath("$.erros." + campo).exists());
    }

    @Test
    void listaOsSetoresEmOrdemSemLogin() throws Exception {
        setores.save(new Setor("Financeiro"));

        mvc.perform(get("/api/setores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Financeiro"))
                .andExpect(jsonPath("$[1].id").value(ti.getId()));
    }

    @Test
    void cadastraGuardandoCpfSemPontosESenhaCifrada() throws Exception {
        cadastrar(pedido())
                .andExpect(status().isCreated())
                .andExpect(content().string(""));

        Colaborador salvo = colaboradores.findAll().getFirst();
        assertEquals("52998224725", salvo.getCpf());
        assertNotEquals("segredo123", salvo.getSenhaHash());
        assertTrue(senhas.matches("segredo123", salvo.getSenhaHash()));
        assertNotNull(salvo.getTermosAceitosEm());
        assertEquals("1", salvo.getVersaoTermos());
    }

    @Test
    void recusaCpfComDigitoErrado() throws Exception {
        recusa(pedido("cpf", "529.982.247-24"), 400, "cpf");
    }

    @Test
    void recusaCpfComNumerosIguais() throws Exception {
        recusa(pedido("cpf", "111.111.111-11"), 400, "cpf");
    }

    @Test
    void recusaCpfRepetidoMesmoSemPontos() throws Exception {
        cadastrar(pedido()).andExpect(status().isCreated());

        Map<String, Object> outro = pedido("cpf", "52998224725");
        outro.put("matricula", "9999");
        recusa(outro, 409, "cpf");
    }

    @Test
    void recusaMatriculaRepetida() throws Exception {
        cadastrar(pedido()).andExpect(status().isCreated());

        Map<String, Object> outro = pedido("cpf", "111.444.777-35");
        outro.put("matricula", " 1234 ");
        recusa(outro, 409, "matricula");
    }

    @Test
    void recusaSemAceitarOsTermos() throws Exception {
        recusa(pedido("aceitouTermos", false), 400, "aceitouTermos");

        Map<String, Object> semCampo = pedido();
        semCampo.remove("aceitouTermos");
        recusa(semCampo, 400, "aceitouTermos");

        assertEquals(0, colaboradores.count());
    }

    @Test
    void recusaSetorQueNaoExiste() throws Exception {
        recusa(pedido("setorId", ti.getId() + 1000), 400, "setorId");
    }

    @Test
    void recusaSenhaCurtaOuLongaDemais() throws Exception {
        recusa(pedido("senha", "1234567"), 400, "senha");
        recusa(pedido("senha", "á".repeat(40)), 400, "senha");
    }

    @Test
    void soOHealthERotasDeCadastroSaoPublicos() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
        mvc.perform(get("/api/conta")).andExpect(status().is4xxClientError());
    }
}
