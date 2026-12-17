package com.cisbafappback.config;

import com.cisbafappback.domain.Atalho;
import com.cisbafappback.repository.AtalhoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/** Preenche a tabela na primeira subida. Depois vale o que estiver no banco. */
@Component
@RequiredArgsConstructor
@EnableConfigurationProperties(AtalhosDoColaborador.class)
public class CargaDosAtalhos implements ApplicationRunner {

    private final AtalhoRepository atalhos;
    private final AtalhosDoColaborador doColaborador;
    private final List<Atalho> carga = new ArrayList<>();

    @Override
    public void run(ApplicationArguments args) {
        if (atalhos.count() > 0) {
            return;
        }
        carga.clear();

        tela("Processos Seletivos", "doc.text", "assignment", "processos");
        site("Cópia de Boletim SAMU", "doc", "description", "https://atendimentocrur.cisbaf.org.br/");
        site("Marque Fácil", "calendar", "event_available", "https://marquefacilmf.cisbaf.org.br/");
        site("NEP Cursos", "graduationcap", "school", "https://cursosonline.nep.cisbaf.org.br/");
        site("Requerimentos e Ouvidoria", "bubble.left", "forum", "https://protocolo.cisbaf.org.br/");
        site("Observatório", "chart.bar", "bar_chart", "https://observatorio.cisbaf.org.br/public/observatorio/");
        site("Licitações", "hammer", "gavel", "https://cisbaf.org.br/licitacoes/");
        site("Transparência", "magnifyingglass", "search", "https://webapp1-cisbaf.cidade360.cloud/pronimtb/index.asp");
        site("Portarias e Publicações", "newspaper", "article",
                "https://cisbaf.org.br/portarias-resolucoes-e-publicacoes-internas/");
        tela("O Consórcio", "building.2", "apartment", "consorcio");

        consorcio("Quem somos", "person.2", "groups", "https://cisbaf.org.br/quem-somos/");
        consorcio("Municípios consorciados", "map", "map", "https://cisbaf.org.br/municipios-consorciados/");
        consorcio("Localização", "mappin", "location_on", "https://cisbaf.org.br/localizacao/");

        doColaborador.colaborador()
                .forEach(b -> colaborador(b.titulo(), b.ios(), b.android(), b.endereco()));

        atalhos.saveAll(carga);
    }

    private void tela(String titulo, String ios, String android, String tela) {
        guardar(titulo, ios, android, tela, null, null, false);
    }

    private void site(String titulo, String ios, String android, String endereco) {
        guardar(titulo, ios, android, null, endereco, null, false);
    }

    private void consorcio(String titulo, String ios, String android, String endereco) {
        guardar(titulo, ios, android, null, endereco, "consorcio", false);
    }

    private void colaborador(String titulo, String ios, String android, String endereco) {
        guardar(titulo, ios, android, null, endereco, null, true);
    }

    private void guardar(String titulo, String ios, String android, String tela, String endereco,
                         String grupo, boolean somenteColaborador) {
        carga.add(new Atalho(null, titulo, ios, android, tela, endereco, grupo, somenteColaborador, carga.size() + 1));
    }
}
