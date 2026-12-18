package com.cisbafappback.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Um botão do acesso rápido: abre uma tela do app ou um endereço, nunca os dois. */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class Atalho {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60)
    private String titulo;

    @Column(nullable = false, length = 40)
    private String iconeIos;

    @Column(nullable = false, length = 40)
    private String iconeAndroid;

    @Column(length = 20)
    private String tela;

    @Column(length = 500)
    private String endereco;

    // "consorcio" para os botões de dentro da tela O Consórcio; vazio na tela inicial
    @Column(length = 20)
    private String grupo;

    @Column(nullable = false)
    private boolean somenteColaborador;

    @Column(nullable = false)
    private int ordem;

    /** Para preencher com mudar(). */
    public static Atalho vazio() {
        return new Atalho();
    }

    public void mudar(String titulo, String iconeIos, String iconeAndroid, String tela, String endereco,
                      String grupo, boolean somenteColaborador, int ordem) {
        this.titulo = titulo;
        this.iconeIos = iconeIos;
        this.iconeAndroid = iconeAndroid;
        this.tela = tela;
        this.endereco = endereco;
        this.grupo = grupo;
        this.somenteColaborador = somenteColaborador;
        this.ordem = ordem;
    }
}
