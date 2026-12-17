package com.cisbafappback;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.service.LimiteDeTentativas;
import com.cisbafappback.service.LimiteDeTentativas.Tipo;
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

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:limite;MODE=MySQL",
        "app.limite.por-cpf=5",
        "app.limite.por-endereco=10"
})
@AutoConfigureMockMvc
class LimiteTests {

    private static final String MARIA = "52998224725";
    private static final String JOAO = "11144477735";

    @Autowired MockMvc mvc;
    @Autowired ColaboradorRepository colaboradores;
    @Autowired PasswordEncoder senhas;
    @Autowired LimiteDeTentativas limite;

    private final JsonMapper json = new JsonMapper();

    @BeforeEach
    void preparar() {
        limite.limpar();
        colaboradores.deleteAll();
        colaboradores.save(new Colaborador("Maria", null, "1234", MARIA, senhas.encode("segredo123"), "1"));
        colaboradores.save(new Colaborador("João", null, "5678", JOAO, senhas.encode("segredo123"), "1"));
    }

    private ResultActions enviar(String endereco, String rota, Map<String, Object> corpo) throws Exception {
        return mvc.perform(post(rota)
                .with(pedido -> {
                    pedido.setRemoteAddr(endereco);
                    return pedido;
                })
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(corpo)));
    }

    private ResultActions entrar(String endereco, String cpf, String senha) throws Exception {
        return enviar(endereco, "/api/login", Map.of("cpf", cpf, "senha", senha));
    }

    private void errar(int vezes) throws Exception {
        for (int i = 0; i < vezes; i++) {
            entrar("10.0.0.1", MARIA, "errada123").andExpect(status().isUnauthorized());
        }
    }

    private ResultActions trocar(String matricula) throws Exception {
        return enviar("10.0.0.2", "/api/senha", Map.of("cpf", MARIA, "matricula", matricula, "senha", "novasenha123"));
    }

    @Test
    void depoisDeCincoErrosBloqueiaOCpfMesmoComASenhaCerta() throws Exception {
        errar(5);

        entrar("10.0.0.1", "529.982.247-25", "segredo123")
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.erros.limite").value("Muitas tentativas. Tente de novo em 15 min"));
        entrar("10.0.0.9", MARIA, "segredo123").andExpect(status().isTooManyRequests());
        entrar("10.0.0.1", JOAO, "segredo123").andExpect(status().isOk());
    }

    @Test
    void acertarOLoginZeraAContagem() throws Exception {
        errar(4);
        entrar("10.0.0.1", MARIA, "segredo123").andExpect(status().isOk());

        errar(5);
    }

    @Test
    void bloqueiaOEnderecoQueTentaVariosCpfs() throws Exception {
        for (int i = 0; i < 10; i++) {
            entrar("10.0.0.3", "0000000000" + i, "errada123").andExpect(status().isUnauthorized());
        }

        entrar("10.0.0.3", JOAO, "segredo123").andExpect(status().isTooManyRequests());
        entrar("10.0.0.4", JOAO, "segredo123").andExpect(status().isOk());
    }

    @Test
    void quemAcertaNaoGastaOLimiteDoEndereco() throws Exception {
        for (int i = 0; i < 15; i++) {
            entrar("10.0.0.5", MARIA, "segredo123").andExpect(status().isOk());
        }
    }

    @Test
    void exclusaoPelaWebContaJuntoComOLogin() throws Exception {
        errar(5);

        enviar("10.0.0.1", "/api/conta/excluir", Map.of("cpf", MARIA, "senha", "segredo123"))
                .andExpect(status().isTooManyRequests());
        assertEquals(2, colaboradores.count());
    }

    @Test
    void trocaDeSenhaTambemTemLimite() throws Exception {
        for (int i = 0; i < 5; i++) {
            trocar("000" + i).andExpect(status().isBadRequest());
        }

        trocar("1234").andExpect(status().isTooManyRequests());
    }

    @Test
    void trocarASenhaDesbloqueiaOLogin() throws Exception {
        errar(5);

        trocar("1234").andExpect(status().isNoContent());

        entrar("10.0.0.1", MARIA, "novasenha123").andExpect(status().isOk());
    }

    @Test
    void cadastroTambemTemLimite() throws Exception {
        Map<String, Object> repetido = Map.of("nome", "Maria", "setorId", 999999, "matricula", "1",
                "cpf", MARIA, "senha", "segredo123", "aceitouTermos", true);
        for (int i = 0; i < 5; i++) {
            enviar("10.0.0.6", "/api/cadastro", repetido).andExpect(status().isBadRequest());
        }

        enviar("10.0.0.6", "/api/cadastro", repetido).andExpect(status().isTooManyRequests());
    }

    @Test
    void passadoOTempoLiberaDeNovo() {
        Instant[] agora = {Instant.parse("2026-01-01T12:00:00Z")};
        Clock relogio = new Clock() {
            @Override
            public Instant instant() {
                return agora[0];
            }

            @Override
            public ZoneOffset getZone() {
                return ZoneOffset.UTC;
            }

            @Override
            public Clock withZone(java.time.ZoneId zona) {
                return this;
            }
        };
        LimiteDeTentativas proprio = new LimiteDeTentativas(1, 10, Duration.ofMinutes(15), relogio);
        proprio.registrar(Tipo.SENHA, MARIA, "10.0.0.7");
        assertThrows(CampoInvalidoException.class, () -> proprio.registrar(Tipo.SENHA, MARIA, "10.0.0.7"));

        agora[0] = agora[0].plus(Duration.ofMinutes(15));

        assertDoesNotThrow(() -> proprio.registrar(Tipo.SENHA, MARIA, "10.0.0.7"));
    }
}
