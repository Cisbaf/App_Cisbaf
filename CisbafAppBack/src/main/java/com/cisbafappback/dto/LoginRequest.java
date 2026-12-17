package com.cisbafappback.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Informe o CPF")
        String cpf,

        @NotBlank(message = "Informe a senha")
        String senha
) {
}
