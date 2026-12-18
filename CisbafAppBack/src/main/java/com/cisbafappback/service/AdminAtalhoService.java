package com.cisbafappback.service;

import com.cisbafappback.domain.Atalho;
import com.cisbafappback.dto.AtalhoAdmin;
import com.cisbafappback.dto.AtalhoRequest;
import com.cisbafappback.erro.CampoInvalidoException;
import com.cisbafappback.repository.AtalhoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminAtalhoService {

    // As telas que o app sabe abrir
    private static final Set<String> TELAS = Set.of("processos", "consorcio");

    private final AtalhoRepository atalhos;

    @Transactional(readOnly = true)
    public List<AtalhoAdmin> listar() {
        return atalhos.findAllByOrderByOrdem().stream().map(AtalhoAdmin::de).toList();
    }

    @Transactional
    public AtalhoAdmin criar(AtalhoRequest pedido) {
        int ordem = pedido.ordem() != null ? pedido.ordem()
                : atalhos.findAll().stream().mapToInt(Atalho::getOrdem).max().orElse(0) + 1;
        Atalho novo = Atalho.vazio();
        aplicar(novo, pedido, ordem);
        return AtalhoAdmin.de(atalhos.save(novo));
    }

    @Transactional
    public AtalhoAdmin mudar(Long id, AtalhoRequest pedido) {
        Atalho atalho = buscar(id);
        aplicar(atalho, pedido, pedido.ordem() != null ? pedido.ordem() : atalho.getOrdem());
        return AtalhoAdmin.de(atalho);
    }

    @Transactional
    public void apagar(Long id) {
        atalhos.delete(buscar(id));
    }

    private Atalho buscar(Long id) {
        return atalhos.findById(id)
                .orElseThrow(() -> new CampoInvalidoException(HttpStatus.NOT_FOUND, "id", "Botão não encontrado"));
    }

    private void aplicar(Atalho atalho, AtalhoRequest pedido, int ordem) {
        String tela = limpar(pedido.tela());
        String endereco = limpar(pedido.endereco());
        String grupo = limpar(pedido.grupo());

        if ((tela == null) == (endereco == null)) {
            throw invalido("endereco", "Informe um endereço ou escolha uma tela do app, só um dos dois");
        }
        if (tela != null && !TELAS.contains(tela)) {
            throw invalido("tela", "O app não tem essa tela");
        }
        if (endereco != null && !endereco.matches("(?i)https?://\\S+")) {
            throw invalido("endereco", "O endereço precisa começar com http:// ou https://");
        }
        if (grupo != null && !grupo.equals("consorcio")) {
            throw invalido("grupo", "Grupo desconhecido");
        }
        if (grupo != null && pedido.somenteColaborador()) {
            throw invalido("grupo", "Botão do colaborador não vai dentro de O Consórcio");
        }
        atalho.mudar(pedido.titulo().trim(), pedido.iconeIos().trim(), pedido.iconeAndroid().trim(),
                tela, endereco, grupo, pedido.somenteColaborador(), ordem);
    }

    private static String limpar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private static CampoInvalidoException invalido(String campo, String mensagem) {
        return new CampoInvalidoException(HttpStatus.BAD_REQUEST, campo, mensagem);
    }
}
