package com.cisbafappback.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SetorRequest(
        @NotBlank(message = "Informe o nome do setor")
        @Size(max = 60, message = "Nome muito longo")
        String nome
) {
}
