package com.cisbafappback.dto;

import java.util.List;

public record PaginaResponse(List<ColaboradorResumo> itens, int pagina, int totalPaginas, long total) {
}
