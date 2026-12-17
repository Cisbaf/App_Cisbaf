package com.cisbafappback;

import com.cisbafappback.config.PrimeiroAdmin;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AdminTests {

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired PasswordEncoder senhas;
    @Autowired TokenService tokens;

    private final JsonMapper json = new JsonMapper();
    private Setor ti;
    private Colaborador chefe;
    private Colaborador maria;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        setores.deleteAll();
        ti = setores.save(new Setor("TI"));
        chefe = criar("Ana", "1", "39053344705");
        chefe.tornarAdmin();
        chefe = colaboradores.save(chefe);
        maria = criar("Maria", "1234", "52998224725");
    }

    private Colaborador criar(String nome, String matricula, String cpf) {
        return colaboradores.save(new Colaborador(nome, ti, matricula, cpf, senhas.encode("segredo123"), "1"));
    }

    private ResultActions como(Colaborador quem, MockHttpServletRequestBuilder pedido) throws Exception {
        return mvc.perform(pedido.header("Authorization", "Bearer " + tokens.gerar(quem)));
    }

    private MockHttpServletRequestBuilder comCorpo(MockHttpServletRequestBuilder pedido, Map<String, Object> corpo) {
        return pedido.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(corpo));
    }

    private ResultActions banir(Colaborador quem) throws Exception {
        return como(chefe, post("/api/admin/colaboradores/" + quem.getId() + "/banir"));
    }

    private ResultActions enviar(String rota, Map<String, Object> corpo) throws Exception {
        return mvc.perform(comCorpo(post(rota), corpo));
    }

    private void primeiroAdmin(String cpf, String senha) {
        new PrimeiroAdmin(colaboradores, senhas, cpf, senha).run(null);
    }

    @Test
    void colaboradorComumRecebe403() throws Exception {
        como(maria, get("/api/admin/colaboradores")).andExpect(status().isForbidden());
        como(maria, post("/api/admin/colaboradores/" + chefe.getId() + "/banir")).andExpect(status().isForbidden());
        como(maria, comCorpo(post("/api/admin/setores"), Map.of("nome", "RH"))).andExpect(status().isForbidden());

        assertEquals(1, setores.count());
        mvc.perform(get("/api/admin/colaboradores")).andExpect(status().isUnauthorized());
    }

    @Test
    void listaEmPaginasComCpfEscondidoESemSenha() throws Exception {
        como(chefe, get("/api/admin/colaboradores?tamanho=1&pagina=1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(2))
                .andExpect(jsonPath("$.totalPaginas").value(2))
                .andExpect(jsonPath("$.itens.length()").value(1))
                .andExpect(jsonPath("$.itens[0].nome").value("Maria"))
                .andExpect(jsonPath("$.itens[0].setor").value("TI"))
                .andExpect(jsonPath("$.itens[0].cpf").value("***.982.247-**"))
                .andExpect(jsonPath("$.itens[0].banido").value(false))
                .andExpect(jsonPath("$.itens[0].senhaHash").doesNotExist());
    }

    @Test
    void banidoSaiNaHoraENaoVolta() throws Exception {
        String token = tokens.gerar(maria);

        banir(maria).andExpect(status().isNoContent());

        mvc.perform(get("/api/conta").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
        enviar("/api/login", Map.of("cpf", "52998224725", "senha", "segredo123"))
                .andExpect(status().isUnauthorized());

        Map<String, Object> mesmoCpf = Map.of("nome", "Maria", "setorId", ti.getId(), "matricula", "9999",
                "cpf", "52998224725", "senha", "segredo123", "aceitouTermos", true);
        enviar("/api/cadastro", mesmoCpf).andExpect(status().isConflict());

        Map<String, Object> mesmaMatricula = Map.of("nome", "Maria", "setorId", ti.getId(), "matricula", "1234",
                "cpf", "11144477735", "senha", "segredo123", "aceitouTermos", true);
        enviar("/api/cadastro", mesmaMatricula).andExpect(status().isConflict());
    }

    @Test
    void doBanidoFicaSoOCpfEAMatricula() throws Exception {
        banir(maria).andExpect(status().isNoContent());
        banir(maria).andExpect(status().isNoContent());

        Colaborador guardado = colaboradores.findById(maria.getId()).orElseThrow();
        assertTrue(guardado.isBanido());
        assertEquals("", guardado.getNome());
        assertEquals("", guardado.getSenhaHash());
        assertNull(guardado.getSetor());
        assertEquals("52998224725", guardado.getCpf());
        assertEquals("1234", guardado.getMatricula());
    }

    @Test
    void naoBaneAdministradorNemQuemNaoExiste() throws Exception {
        banir(chefe).andExpect(status().isConflict());
        como(chefe, post("/api/admin/colaboradores/999999/banir")).andExpect(status().isNotFound());
    }

    @Test
    void adicionaERenomeiaSetores() throws Exception {
        como(chefe, comCorpo(post("/api/admin/setores"), Map.of("nome", " Financeiro ")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Financeiro"));

        como(chefe, comCorpo(put("/api/admin/setores/" + ti.getId()), Map.of("nome", "Tecnologia")))
                .andExpect(status().isOk());

        mvc.perform(get("/api/setores"))
                .andExpect(jsonPath("$[0].nome").value("Financeiro"))
                .andExpect(jsonPath("$[1].nome").value("Tecnologia"));
    }

    @Test
    void recusaSetorRepetidoVazioOuInexistente() throws Exception {
        como(chefe, comCorpo(post("/api/admin/setores"), Map.of("nome", "ti"))).andExpect(status().isConflict());
        como(chefe, comCorpo(post("/api/admin/setores"), Map.of("nome", " "))).andExpect(status().isBadRequest());
        como(chefe, comCorpo(put("/api/admin/setores/999999"), Map.of("nome", "RH"))).andExpect(status().isNotFound());
        como(chefe, comCorpo(put("/api/admin/setores/" + ti.getId()), Map.of("nome", "Ti"))).andExpect(status().isOk());
    }

    @Test
    void oPrimeiroAdminNasceDasVariaveisUmaVezSo() throws Exception {
        colaboradores.deleteAll();

        primeiroAdmin("", "");
        assertEquals(0, colaboradores.count());

        primeiroAdmin("390.533.447-05", "senhadoadmin");
        primeiroAdmin("111.444.777-35", "outrasenha1");

        assertEquals(1, colaboradores.count());
        assertTrue(colaboradores.findAll().getFirst().isAdmin());
        enviar("/api/login", Map.of("cpf", "39053344705", "senha", "senhadoadmin")).andExpect(status().isOk());
    }

    @Test
    void cpfJaCadastradoViraAdminComASenhaDasVariaveis() throws Exception {
        colaboradores.delete(chefe);

        primeiroAdmin("52998224725", "senhadoadmin");

        assertTrue(colaboradores.findById(maria.getId()).orElseThrow().isAdmin());
        enviar("/api/login", Map.of("cpf", "52998224725", "senha", "segredo123")).andExpect(status().isUnauthorized());
        enviar("/api/login", Map.of("cpf", "52998224725", "senha", "senhadoadmin")).andExpect(status().isOk());
    }

    @Test
    void administradorNaoTrocaSenhaPorCpfEMatricula() throws Exception {
        enviar("/api/senha", Map.of("cpf", "39053344705", "matricula", "1", "senha", "senhanova123"))
                .andExpect(status().isBadRequest());
    }
}
