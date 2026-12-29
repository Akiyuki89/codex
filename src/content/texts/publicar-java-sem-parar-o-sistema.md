> [!definicao]
>
> **Publicar sem parar** (*zero downtime*) é trocar a versão de um programa com ele em uso. Na **troca gradual** (*rolling update*), as cópias são substituídas uma de cada vez.

> [!analogia] A troca de turno das enfermeiras
>
> Às sete, a enfermeira da noite **não vai embora**. Ela espera a da manhã chegar, vestir o jaleco e dizer “pronta”. Passa os pacientes. Termina o curativo que está fazendo. Só então sai. Por quinze minutos, há duas no corredor, e isso é de propósito. Se a da noite saísse às sete em ponto, com a outra ainda no ônibus, os quinze minutos seriam sem ninguém.

```animacao
troca-de-turno-java
```

## Contando os perdidos

Em um Kubernetes de teste, com duas cópias da cantina e 40 pedidos por segundo, troquei a versão 1 pela 2 no meio do movimento. Fiz três vezes:

| Configuração | Pedidos | Perdidos |
| --- | --- | --- |
| Sem sondas, desligamento imediato | 1.801 | **99** |
| Com sondas e desligamento gracioso | 1.801 | **23** |
| Os dois, mais 5 segundos de espera antes de fechar | 1.801 | **0** |

**No primeiro**, o Kubernetes considera pronta a cópia nova assim que o processo existe. O Spring ainda está abrindo, e as pessoas já estão sendo mandadas para lá.

**No segundo**, sobra um buraco pequeno e curioso. Ao encerrar uma cópia, acontecem **duas coisas ao mesmo tempo**: ela recebe o aviso de fechar, e o cluster começa a avisar a todos que não mandem mais ninguém. Esse recado demora um pouco para chegar. Nesse intervalo, gente nova bate em uma porta já fechada.

**No terceiro**, a cópia espera uns segundos antes de começar a fechar. O recado chega, param de mandar gente, e aí ela encerra:

```yaml
lifecycle:
  preStop:
    sleep: { seconds: 5 }
```

O arquivo completo está em [Java no Kubernetes](/conceitos/java-no-kubernetes).

E mais uma descoberta: repeti o terceiro teste com clientes que **reaproveitam** a conexão, como fazem outros serviços. Perderam-se 15 pedidos. A conexão já estava aberta com a cópia velha, e foi cortada no fim. Contra isso, só quem chama pode ajudar: [tentar de novo](/conceitos/resilience4j), se for seguro repetir.

## Duas versões ao mesmo tempo

Por alguns segundos ou minutos, a versão 1 e a 2 atendem **juntas**, com o **mesmo banco**. Isso muda a forma de alterar tabelas.

A Lia quer trocar a coluna `obs` por `observacao`. Em uma publicação só, renomear quebra a versão 1, que ainda está no ar. O caminho é em etapas:

**Expandir e contrair**

```fluxo
1: criar “observacao”, sem tocar em “obs”
2: publicar quem escreve nas duas e lê a nova
copiar os dados antigos
3: publicar quem só usa a nova
4: apagar “obs”
```

Cada etapa funciona com a versão de antes **e** com a de depois. É mais demorado, e em nenhum momento alguém fica sem sistema.

O mesmo vale para mensagens na fila e para a [API](/conceitos/versionar-api-no-spring): acrescentar é seguro, tirar exige espera.

## Outras formas de trocar

| Forma | Como é | Bom | Custo |
| --- | --- | --- | --- |
| Gradual | Uma cópia por vez | Simples, já vem no Kubernetes | Voltar leva o mesmo tempo |
| Azul e verde | Duas versões inteiras; vira a chave | Voltar é instantâneo | O dobro de máquinas |
| Canário | 5% das pessoas primeiro, e olha-se o painel | O erro atinge poucos | Exige boas [métricas](/conceitos/metricas-com-micrometer) |

E há a **chave de funcionalidade**: o código novo é publicado **desligado** e ligado depois, para alguns. Publicar e lançar viram duas decisões. Apague a chave quando ela não servir mais.

## Voltar

```bash
kubectl rollout undo deploy/cantina
```

Volta a imagem anterior em segundos. O **banco** não volta. Por isso, a etapa que apaga colunas é a última, dias depois, quando ninguém mais pensa em voltar.

- [ ] Duas cópias ou mais
- [ ] A sonda de prontidão diz a verdade
- [ ] Há uma espera antes de fechar
- [ ] Cada mudança no banco funciona com a versão anterior

> [!nao] Meça o seu
>
> Rode um [teste de carga](/conceitos/teste-de-carga-em-java) leve **durante** uma publicação, na homologação. O número de perdidos aparece em um minuto.

> [!atencao] Publicar na sexta à noite
>
> “Porque tem menos gente.” Também tem menos gente para ajudar. Se a troca não assusta, publique na terça, às dez, com todo mundo por perto.
