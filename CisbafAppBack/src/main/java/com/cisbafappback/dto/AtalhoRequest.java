package com.cisbafappback.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AtalhoRequest(
        @NotBlank(message = "Informe o título")
        @Size(max = 60, message = "O título tem no máximo 60 letras")
        String titulo,

        @NotBlank(message = "Escolha o ícone")
        @Size(max = 40, message = "Nome de ícone grande demais")
        String iconeIos,

        @NotBlank(message = "Escolha o ícone")
        @Size(max = 40, message = "Nome de ícone grande demais")
        String iconeAndroid,

        String tela,

        @Size(max = 500, message = "O endereço tem no máximo 500 caracteres")
        String endereco,

        String grupo,

        boolean somenteColaborador,

        // Sem número, o botão novo vai para o fim e o editado fica onde está
        Integer ordem
) {
}
