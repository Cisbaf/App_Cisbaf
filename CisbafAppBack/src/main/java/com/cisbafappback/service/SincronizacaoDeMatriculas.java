package com.cisbafappback.service;

import com.cisbafappback.domain.MatriculaAtiva;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.MatriculaAtivaRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Optional;
import java.util.Set;

@Slf4j
@Service
public class SincronizacaoDeMatriculas implements ApplicationRunner {

    private final MatriculaAtivaRepository matriculas;
    private final TransactionTemplate transacao;
    private final Optional<FonteDeMatriculas> fonte;

    public SincronizacaoDeMatriculas(MatriculaAtivaRepository matriculas, TransactionTemplate transacao,
                                     Optional<FonteDeMatriculas> fonte) {
        this.matriculas = matriculas;
        this.transacao = transacao;
        this.fonte = fonte;
    }

    /** Na primeira subida a cópia está vazia; sem isso o cadastro só seria conferido na segunda-feira seguinte. */
    @Override
    public void run(ApplicationArguments args) {
        if (fonte.isPresent() && matriculas.count() == 0) {
            sincronizarSemErro();
        }
    }

    @Scheduled(cron = "${app.rh.cron:0 0 3 * * MON}", zone = "America/Sao_Paulo")
    public void sincronizarSemErro() {
        try {
            sincronizar();
        } catch (CampoInvalidoException e) {
            log.warn("Matrículas não atualizadas: {}", e.getMessage());
        }
    }

    /** Troca a cópia local pela lista do RH. Se a leitura falhar ou vier vazia, a cópia antiga continua valendo. */
    public int sincronizar() {
        FonteDeMatriculas origem = fonte.orElseThrow(() ->
                new CampoInvalidoException(HttpStatus.CONFLICT, "rh", "Base do RH não configurada"));

        Set<String> lidas;
        try {
            lidas = origem.buscar();
        } catch (Exception e) {
            // Sem a exceção no log: a mensagem do driver pode trazer o endereço da base
            log.warn("Falha ao ler a base do RH ({})", e.getClass().getSimpleName());
            throw new CampoInvalidoException(HttpStatus.BAD_GATEWAY, "rh", "Não foi possível ler a base do RH");
        }
        if (lidas.isEmpty()) {
            throw new CampoInvalidoException(HttpStatus.BAD_GATEWAY, "rh", "A base do RH não devolveu matrículas");
        }

        transacao.executeWithoutResult(s -> {
            matriculas.deleteAllInBatch();
            matriculas.saveAll(lidas.stream().map(MatriculaAtiva::new).toList());
        });
        log.info("Matrículas atualizadas: {}", lidas.size());
        return lidas.size();
    }
}
