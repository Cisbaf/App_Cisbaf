package com.cisbafappback.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TrocaSenhaRequest(
        @NotBlank(message = "Informe o CPF")
        String cpf,

        @NotBlank(message = "Informe a matrícula")
        String matricula,

        @NotNull(message = "Informe a senha")
        @Size(min = 8, message = "A senha precisa de pelo menos 8 caracteres")
        String senha
) {
}
