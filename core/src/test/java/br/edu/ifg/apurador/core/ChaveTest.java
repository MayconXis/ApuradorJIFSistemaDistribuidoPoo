package br.edu.ifg.apurador.core;

import static br.edu.ifg.apurador.core.EmpateTriploTest.criterios;
import static br.edu.ifg.apurador.core.EmpateTriploTest.equipes;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import br.edu.ifg.apurador.core.modalidade.Futsal;
import br.edu.ifg.apurador.core.tabela.Chave;
import br.edu.ifg.apurador.core.tabela.Classificador;
import br.edu.ifg.apurador.core.tabela.Partida;
import br.edu.ifg.apurador.core.tabela.Posicao;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class ChaveTest {

    @Test
    void naoAceitaEquipeQueNaoEhDaChave() {
        Chave chave = new Chave("Chave", new Futsal(), Arrays.asList("A", "B", "C"));
        assertThrows(IllegalArgumentException.class, () -> chave.registrar(new Partida("J1", "A", "Z", 1, 0)));
    }

    @Test
    void asMesmasEquipesSoJogamUmaVez() {
        Chave chave = new Chave("Chave", new Futsal(), Arrays.asList("A", "B", "C"));
        chave.registrar(new Partida("J1", "A", "B", 1, 0));
        assertThrows(IllegalArgumentException.class, () -> chave.registrar(new Partida("J9", "B", "A", 2, 0)));
    }

    @Test
    void naoAceitaPlacarNegativo() {
        Chave chave = new Chave("Chave", new Futsal(), Arrays.asList("A", "B", "C"));
        assertThrows(IllegalArgumentException.class, () -> chave.registrar(new Partida("J1", "A", "B", -1, 0)));
    }

    @Test
    void confrontoDiretoDecideEntreDuasEquipes() {
        Chave chave = new Chave("Chave", new Futsal(), Arrays.asList("A", "B", "C", "D"));
        chave.registrar(new Partida("J1", "A", "B", 2, 1));
        chave.registrar(new Partida("J2", "A", "C", 0, 1));
        chave.registrar(new Partida("J3", "A", "D", 3, 0));
        chave.registrar(new Partida("J4", "B", "C", 1, 0));
        chave.registrar(new Partida("J5", "B", "D", 2, 0));
        chave.registrar(new Partida("J6", "C", "D", 0, 0));

        List<Posicao> tabela = new Classificador().classificar(chave);

        assertEquals(Arrays.asList("A", "B", "C", "D"), equipes(tabela));
        assertEquals(Arrays.asList("Confronto direto", "Confronto direto", "Pontos", "Pontos"), criterios(tabela));
    }

    @Test
    void quandoTudoEmpataFicaParaOSorteio() {
        Chave chave = new Chave("Chave", new Futsal(), Arrays.asList("B", "A", "C"));
        chave.registrar(new Partida("J1", "A", "B", 1, 1));
        chave.registrar(new Partida("J2", "A", "C", 2, 0));
        chave.registrar(new Partida("J3", "B", "C", 2, 0));

        List<Posicao> tabela = new Classificador().classificar(chave);

        assertEquals(Arrays.asList("A", "B", "C"), equipes(tabela));
        assertEquals(Arrays.asList("Sorteio", "Sorteio", "Pontos"), criterios(tabela));
    }
}
