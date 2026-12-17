package com.cisbafappback.service;

import com.cisbafappback.erro.CampoInvalidoException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Conta as tentativas por CPF e por endereço de rede. A contagem fica na memória:
 * zera quando a API reinicia e não é dividida entre duas cópias da API.
 */
@Service
public class LimiteDeTentativas {

    /** Login e exclusão pela web conferem a mesma senha, então dividem a contagem. */
    public enum Tipo { SENHA, TROCA_DE_SENHA, CADASTRO }

    private static class Contagem {
        private final Instant fim;
        private int total;

        private Contagem(Instant fim) {
            this.fim = fim;
        }
    }

    private final Map<String, Contagem> contagens = new HashMap<>();
    private final int porCpf;
    private final int porEndereco;
    private final Duration tempo;
    private final Clock relogio;

    @Autowired
    public LimiteDeTentativas(@Value("${app.limite.por-cpf:5}") int porCpf,
                              @Value("${app.limite.por-endereco:30}") int porEndereco,
                              @Value("${app.limite.tempo:15m}") Duration tempo) {
        this(porCpf, porEndereco, tempo, Clock.systemUTC());
    }

    public LimiteDeTentativas(int porCpf, int porEndereco, Duration tempo, Clock relogio) {
        this.porCpf = porCpf;
        this.porEndereco = porEndereco;
        this.tempo = tempo;
        this.relogio = relogio;
    }

    /** Conta uma tentativa, ou responde 429 se já passou do limite. */
    public synchronized void registrar(Tipo tipo, String cpf, String endereco) {
        Instant agora = relogio.instant();
        if (contagens.size() > 10_000) {
            contagens.values().removeIf(c -> !c.fim.isAfter(agora));
        }

        Contagem doCpf = atual(chave(tipo, cpf), agora);
        Contagem doEndereco = atual("endereco:" + endereco, agora);
        barrar(doCpf, porCpf, agora);
        barrar(doEndereco, porEndereco, agora);

        doCpf.total++;
        doEndereco.total++;
        contagens.put(chave(tipo, cpf), doCpf);
        contagens.put("endereco:" + endereco, doEndereco);
    }

    /** Zera o CPF. Do endereço sai só esta tentativa: quem tem uma conta não limpa os erros nas outras. */
    public synchronized void acertou(Tipo tipo, String cpf, String endereco) {
        esquecer(tipo, cpf);
        Contagem doEndereco = contagens.get("endereco:" + endereco);
        if (doEndereco != null && doEndereco.total > 0) {
            doEndereco.total--;
        }
    }

    public synchronized void esquecer(Tipo tipo, String cpf) {
        contagens.remove(chave(tipo, cpf));
    }

    /** Usado pelos testes. */
    public synchronized void limpar() {
        contagens.clear();
    }

    private String chave(Tipo tipo, String cpf) {
        return tipo + ":" + cpf.replaceAll("\\D", "");
    }

    private Contagem atual(String chave, Instant agora) {
        Contagem contagem = contagens.get(chave);
        return contagem != null && contagem.fim.isAfter(agora) ? contagem : new Contagem(agora.plus(tempo));
    }

    private void barrar(Contagem contagem, int maximo, Instant agora) {
        if (contagem.total >= maximo) {
            long minutos = Math.max(1, Duration.between(agora, contagem.fim).plusSeconds(59).toMinutes());
            throw new CampoInvalidoException(HttpStatus.TOO_MANY_REQUESTS, "limite",
                    "Muitas tentativas. Tente de novo em " + minutos + " min");
        }
    }
}
