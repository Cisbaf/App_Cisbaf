package com.cisbafappback.service;

import java.util.Set;

/** De onde vêm as matrículas ativas. Em produção é a base do RH; nos testes, uma lista na memória. */
public interface FonteDeMatriculas {
    Set<String> buscar() throws Exception;
}
