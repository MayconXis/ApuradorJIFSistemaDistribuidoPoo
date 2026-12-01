package br.edu.ifg.apurador.cluster.despacho;

public class ResultadoInvalidoException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public ResultadoInvalidoException(String motivo) {
        super(motivo);
    }
}
