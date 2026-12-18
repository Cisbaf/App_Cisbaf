package com.cisbafappback.service;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class FonteSqlServerTests {

    @Test
    void juntaAsBasesComUnionSoComRescisaoVazia() {
        assertEquals("SELECT cdMatricula FROM [BASE1].dbo.FUNCIONARIO WHERE dtRescisao IS NULL"
                        + " UNION SELECT cdMatricula FROM [BASE2].dbo.FUNCIONARIO WHERE dtRescisao IS NULL",
                FonteSqlServer.montarConsulta(List.of("BASE1", "BASE2")));
    }

    @Test
    void recusaNomeDeBaseComCaracterePerigosoOuListaVazia() {
        assertThrows(IllegalArgumentException.class,
                () -> FonteSqlServer.montarConsulta(List.of("BASE1]; DROP TABLE x;--")));
        assertThrows(IllegalArgumentException.class, () -> FonteSqlServer.montarConsulta(List.of("")));
        assertThrows(IllegalArgumentException.class, () -> FonteSqlServer.montarConsulta(List.of()));
    }
}
