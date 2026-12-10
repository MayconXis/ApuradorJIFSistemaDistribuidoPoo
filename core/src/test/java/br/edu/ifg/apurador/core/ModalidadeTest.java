package br.edu.ifg.apurador.core;

import static br.edu.ifg.apurador.core.EmpateTriploTest.criterios;
import static br.edu.ifg.apurador.core.EmpateTriploTest.equipes;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import br.edu.ifg.apurador.core.modalidade.Futsal;
import br.edu.ifg.apurador.core.modalidade.Handebol;
import br.edu.ifg.apurador.core.modalidade.Modalidade;
import br.edu.ifg.apurador.core.modalidade.Voleibol;
import br.edu.ifg.apurador.core.tabela.Chave;
import br.edu.ifg.apurador.core.tabela.Classificador;
import br.edu.ifg.apurador.core.tabela.Partida;
import br.edu.ifg.apurador.core.tabela.Posicao;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class ModalidadeTest {

    @Test
    void futsalDaTresPontosNaVitoriaUmNoEmpateEZeroNaDerrota() {
        Futsal futsal = new Futsal();
        assertEquals(3, futsal.pontosPara(2, 1));
        assertEquals(1, futsal.pontosPara(2, 2));
        assertEquals(0, futsal.pontosPara(0, 1));
    }

    @Test
    void voleibolPontuaPelosSets() {
        Voleibol volei = new Voleibol();
        assertEquals(3, volei.pontosPara(2, 0));
        assertEquals(2, volei.pontosPara(2, 1));
        assertEquals(1, volei.pontosPara(1, 2));
        assertEquals(0, volei.pontosPara(0, 2));
    }

    @Test
    void voleibolSoAceitaDoisAZeroOuDoisAUm() {
        Voleibol volei = new Voleibol();
        volei.validar(2, 1);
        volei.validar(0, 2);
        assertThrows(IllegalArgumentException.class, () -> volei.validar(1, 1));
        assertThrows(IllegalArgumentException.class, () -> volei.validar(3, 0));
    }

    @Test
    void handebolOlhaGolsSofridosAntesDosMarcadosEFutsalOContrario() {
        List<Posicao> futsal = new Classificador().classificar(chaveEmpatada(new Futsal()));
        List<Posicao> handebol = new Classificador().classificar(chaveEmpatada(new Handebol()));

        assertEquals(Arrays.asList("A", "B", "C"), equipes(futsal));
        assertEquals("Gols marcados", futsal.get(0).getCriterio());
        assertEquals(Arrays.asList("B", "A", "C"), equipes(handebol));
        assertEquals("Gols sofridos", handebol.get(0).getCriterio());
    }

    @Test
    void modalidadeDesconhecidaEhRecusada() {
        assertTrue(Modalidade.porNome("futsal") instanceof Futsal);
        assertThrows(IllegalArgumentException.class, () -> Modalidade.porNome("xadrez"));
    }

    @Test
    void criteriosUsadosAparecemNaTabela() {
        List<Posicao> tabela = new Classificador().classificar(chaveEmpatada(new Futsal()));
        assertEquals(Arrays.asList("Gols marcados", "Gols marcados", "Pontos"), criterios(tabela));
    }

    private Chave chaveEmpatada(Modalidade modalidade) {
        Chave chave = new Chave("Teste", modalidade, Arrays.asList("A", "B", "C"));
        chave.registrar(new Partida("J1", "A", "B", 2, 2));
        chave.registrar(new Partida("J2", "A", "C", 5, 3));
        chave.registrar(new Partida("J3", "B", "C", 3, 1));
        return chave;
    }
}
