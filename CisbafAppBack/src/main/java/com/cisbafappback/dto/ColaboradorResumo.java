package com.cisbafappback.dto;

public record ColaboradorResumo(Long id, String nome, String setor, String matricula, String cpf,
                                boolean banido, boolean admin) {
}
