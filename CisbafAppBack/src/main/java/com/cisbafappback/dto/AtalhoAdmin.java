package com.cisbafappback.dto;

import com.cisbafappback.domain.Atalho;

public record AtalhoAdmin(Long id, String titulo, String iconeIos, String iconeAndroid, String tela, String endereco,
                          String grupo, boolean somenteColaborador, int ordem) {

    public static AtalhoAdmin de(Atalho a) {
        return new AtalhoAdmin(a.getId(), a.getTitulo(), a.getIconeIos(), a.getIconeAndroid(), a.getTela(),
                a.getEndereco(), a.getGrupo(), a.isSomenteColaborador(), a.getOrdem());
    }
}
