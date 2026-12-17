package com.cisbafappback.service;

import com.cisbafappback.domain.Atalho;
import com.cisbafappback.dto.AtalhoResponse;
import com.cisbafappback.repository.AtalhoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AtalhoService {

    private final AtalhoRepository atalhos;

    public List<AtalhoResponse> listar(boolean logado) {
        List<Atalho> achados = logado ? atalhos.findAllByOrderByOrdem()
                : atalhos.findBySomenteColaboradorFalseOrderByOrdem();
        return achados.stream()
                .map(a -> new AtalhoResponse(a.getTitulo(), new AtalhoResponse.Icone(a.getIconeIos(), a.getIconeAndroid()),
                        a.getTela(), a.getEndereco(), a.getGrupo(), a.isSomenteColaborador()))
                .toList();
    }
}
