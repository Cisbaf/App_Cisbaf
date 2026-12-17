package com.cisbafappback.erro;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class TratadorDeErros {

    public record Erros(Map<String, String> erros) {
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Erros> validacao(MethodArgumentNotValidException ex) {
        Map<String, String> erros = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> erros.putIfAbsent(e.getField(), e.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new Erros(erros));
    }

    @ExceptionHandler(CampoInvalidoException.class)
    public ResponseEntity<Erros> campo(CampoInvalidoException ex) {
        return ResponseEntity.status(ex.getStatus()).body(new Erros(Map.of(ex.getCampo(), ex.getMessage())));
    }

    // Dois cadastros iguais ao mesmo tempo passam pela conferência e só o banco barra
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Erros> repetido() {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new Erros(Map.of("cadastro", "Já existe um registro com esses dados")));
    }
}
