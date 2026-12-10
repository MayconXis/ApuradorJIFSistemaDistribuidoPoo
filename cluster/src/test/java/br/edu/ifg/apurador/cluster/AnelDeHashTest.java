package br.edu.ifg.apurador.cluster;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class AnelDeHashTest {

    private AnelDeHash anelComTresWorkers() {
        AnelDeHash anel = new AnelDeHash(64, 0.25);
        anel.adicionarWorker("worker-0");
        anel.adicionarWorker("worker-1");
        anel.adicionarWorker("worker-2");
        return anel;
    }

    @Test
    void aMesmaChaveVaiSempreParaOMesmoWorker() {
        AnelDeHash anel = anelComTresWorkers();
        String primeiro = anel.donoDe("chave-A");
        for (int i = 0; i < 10; i++) {
            assertEquals(primeiro, anel.donoDe("chave-A"));
        }
    }

    @Test
    void nenhumWorkerPassaDoTeto() {
        AnelDeHash anel = anelComTresWorkers();
        for (int i = 0; i < 30; i++) {
            anel.donoDe("chave-" + i);
        }
        assertEquals(13, anel.teto());
        for (String worker : new String[] {"worker-0", "worker-1", "worker-2"}) {
            assertTrue(anel.cargaDe(worker) <= anel.teto(), worker + " passou do teto");
        }
    }

    @Test
    void quandoUmWorkerSaiSoAsChavesDeleMudamDeDono() {
        AnelDeHash anel = anelComTresWorkers();
        Map<String, String> antes = new HashMap<>();
        for (int i = 0; i < 30; i++) {
            antes.put("chave-" + i, anel.donoDe("chave-" + i));
        }

        List<String> movidas = anel.removerWorker("worker-1");

        for (int i = 0; i < 30; i++) {
            String chave = "chave-" + i;
            String depois = anel.donoAtual(chave);
            if (movidas.contains(chave)) {
                assertEquals("worker-1", antes.get(chave));
                assertNotEquals("worker-1", depois);
            } else {
                assertEquals(antes.get(chave), depois);
            }
        }
        assertEquals(0, anel.cargaDe("worker-1"));
    }

    @Test
    void quandoUmWorkerVoltaNinguemFicaAcimaDoTeto() {
        AnelDeHash anel = anelComTresWorkers();
        for (int i = 0; i < 30; i++) {
            anel.donoDe("chave-" + i);
        }
        anel.removerWorker("worker-1");

        List<String> movidas = anel.adicionarWorker("worker-1");

        assertTrue(movidas.size() > 0);
        for (String worker : new String[] {"worker-0", "worker-1", "worker-2"}) {
            assertTrue(anel.cargaDe(worker) <= anel.teto(), worker + " passou do teto");
        }
        assertEquals(30, anel.totalDeChaves());
    }

    @Test
    void semWorkerNinguemRecebeAChave() {
        AnelDeHash anel = new AnelDeHash(64, 0.25);
        assertNull(anel.donoDe("chave-A"));
    }
}
