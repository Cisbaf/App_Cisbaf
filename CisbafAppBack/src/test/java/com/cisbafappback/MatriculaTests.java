package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.MatriculaAtiva;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.MatriculaAtivaRepository;
import com.cisbafappback.repository.SetorRepository;
import com.cisbafappback.service.FonteDeMatriculas;
import com.cisbafappback.service.SincronizacaoDeMatriculas;
import com.cisbafappback.service.TokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Cada teste é desfeito no fim, para a cópia de matrículas não vazar para os outros testes
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class MatriculaTests {

    @Autowired MockMvc mvc;
    @Autowired MatriculaAtivaRepository ativas;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired SetorRepository setores;
    @Autowired TransactionTemplate transacao;
    @Autowired TokenService tokens;

    private final JsonMapper json = new JsonMapper();
    private Setor ti;

    @BeforeEach
    void preparar() {
        colaboradores.deleteAll();
        // Sem isto o banco insere antes de apagar e bate no CPF repetido
        colaboradores.flush();
        ti = setores.save(new Setor("Setor dos testes de matrícula"));
    }

    private SincronizacaoDeMatriculas com(FonteDeMatriculas fonte) {
        return new SincronizacaoDeMatriculas(ativas, transacao, Optional.of(fonte));
    }

    private ResultActions cadastrar(String matricula) throws Exception {
        Map<String, Object> p = new HashMap<>();
        p.put("nome", "Maria da Silva");
        p.put("setorId", ti.getId());
        p.put("matricula", matricula);
        p.put("cpf", "529.982.247-25");
        p.put("senha", "segredo123");
        p.put("aceitouTermos", true);
        return mvc.perform(post("/api/cadastro")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(p)));
    }

    @Test
    void cadastroSegueSemConferirEnquantoACopiaEstaVazia() throws Exception {
        cadastrar("999").andExpect(status().isCreated());
    }

    @Test
    void recusaMatriculaQueNaoEstaNaCopia() throws Exception {
        ativas.save(new MatriculaAtiva("1234"));

        cadastrar("999")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros.matricula").exists());
        assertEquals(0, colaboradores.count());
    }

    @Test
    void aceitaMatriculaDaCopiaIgnorandoEspacos() throws Exception {
        ativas.save(new MatriculaAtiva("1234"));

        cadastrar(" 1234 ").andExpect(status().isCreated());
    }

    @Test
    void sincronizarTrocaACopiaInteira() {
        ativas.save(new MatriculaAtiva("antiga"));

        int total = com(() -> Set.of("1", "2", "3")).sincronizar();

        assertEquals(3, total);
        assertFalse(ativas.existsById("antiga"));
        assertTrue(ativas.existsById("2"));
    }

    @Test
    void baseVaziaOuForaDoArNaoApagaACopia() {
        ativas.save(new MatriculaAtiva("1234"));

        assertEquals(502, assertThrows(CampoInvalidoException.class,
                () -> com(Set::of).sincronizar()).getStatus().value());
        assertEquals(502, assertThrows(CampoInvalidoException.class,
                () -> com(() -> {
                    throw new java.sql.SQLException("servidor-interno:porta");
                }).sincronizar()).getStatus().value());

        assertTrue(ativas.existsById("1234"));
    }

    @Test
    void agendamentoNaoDerrubaAApiQuandoALeituraFalha() {
        ativas.save(new MatriculaAtiva("1234"));

        assertDoesNotThrow(() -> com(() -> {
            throw new java.sql.SQLException("fora do ar");
        }).sincronizarSemErro());
        assertTrue(ativas.existsById("1234"));
    }

    @Test
    void rotaDeSincronizarExigeAdministradorEPedeConfiguracao() throws Exception {
        Colaborador maria = colaboradores.save(new Colaborador("Maria", null, "1234", "52998224725", "hash", "1"));
        Colaborador chefe = new Colaborador("Ana", null, "1", "39053344705", "hash", "1");
        chefe.tornarAdmin();
        chefe = colaboradores.save(chefe);

        mvc.perform(post("/api/admin/matriculas/sincronizar")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/matriculas/sincronizar")
                .header("Authorization", "Bearer " + tokens.gerar(maria))).andExpect(status().isForbidden());
        // Nos testes não há app.rh.url, então não existe fonte
        mvc.perform(post("/api/admin/matriculas/sincronizar")
                        .header("Authorization", "Bearer " + tokens.gerar(chefe)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.erros.rh").exists());
    }
}
