package com.cisbafappback.dto;

import jakarta.validation.constraints.*;
import org.hibernate.validator.constraints.br.CPF;

public record CadastroRequest(
        @NotBlank(message = "Informe o nome")
        @Size(max = 150, message = "Nome muito longo")
        String nome,

        @NotNull(message = "Escolha o setor")
        Long setorId,

        @NotBlank(message = "Informe a matrícula")
        @Size(max = 20, message = "Matrícula muito longa")
        String matricula,

        @NotBlank(message = "Informe o CPF")
        @CPF(message = "CPF inválido")
        String cpf,

        @NotNull(message = "Informe a senha")
        @Size(min = 8, message = "A senha precisa de pelo menos 8 caracteres")
        String senha,

        @NotNull(message = "É preciso aceitar os termos")
        @AssertTrue(message = "É preciso aceitar os termos")
        Boolean aceitouTermos
) {
}
