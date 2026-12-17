package com.cisbafappback.config;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.service.TokenService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Objects;
import java.util.Optional;

// Sem @Component de propósito: senão o Spring registra o filtro duas vezes
@RequiredArgsConstructor
public class FiltroDoToken extends OncePerRequestFilter {

    private final TokenService tokens;
    private final ColaboradorRepository colaboradores;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filtros)
            throws ServletException, IOException {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho != null && cabecalho.startsWith("Bearer ")) {
            tokens.ler(cabecalho.substring(7))
                    .flatMap(this::contaQueAindaVale)
                    .ifPresent(this::autenticar);
        }
        filtros.doFilter(request, response);
    }

    private Optional<Colaborador> contaQueAindaVale(Claims dados) {
        return colaboradores.findById(Long.valueOf(dados.getSubject()))
                .filter(c -> !c.isBanido())
                .filter(c -> Objects.equals(dados.get("versao", Integer.class), c.getVersaoToken()));
    }

    // Nas rotas protegidas, o id chega com @AuthenticationPrincipal Long id
    private void autenticar(Colaborador colaborador) {
        SecurityContext contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(new UsernamePasswordAuthenticationToken(colaborador.getId(), null,
                colaborador.isAdmin() ? AuthorityUtils.createAuthorityList("ROLE_ADMIN") : AuthorityUtils.NO_AUTHORITIES));
        SecurityContextHolder.setContext(contexto);
    }
}
