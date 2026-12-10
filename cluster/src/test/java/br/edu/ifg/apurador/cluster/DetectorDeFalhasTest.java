package br.edu.ifg.apurador.cluster;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;

class DetectorDeFalhasTest {

    @Test
    void primeiroHeartbeatDeixaOWorkerVivo() {
        DetectorDeFalhas detector = new DetectorDeFalhas(3000, 5000);
        assertTrue(detector.registrarHeartbeat("worker-0", 0));
        assertFalse(detector.registrarHeartbeat("worker-0", 1000));
        assertEquals(DetectorDeFalhas.VIVO, detector.estadoDe("worker-0"));
    }

    @Test
    void depoisDeTresSegundosSemHeartbeatFicaSuspeito() {
        DetectorDeFalhas detector = new DetectorDeFalhas(3000, 5000);
        detector.registrarHeartbeat("worker-0", 0);

        List<String> mudaram = detector.verificar(3500);

        assertEquals(List.of("worker-0"), mudaram);
        assertEquals(DetectorDeFalhas.SUSPEITO, detector.estadoDe("worker-0"));
    }

    @Test
    void depoisDeCincoSegundosSemHeartbeatEstaMorto() {
        DetectorDeFalhas detector = new DetectorDeFalhas(3000, 5000);
        detector.registrarHeartbeat("worker-0", 0);
        detector.registrarHeartbeat("worker-1", 0);
        detector.registrarHeartbeat("worker-1", 4000);

        List<String> mudaram = detector.verificar(5500);

        assertEquals(List.of("worker-0"), mudaram);
        assertEquals(DetectorDeFalhas.MORTO, detector.estadoDe("worker-0"));
        assertEquals(DetectorDeFalhas.VIVO, detector.estadoDe("worker-1"));
    }

    @Test
    void workerMortoQueVoltaAMandarHeartbeatFicaVivo() {
        DetectorDeFalhas detector = new DetectorDeFalhas(3000, 5000);
        detector.registrarHeartbeat("worker-0", 0);
        detector.verificar(6000);

        assertTrue(detector.registrarHeartbeat("worker-0", 7000));
        assertEquals(DetectorDeFalhas.VIVO, detector.estadoDe("worker-0"));
    }
}
