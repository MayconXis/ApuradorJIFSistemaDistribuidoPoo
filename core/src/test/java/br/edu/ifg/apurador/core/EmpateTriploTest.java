package br.edu.ifg.apurador.core;

import static org.junit.jupiter.api.Assertions.assertEquals;

import br.edu.ifg.apurador.core.modalidade.Futsal;
import br.edu.ifg.apurador.core.tabela.Chave;
import br.edu.ifg.apurador.core.tabela.Classificador;
import br.edu.ifg.apurador.core.tabela.Partida;
import br.edu.ifg.apurador.core.tabela.Posicao;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class EmpateTriploTest {

    private Chave chaveA() {
        Chave chave = new Chave("Chave A", new Futsal(), Arrays.asList("IFCE", "IFG", "IFSP"));
        chave.registrar(new Partida("J1", "IFCE", "IFG", 4, 1));
        chave.registrar(new Partida("J2", "IFCE", "IFSP", 3, 4));
        chave.registrar(new Partida("J3", "IFG", "IFSP", 3, 1));
        return chave;
    }

    @Test
    void asTresEquipesTerminamComTresPontos() {
        Chave chave = chaveA();
        assertEquals(3, chave.campanhaDe("IFCE").getPontos());
        assertEquals(3, chave.campanhaDe("IFG").getPontos());
        assertEquals(3, chave.campanhaDe("IFSP").getPontos());
    }

    @Test
    void ifceGanhaNoSaldoEIfgGanhaDoIfspNoConfrontoDireto() {
        List<Posicao> tabela = new Classificador().classificar(chaveA());

        assertEquals(Arrays.asList("IFCE", "IFG", "IFSP"), equipes(tabela));
        assertEquals(Arrays.asList("Saldo de gols", "Confronto direto", "Confronto direto"), criterios(tabela));
    }

    @Test
    void aOrdemEmQueOsJogosChegamNaoMudaATabela() {
        Chave invertida = new Chave("Chave A", new Futsal(), Arrays.asList("IFSP", "IFG", "IFCE"));
        invertida.registrar(new Partida("J3", "IFG", "IFSP", 3, 1));
        invertida.registrar(new Partida("J2", "IFCE", "IFSP", 3, 4));
        invertida.registrar(new Partida("J1", "IFCE", "IFG", 4, 1));

        List<Posicao> normal = new Classificador().classificar(chaveA());
        List<Posicao> outraOrdem = new Classificador().classificar(invertida);

        assertEquals(equipes(normal), equipes(outraOrdem));
        assertEquals(criterios(normal), criterios(outraOrdem));
    }

    static List<String> equipes(List<Posicao> tabela) {
        List<String> nomes = new ArrayList<>();
        for (Posicao posicao : tabela) {
            nomes.add(posicao.getEquipe());
        }
        return nomes;
    }

    static List<String> criterios(List<Posicao> tabela) {
        List<String> nomes = new ArrayList<>();
        for (Posicao posicao : tabela) {
            nomes.add(posicao.getCriterio());
        }
        return nomes;
    }
}
