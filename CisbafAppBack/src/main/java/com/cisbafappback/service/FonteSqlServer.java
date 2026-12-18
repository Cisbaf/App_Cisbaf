package com.cisbafappback.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/** Só existe se app.rh.url estiver preenchido. Faz uma única consulta de leitura, somando as bases da lista. */
@Component
@ConditionalOnProperty("app.rh.url")
public class FonteSqlServer implements FonteDeMatriculas {

    private final String url;
    private final String usuario;
    private final String senha;
    private final String consulta;

    public FonteSqlServer(@Value("${app.rh.url}") String url,
                          @Value("${app.rh.usuario}") String usuario,
                          @Value("${app.rh.senha}") String senha,
                          @Value("${app.rh.bases}") String bases) {
        this.url = url;
        this.usuario = usuario;
        this.senha = senha;
        this.consulta = montarConsulta(Arrays.stream(bases.split(",")).map(String::trim).toList());
    }

    // Uma matrícula por linha: o UNION já junta os contratos repetidos e as bases que se repetem.
    // O nome da base entra no texto da consulta, por isso só letra, número e _
    static String montarConsulta(List<String> bases) {
        if (bases.isEmpty() || bases.stream().anyMatch(b -> !b.matches("\\w+"))) {
            throw new IllegalArgumentException("app.rh.bases deve listar nomes de base separados por vírgula");
        }
        return bases.stream()
                .map(b -> "SELECT cdMatricula FROM [" + b + "].dbo.FUNCIONARIO WHERE dtRescisao IS NULL")
                .reduce((a, b) -> a + " UNION " + b)
                .orElseThrow();
    }

    @Override
    public Set<String> buscar() throws Exception {
        DriverManager.setLoginTimeout(15);
        Set<String> matriculas = new LinkedHashSet<>();
        try (Connection c = DriverManager.getConnection(url, usuario, senha)) {
            c.setReadOnly(true);
            try (Statement st = c.createStatement()) {
                st.setQueryTimeout(60);
                try (ResultSet rs = st.executeQuery(consulta)) {
                    while (rs.next()) {
                        String m = rs.getString(1);
                        if (m != null && !m.isBlank()) {
                            matriculas.add(m.trim());
                        }
                    }
                }
            }
        }
        return matriculas;
    }
}
