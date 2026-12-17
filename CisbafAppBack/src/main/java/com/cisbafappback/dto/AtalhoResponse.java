package com.cisbafappback.dto;

public record AtalhoResponse(String titulo, Icone icone, String tela, String endereco, String grupo,
                             boolean colaborador) {

    public record Icone(String ios, String android) {
    }
}
