package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

@Slf4j
@Service
public class TokenService {

    private final SecretKey chave;
    private final Duration validade;

    public TokenService(@Value("${app.jwt.segredo}") String segredo,
                        @Value("${app.jwt.validade}") Duration validade) {
        if (segredo.isBlank()) {
            log.warn("JWT_SECRET não definido: usando uma chave temporária, o login cai quando a API reiniciar");
            this.chave = Jwts.SIG.HS256.key().build();
        } else {
            this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        }
        this.validade = validade;
    }

    public String gerar(Colaborador colaborador) {
        Instant agora = Instant.now();
        return Jwts.builder()
                .subject(colaborador.getId().toString())
                .claim("versao", colaborador.getVersaoToken())
                .issuedAt(Date.from(agora))
                .expiration(Date.from(agora.plus(validade)))
                .signWith(chave)
                .compact();
    }

    /** Vazio quando o token é inválido ou venceu. */
    public Optional<Claims> ler(String token) {
        try {
            return Optional.of(Jwts.parser().verifyWith(chave).build().parseSignedClaims(token).getPayload());
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
