package com.cisbafappback.service;

import com.cisbafappback.domain.Colaborador;
import com.cisbafappback.domain.Setor;
import com.cisbafappback.dto.ColaboradorResumo;
import com.cisbafappback.dto.PaginaResponse;
import com.cisbafappback.dto.SetorResponse;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.ColaboradorRepository;
import com.cisbafappback.repository.SetorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ColaboradorRepository colaboradores;
    private final SetorRepository setores;

    @Transactional(readOnly = true)
    public PaginaResponse listar(int pagina, int tamanho) {
        PageRequest pedido = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamanho, 1, 100),
                Sort.by("nome", "id"));
        Page<Colaborador> achados = colaboradores.findAll(pedido);
        return new PaginaResponse(achados.map(this::resumir).getContent(), achados.getNumber(),
                achados.getTotalPages(), achados.getTotalElements());
    }

    @Transactional
    public void banir(Long id) {
        Colaborador colaborador = colaboradores.findById(id)
                .orElseThrow(() -> new CampoInvalidoException(HttpStatus.NOT_FOUND, "id", "Cadastro não encontrado"));
        if (colaborador.isAdmin()) {
            throw new CampoInvalidoException(HttpStatus.CONFLICT, "id", "Não é possível banir um administrador");
        }
        if (!colaborador.isBanido()) {
            colaborador.banir();
        }
    }

    @Transactional
    public SetorResponse criarSetor(String nome) {
        String limpo = nome.trim();
        if (setores.findByNomeIgnoreCase(limpo).isPresent()) {
            throw setorRepetido();
        }
        return resposta(setores.save(new Setor(limpo)));
    }

    @Transactional
    public SetorResponse renomearSetor(Long id, String nome) {
        String limpo = nome.trim();
        Setor setor = setores.findById(id)
                .orElseThrow(() -> new CampoInvalidoException(HttpStatus.NOT_FOUND, "id", "Setor não encontrado"));
        if (setores.findByNomeIgnoreCase(limpo).filter(outro -> !outro.getId().equals(id)).isPresent()) {
            throw setorRepetido();
        }
        setor.renomear(limpo);
        return resposta(setor);
    }

    private ColaboradorResumo resumir(Colaborador c) {
        return new ColaboradorResumo(c.getId(), c.getNome(), c.getSetor() == null ? null : c.getSetor().getNome(),
                c.getMatricula(), ContaService.esconder(c.getCpf()), c.isBanido(), c.isAdmin());
    }

    private SetorResponse resposta(Setor setor) {
        return new SetorResponse(setor.getId(), setor.getNome());
    }

    private CampoInvalidoException setorRepetido() {
        return new CampoInvalidoException(HttpStatus.CONFLICT, "nome", "Já existe um setor com esse nome");
    }
}
