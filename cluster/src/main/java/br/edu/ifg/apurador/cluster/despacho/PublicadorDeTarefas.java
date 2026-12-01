package br.edu.ifg.apurador.cluster.despacho;

public interface PublicadorDeTarefas {

    void publicar(String worker, Tarefa tarefa);
}
