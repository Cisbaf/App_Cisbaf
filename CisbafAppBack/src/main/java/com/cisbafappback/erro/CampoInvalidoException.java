package com.cisbafappback.erro;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class CampoInvalidoException extends RuntimeException {
    private final HttpStatus status;
    private final String campo;

    public CampoInvalidoException(HttpStatus status, String campo, String mensagem) {
        super(mensagem);
        this.status = status;
        this.campo = campo;
    }
}
